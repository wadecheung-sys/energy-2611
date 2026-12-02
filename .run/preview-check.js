// 验证免登录直达大屏的预览入口：打开 preview.html -> 应落到 #/energyScreen 并渲染
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL = process.env.PREVIEW_URL || 'http://127.0.0.1:8199/preview.html'
const WAIT = parseInt(process.argv[2] || '14000', 10)
const W = 1920, H = 1080
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_pv_'))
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
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, 2).join(' | ').slice(0, 200)) }
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 200))
    if (d.method === 'Network.loadingFailed') errors.push('NET.fail: ' + (p.errorText || ''))
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }
    return r.result.result.value
  }
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await sleep(WAIT)
  const state = await ev(`(function () {
    var el = document.querySelector('.energy-screen');
    var txt = el ? el.innerText.replace(/\\s+/g, ' ').slice(0, 260) : '';
    return {
      hash: location.hash,
      hasScreen: !!el,
      columns: document.querySelectorAll('.screen-column').length,
      hasGreenRing: !!document.querySelector('.green-ring, .green-ring-center'),
      hasWarning: /能耗预警/.test(txt),
      hasPurchased: /外购绿电/.test(txt),
      hasTrees: /等效植树/.test(txt),
      text: txt,
      frames: document.querySelectorAll('canvas').length
    };
  })()`)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  if (shot.result && shot.result.data) {
    fs.writeFileSync(path.join(__dirname, 'preview_check.png'), Buffer.from(shot.result.data, 'base64'))
  }
  console.log(JSON.stringify({ url: URL, state, errors: errors.slice(0, 8), errorCount: errors.length }, null, 2))
  try { chrome.kill() } catch (e) { }
  process.exit(0)
}
main().catch((e) => { console.error('FATAL', e); process.exit(1) })
