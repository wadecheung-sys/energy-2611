// 全站英文标签检查：页面正文不得出现英文字段名 / 英文名词（单位符号与技术缩写除外）
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C://Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_english_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))

const ROUTES = [
  'analysis/proportion', 'analysis/report', 'analysis/idle', 'analysis/comprehensive',
  'monitor/water', 'monitor/electric', 'monitor/oil', 'monitor/gas',
  'collection/gasoline', 'collection/diesel', 'collection/electricity', 'collection/wateruse', 'collection/workload', 'collection/greenpower',
  'meter/data', 'meter/alarm_manage', 'meter/assessment',
  'dual-carbon/emission', 'dual-carbon/factors', 'dual-carbon/decompose', 'dual-carbon/ledger', 'dual-carbon/traceability',
  'reports/regular', 'reports/company', 'reports/device', 'reports/loss',
  'saving/potential', 'saving/effect',
  'system/org', 'system/user', 'system/schedule', 'system/coefficient', 'system/logs', 'system/alarm'
]

// 合法单位符号 / 通用技术缩写（不是英文名词标签）
const ALLOW = new Set([
  'kWh', 'tCO', 'CO', 'kgce', 'tce', 'IP', 'Chrome', 'Windows', 'CSV', 'SVG', 'ECharts', 'TEU',
  'ms', 'LED', 'GB', 'kg', 'kV', 'kW', 'MW', 'MWh', 'MWp', 'MVA', 'kvar', 'var', 'Hz', 'MPa',
  'kPa', 'ppm', 'AGV', 'RTG', 'RMG', 'PLC', 'SCADA', 'GIS', 'GPS', 'RFID', 'IoT', 'AI'
])
// 曾经出现过的英文字段名，单独硬断言
const BANNED_WORDS = ['Score', 'Id', 'Daily', 'Month', 'Annual', 'admin', 'pv', 'wind', 'shore', 'storage', 'charger', 'LNG']

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, 300000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) }
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  await send('Page.enable'); await send('Runtime.enable')
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'english')
  await ev("location.hash = '#/analysis/comprehensive'")
  await sleep(1200)

  const found = []
  const labelEnglish = []
  for (const route of ROUTES) {
    await ev(`location.hash = '#/${route}'`)
    for (let i = 0; i < 20; i++) { await sleep(120); if ((await ev("(document.body.innerText || '').length")) > 120) break }
    await sleep(360)
    const text = (await ev("document.body.innerText || ''")) || ''
    const words = [...new Set((text.match(/[A-Za-z]{2,}/g) || []))].filter(w => !ALLOW.has(w))
    const banned = BANNED_WORDS.filter(w => (text.match(/[A-Za-z]{2,}/g) || []).includes(w))
    // 标签类元素（KPI 标签 / 表头）单独复核
    const labels = await ev(`(() => [...new Set([...document.querySelectorAll('.biz-kpi-label, th, .sy-kpi-label, .sy-label, .sy-form-label')]
      .map(e => (e.textContent || '').trim()).join(' ').match(/[A-Za-z]{2,}/g) || [])])()`)
    const badLabels = (labels || []).filter(w => !ALLOW.has(w))
    if (words.length || banned.length || badLabels.length) {
      found.push({ route, words, banned, badLabels })
    }
    if (badLabels.length) labelEnglish.push({ route, badLabels })
  }
  const r = { routes: ROUTES.length, found, labelEnglish }
  console.log(JSON.stringify(r, null, 1))
  const ok = found.length === 0
  console.log('ENGLISH_OK=' + ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
