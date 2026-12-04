const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C://Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_iclean_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, 120000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64')) }
  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'idle-clean')
  await ev("location.hash = '#/analysis/idle'")
  for (let i = 0; i < 40; i++) { await sleep(400); if (await ev("Boolean(document.querySelector('.biz-kpi-value, .n-data-table-tr'))") === true) break }
  await sleep(700)
  await shot('idle-clean.png')
  const r = await ev(`(() => {
    const t = document.body.innerText;
    const EXPLAIN = ['对接生产作业系统', '空载待机时长可对接', '数据口径沿用', '采集通道', '真实中台与权限联调', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '还原自', '等比换算', '重采样', '后续还原索引'];
    const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供'];
    return {
      title: t.includes('空载待机能耗统计'),
      crumb: t.includes('能耗分析'),
      descEl: document.querySelectorAll('.biz-desc').length,
      kpis: document.querySelectorAll('.biz-kpi-value').length,
      canvas: document.querySelectorAll('canvas').length,
      rows: document.querySelectorAll('.n-data-table-tr').length,
      explain: EXPLAIN.filter(w => t.includes(w)),
      banned: BANNED.filter(w => t.includes(w)),
      noteCard: document.querySelectorAll('.biz-note').length
    };
  })()`)
  console.log(JSON.stringify(r, null, 1))
  const ok = r.title && r.crumb && r.descEl === 0 && r.kpis > 0 && r.canvas > 0 && r.rows > 1 &&
    r.noteCard === 0 && r.explain.length === 0 && r.banned.length === 0
  console.log('IDLE_CLEAN_OK=' + ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
