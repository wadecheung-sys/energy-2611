// 登录后对指定路由整页截图（CDP）。用法: MSYS_NO_PATHCONV=1 node .run/shot.js /colligationEnergy cockpit [waitMs] [width] [height]
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const HASH = process.argv[2] || '/summarySituation'
const NAME = process.argv[3] || 'page'
const WAIT = parseInt(process.argv[4] || '9000', 10)
const W = process.argv[5] || '1600'
const H = process.argv[6] || '900'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_shot_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=' + W + ',' + H, '--remote-debugging-port=' + port,
    '--host-resolver-rules=MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9',
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } process.exit(2) }, 120000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, 2).join(' | ').slice(0, 240)) }
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 240))
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression, timeoutMs = 20000) => {
    const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(timeoutMs).then(() => 'TIMEOUT')])
    if (r === 'TIMEOUT') return { __err: 'EVAL TIMEOUT' }
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text + ' ' + ((r.result.exceptionDetails.exception || {}).description || '').slice(0, 200) }
    return r.result.result.value
  }
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: BASE + '#/login' }); await sleep(5000)
  const login = await ev(`(function () {
    var vm = document.querySelector('.login-warp').__vue__;
    vm.username = 'admin'; vm.psw = '123456'; vm.yzm = window.__localApi.captcha(); vm.submit();
    return new Promise(function (resolve) { setTimeout(function () { resolve(location.hash); }, 4500); });
  })()`, 20000)
  console.log('login →', JSON.stringify(login))
  await send('Page.navigate', { url: BASE + '#' + HASH }); await sleep(WAIT)
  const state = await ev(`(function () { var fb = document.querySelector('.frame-box'); return { hash: location.hash, els: fb ? fb.querySelectorAll('*').length : -1, size: fb ? [fb.clientWidth, fb.clientHeight] : null, text: fb ? fb.innerText.replace(/\\s+/g, ' ').slice(0, 160) : '' }; })()`)
  console.log('page', JSON.stringify(state))
  if (process.env.SCROLL === 'full') { await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }) }
  const s = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(path.join(__dirname, NAME + '.png'), Buffer.from(s.result.data, 'base64'))
  console.log('--- 异常(' + errors.length + ') ---'); [...new Set(errors)].slice(0, 15).forEach((e) => console.log('  ' + e))
  ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 500)
}
main().catch((e) => { console.log('ERR ' + e); process.exit(1) })
