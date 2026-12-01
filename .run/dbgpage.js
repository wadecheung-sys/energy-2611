// 单页调试：登录 → 进入模块 → 路由跳转到指定页，按顺序输出前 N 条控制台错误的堆栈，并输出接口调用计数
// 用法: MSYS_NO_PATHCONV=1 PAGE=/energyInfo MOD=1 node .run/dbgpage.js
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const io_read = (f) => require('fs').readFileSync(f, 'utf8')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const PAGE = process.env.PAGE || '/energyInfo'
const MOD = parseInt(process.env.MOD || '1', 10)
const WAIT = parseInt(process.env.WAIT || '4000', 10)
const N = parseInt(process.env.N || '12', 10)
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_dbgp_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1600,900', '--remote-debugging-port=' + port,
    '--host-resolver-rules=MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9',
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } process.exit(2) }, 120000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map(); const errors = []; const netFail = []; const reqUrl = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (process.env.NET) {
      if (d.method === 'Network.loadingFailed' && !p.canceled) netFail.push(p.type + ' ' + p.errorText + ' ' + (reqUrl.get(p.requestId) || ''))
      if (d.method === 'Network.requestWillBeSent') reqUrl.set(p.requestId, p.request.url)
      if (d.method === 'Network.responseReceived' && p.response.status >= 400) netFail.push(p.type + ' HTTP ' + p.response.status + ' ' + p.response.url)
    }
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, parseInt(process.env.STACK || '6', 10)).join(' | ').slice(0, parseInt(process.env.STACK_LEN || '700', 10))) }
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 700))
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression, timeoutMs = 8000) => {
    const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(timeoutMs).then(() => 'TIMEOUT')])
    if (r === 'TIMEOUT') return { __err: 'EVAL TIMEOUT' }
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text + ' ' + ((r.result.exceptionDetails.exception || {}).description || '').slice(0, 200) }
    return r.result.result.value
  }
  await send('Runtime.enable'); await send('Page.enable')
  if (process.env.NET) await send('Network.enable')
  await send('Page.navigate', { url: BASE + '#/login' }); await sleep(5000)
  await ev(`(function () { var vm = document.querySelector('.login-warp').__vue__; vm.username = 'admin'; vm.psw = '123456'; vm.yzm = window.__localApi.captcha(); vm.submit(); return new Promise(function (resolve) { setTimeout(function () { resolve(location.hash); }, 4500); }); })()`, 20000)
  await send('Page.navigate', { url: BASE + '#/summarySituation' }); await sleep(6000)
  await ev(`(function () { document.querySelectorAll('.slider-warp .menu-item')[${MOD}].click(); return 1; })()`); await sleep(7000)
  errors.length = 0
  if (process.env.PRE_EXPR_FILE) process.env.PRE_EXPR = io_read(process.env.PRE_EXPR_FILE)
  if (process.env.PRE_EXPR) console.log('PRE:', JSON.stringify(await ev('(function(){ ' + process.env.PRE_EXPR + ' })()')))
  await ev(`(function () { window.__localApi.__t0 = performance.now(); document.querySelector('#app').__vue__.$router.push('${PAGE}').catch(function (e) {}); return 1; })()`)
  await sleep(WAIT)
  const calls = await ev(`(function () { var c = window.__localApi.calls; var out = {}; Object.keys(c).forEach(function (k) { if (c[k].count > 2) out[k] = c[k].count; }); return out; })()`, 5000)
  console.log('calls >2:', JSON.stringify(calls).slice(0, 600))
  if (process.env.EXPR || process.env.EXPR_FILE) {
    if (process.env.EXPR_FILE) process.env.EXPR = io_read(process.env.EXPR_FILE)
    const r = await ev('(function(){ try { return JSON.stringify((function(){ var app=document.querySelector("#app").__vue__; var route=app.$route; var vm=route.matched[route.matched.length-1].instances.default; ' + process.env.EXPR + ' })()).slice(0,' + (process.env.EXPR_LEN || '1500') + ') } catch(e){ return "EXPR ERR " + e.message } })()', 8000)
    console.log('EXPR:', JSON.stringify(r))
  }
  if (process.env.POST_EXPR_FILE) process.env.POST_EXPR = io_read(process.env.POST_EXPR_FILE)
  if (process.env.POST_EXPR) console.log('POST:', JSON.stringify(await ev('(function(){ ' + process.env.POST_EXPR + ' })()')))
  if (process.env.SHOT) { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(process.env.SHOT, Buffer.from(s.result.data, 'base64')); console.log('shot:', process.env.SHOT) }
  console.log('errors captured:', errors.length)
  if (process.env.NET) { console.log('net failures:', netFail.length); [...new Set(netFail)].slice(0, 30).forEach((f) => console.log('  NET ' + f.slice(0, 220))) }
  ;[...new Set(errors)].slice(0, N).forEach((e, i) => console.log('\n#' + i + ' ' + e.replace(/webpack-internal:\/\/\/[^!]+!\//g, '').slice(0, 600)))
  ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 500)
}
main().catch((e) => { console.log('ERR ' + e); process.exit(1) })
