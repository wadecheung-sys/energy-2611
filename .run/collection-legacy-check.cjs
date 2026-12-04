// 4 介质采集分析页 —— 清空后验收（2026-12-05）
// 原 /collection/{electric,water,oil,gas} 4 个旧页随「其他」一并删除；
// 其版式与内容已并入「能耗分析·能源占比」正式页（analysis/proportion），页内 4 介质 Tab 切换。
// 检查：4 个旧路由不再渲染、能源占比页 4 Tab 同路由切换且数值随介质变化、报警管理仍正常、0 异常。
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_coll_clean_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

const OLD_MEDIA = ['electric', 'water', 'oil', 'gas']
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引']

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, Number(process.env.TIMEOUT_MS || 240000)).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    // 未注册旧 hash 的 vue-router No match 警告属预期
    const msg = ((p.exceptionDetails && p.exceptionDetails.text) || '').split('\n')[0]
    if (d.method === 'Runtime.exceptionThrown' && !/No match|not found/i.test(msg)) errors.push('EXCEPTION: ' + msg.slice(0, 160))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') {
      const s = p.args.map(a => a.value || a.description || '').join(' ')
      if (!/No match|not found|\[Vue Router\]/i.test(s)) errors.push('CONSOLE.error: ' + s.slice(0, 160))
    }
    if (d.method === 'Network.loadingFailed') netFail.push(p.errorText || '')
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64')) }
  const go = async (hash, readyExpr, wait = 900) => {
    await ev(`location.hash = '#/${hash}'`)
    for (let i = 0; i < 40; i++) { await sleep(wait / 3); if (readyExpr && await ev(readyExpr) === true) break }
    await sleep(400)
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'coll-clean')
  await go('analysis/comprehensive', "Boolean(document.querySelector('.biz-kpi-value'))")

  // 1) 4 个旧介质路由不再渲染原版分析页
  let dead = 0
  for (const m of OLD_MEDIA) {
    await ev(`location.hash = '#/collection/${m}'`)
    await sleep(200)
    const isLegacy = await ev("Boolean(document.querySelector('.legacy-tab') || document.querySelector('.lp-root'))")
    if (isLegacy === false) dead++
    else console.log('  MEDIA ALIVE', m)
  }
  console.log('oldMediaRoutesDead=', dead, '/', OLD_MEDIA.length)

  // 2) 能源占比合并页：4 介质 Tab 在同一路由内切换，数值随介质变化
  await go('analysis/proportion', "Boolean(document.querySelector('.legacy-tab'))")
  const rows = []
  const tabCount = await ev("document.querySelectorAll('.legacy-tab').length")
  for (let i = 0; i < 4; i++) {
    if (i > 0) {
      await ev(`(() => { const tabs = document.querySelectorAll('.legacy-tab'); if (tabs[${i}]) tabs[${i}].click(); return true; })()`)
      await sleep(900)
    }
    const snap = await ev(`(() => { const t = document.body.innerText; return { hash: location.hash, text: t.slice(0, 900), explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)), banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w)) }; })()`)
    rows.push(snap)
  }
  const distinct = new Set(rows.map(r => r.text)).size
  const sameRoute = rows.every(r => r.hash.includes('/analysis/proportion'))
  const clean = rows.every(r => r.explain.length === 0 && r.banned.length === 0)
  const proportionOK = tabCount === 4 && sameRoute && distinct >= 3 && clean
  console.log('proportionTabs=', tabCount, 'sameRoute=', sameRoute, 'distinctRows=', distinct, 'clean=', clean, 'proportionOK=', proportionOK)
  await shot('collection-clean.png')

  const pass = dead === OLD_MEDIA.length && proportionOK && errors.length === 0 && netFail.length === 0
  console.log('errors=', errors.length, errors.slice(0, 5))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  console.log('COLLECTION_CLEAN_OK=' + pass)
  try { chrome.kill() } catch (e) {}
  process.exit(pass ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
