// 数据台账 6 页专项验收：页面渲染、禁用词、编辑联动、月份切换、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PAGE_WAIT = Number(process.env.PAGE_WAIT || 700)
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_ledger_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

const PAGES = [
  ['collection_gasoline', '汽油数据', 'L'],
  ['collection_diesel', '柴油数据', 'L'],
  ['collection_electricity', '电耗数据', 'kWh'],
  ['collection_wateruse', '水耗数据', 't'],
  ['collection_workload', '作业量数据', 'TEU'],
  ['collection_greenpower', '绿电购电', 'kWh']
]
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供',
  '数据口径沿用', '还原自', '等比换算', '重采样', '自动对接', '原系统溯源', '原始路由', '截图', '后续还原索引', '扫码验证']

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, Number(process.env.TIMEOUT_MS || 420000)).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + ((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 180))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 180))
    if (d.method === 'Network.loadingFailed') netFail.push(p.errorText || '')
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }
    return r.result.result.value
  }
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(ROOT, '.run', name), Buffer.from(r.result.data, 'base64'))
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  const loginOK = await ensureLogin(ev, sleep, 'ledger-pages-check')
  console.log('login=', loginOK)

  let okCount = 0
  const bad = []
  for (const [key, title, unit] of PAGES) {
    const hash = '#/' + key.replace('_', '/')
    await ev(`location.hash = '${hash}'`)
    let ready = false
    for (let i = 0; i < 40; i++) {
      await sleep(PAGE_WAIT)
      if (await ev("Boolean(document.querySelector('.ledger-page .lp-table tbody tr'))") === true) { ready = true; break }
    }
    const inspect = `(() => {
      const root = document.querySelector('.ledger-page');
      if (!root) return { root: 0 };
      const txt = root.innerText || '';
      const banned = ${JSON.stringify(BANNED)}.filter(w => txt.includes(w));
      return {
        root: 1,
        title: txt.includes('${title}') ? 1 : 0,
        unit: txt.includes('${unit}') ? 1 : 0,
        rows: root.querySelectorAll('.lp-table tbody tr').length,
        head: root.querySelectorAll('.lp-table thead th').length,
        stat: root.querySelector('.lp-statbar') ? 1 : 0,
        foot: root.querySelector('.lp-foot') ? 1 : 0,
        month: root.querySelector('.lp-month-title') ? 1 : 0,
        greenColumnsOK: '${key}' !== 'collection_greenpower' || (
          root.querySelectorAll('.lp-table thead th').length === 3 &&
          !['分散式风电', '分布式光伏', '绿证抵扣'].some(w => txt.includes(w))
        ),
        banned
      };
    })()`
    let r = await ev(inspect)
    if (!r || r.__err || !(r.root === 1 && r.title === 1 && r.unit === 1 && r.rows > 0 &&
      r.head >= (key === 'collection_greenpower' ? 3 : 6) && r.greenColumnsOK &&
      r.stat === 1 && r.foot === 1 && r.month === 1 && r.banned.length === 0)) {
      await sleep(PAGE_WAIT)
      r = await ev(inspect)
    }
    const ok = ready && r && !r.__err && r.root === 1 && r.title === 1 && r.unit === 1 &&
      r.rows > 0 && r.head >= (key === 'collection_greenpower' ? 3 : 6) && r.greenColumnsOK &&
      r.stat === 1 && r.foot === 1 && r.month === 1 && r.banned.length === 0
    if (ok) okCount++
    else bad.push(`${key}: rows=${r && r.rows} head=${r && r.head} title=${r && r.title} unit=${r && r.unit} stat=${r && r.stat} green=${r && r.greenColumnsOK} banned=${r && (r.banned || []).join(',')} err=${r && r.__err}`)
    if (key === 'collection_gasoline') await shot('ledger-gasoline.png')
    if (key === 'collection_greenpower') await shot('ledger-greenpower.png')
    console.log('  page', key, ok ? 'OK' : 'BAD')
  }
  console.log('ledgerPagesOK=', okCount + '/' + PAGES.length, bad.length ? 'BAD=' + bad.join(' ; ') : '')

  // 交互专项（汽油数据页）：编辑态、数值联动统计栏、月份切换
  await ev("location.hash = '#/collection/gasoline'")
  await sleep(PAGE_WAIT)
  const beforeTotal = await ev("(() => { const e = document.querySelector('.lp-stat-total'); return e ? e.innerText : ''; })()")
  await ev("(() => { const b = [...document.querySelectorAll('.lp-btn')].find(x => x.textContent.includes('编辑数据')); if (b) b.click(); return true; })()")
  await sleep(350)
  const editInputs = await ev("document.querySelectorAll('.lp-cell-input').length")
  await ev("(() => { const i = document.querySelector('.lp-cell-input'); if (i) { i.value = '9999'; i.dispatchEvent(new Event('input', { bubbles: true })); } return true; })()")
  await sleep(350)
  const afterTotal = await ev("(() => { const e = document.querySelector('.lp-stat-total'); return e ? e.innerText : ''; })()")
  const m1 = await ev("(() => { const e = document.querySelector('.lp-month-title'); return e ? e.innerText : ''; })()")
  await ev("(() => { const b = [...document.querySelectorAll('.lp-month-btn')].find(x => x.textContent.includes('下月')); if (b) b.click(); return true; })()")
  await sleep(350)
  const m2 = await ev("(() => { const e = document.querySelector('.lp-month-title'); return e ? e.innerText : ''; })()")
  const editOK = Number(editInputs) > 0
  const sumChanged = !!beforeTotal && beforeTotal !== afterTotal
  const monthSwitchOK = !!m1 && m1 !== m2
  console.log('editInputs=', editInputs, 'sumChanged=', sumChanged, 'monthSwitchOK=', monthSwitchOK,
    'total=', beforeTotal, '->', afterTotal, 'month=', m1, '->', m2)

  console.log('errors=', errors.length, errors.slice(0, 4))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  const allOK = loginOK && okCount === PAGES.length && editOK && sumChanged && monthSwitchOK && errors.length === 0 && netFail.length === 0
  console.log('LEDGER_PAGES_OK=', allOK)
  try { chrome.kill() } catch (e) {}
  process.exit(allOK ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
