// 登录后默认大屏 -> 嵌入大屏 -> 「进入后台」回业务首页 全流程验证（CDP）
// 自带静态服务器，直接验证 dist/ 产物，不依赖 dev server。
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PORT = 8300 + Math.floor(Math.random() * 100)
const LIVE = process.env.LIVE_URL || ''
const BASE = LIVE || `http://127.0.0.1:${PORT}/`
const CDP_PORT = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_embed_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
const netFail = []

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.mp4': 'video/mp4',
  '.obj': 'text/plain', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.map': 'application/json', '.gifv': 'image/gif' }
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0])
  if (p === '/' || p === '') p = '/index.html'
  const f = path.join(DIST, p)
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('404'); return }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' })
  fs.createReadStream(f).pipe(res)
})

async function main () {
  if (!LIVE) await new Promise(r => server.listen(PORT, '127.0.0.1', r))
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + CDP_PORT,
    '--host-resolver-rules=MAP *.baidu.com 127.0.0.1:9, MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9',
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } }, 180000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + CDP_PORT + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, 2).join(' | ').slice(0, 220)) }
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 220))
    if (d.method === 'Network.loadingFailed' && !/baidu|ERR_BLOCKED_BY_CLIENT/.test(p.errorText)) netFail.push(p.errorText || '')
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }
    return r.result.result.value
  }
  const waitFor = async (expression, timeoutMs = 60000) => {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
      if (await ev(expression)) return true
      await sleep(700)
    }
    throw new Error('等待超时：' + expression)
  }
  const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(__dirname, name + '.png'), Buffer.from(s.result.data, 'base64')) }

  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: BASE })
  await waitFor(`!!document.querySelector('.login-warp')`, 40000)
  const loginHash = await ev('location.hash')

  // 登录（验证码由本地数据层生成）
  await ev(`(function(){var vm=document.querySelector('.login-warp').__vue__;vm.username='admin';vm.psw='123456';vm.yzm=window.__localApi.captcha();vm.submit();return 1})()`)
  await waitFor(`location.hash === '#/dashboard'`, 60000)
  await sleep(5000)
  const dash = await ev(`(function(){
    var f=document.querySelector('iframe.screen-embed-frame');
    var d=f&&f.contentDocument;
    var txt=d?d.body.innerText.replace(/\\s+/g,' '):'';
    return {
      hash: location.hash,
      iframe: !!f, iframeSrc: f?f.getAttribute('src'):'',
      iframeReady: !!d && !!d.querySelector('.home'),
      panels: d?d.querySelectorAll('.itemBody').length:0,
      mapMarkers: d?d.querySelectorAll('.map-marker').length:0,
      gisDistricts: d?/曹妃甸区|乐亭县|遵化市/.test(txt):false,
      backendBtn: d?!!Array.from(d.querySelectorAll('button')).find(b=>b.innerText.indexOf('进入后台')>=0):false,
      themeBtn: d?/主题色/.test(txt):false,
      text: txt.slice(0,160)
    };})()`)
  await shot('flow_login_dashboard')

  // 点击大屏内「进入后台」
  const clicked = await ev(`(function(){
    var f=document.querySelector('iframe.screen-embed-frame'); var d=f&&f.contentDocument;
    if(!d) return false;
    var b=Array.from(d.querySelectorAll('button')).find(b=>b.innerText.indexOf('进入后台')>=0);
    if(!b) return false; b.click(); return true; })()`)
  let backHash = ''
  try { await waitFor(`location.hash === '#/summarySituation'`, 20000); backHash = await ev('location.hash') } catch (e) { backHash = await ev('location.hash') }
  await sleep(1200)
  await shot('flow_backend_home')

  console.log(JSON.stringify({ BASE, loginHash, dash, clicked, backHash,
    errors: errors.slice(0, 8), errorCount: errors.length, netFail: netFail.slice(0, 6), netFailCount: netFail.length }, null, 2))
  try { chrome.kill() } catch (e) { }
  if (!LIVE) server.close()
}
main().catch(e => { console.error('FAIL', e); try { if (!LIVE) server.close() } catch (x) { } process.exit(1) })
