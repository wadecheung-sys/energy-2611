// 调试：开启记录代理后访问指定页签，检查 JSON.stringify(shapes) 是否可完成、页面是否卡死
// 用法: MSYS_NO_PATHCONV=1 node .run/dbgrec.js
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_dbg_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1600,900', '--remote-debugging-port=' + port,
    '--host-resolver-rules=MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9',
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } process.exit(2) }, 240000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression, timeoutMs = 20000) => {
    const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(timeoutMs).then(() => 'TIMEOUT')])
    if (r === 'TIMEOUT') return { __err: 'EVAL TIMEOUT' }
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text + ' ' + ((r.result.exceptionDetails.exception || {}).description || '').slice(0, 300) }
    return r.result.result.value
  }
  await send('Runtime.enable'); await send('Page.enable')
  await send('Page.navigate', { url: BASE + '#/login' }); await sleep(5000)
  await ev(`(function () { var vm = document.querySelector('.login-warp').__vue__; vm.username = 'admin'; vm.psw = '123456'; vm.yzm = window.__localApi.captcha(); vm.submit(); return new Promise(function (resolve) { setTimeout(function () { resolve(location.hash); }, 4500); }); })()`, 20000)
  await send('Page.navigate', { url: BASE + '#/summarySituation' }); await sleep(6000)
  await ev(`(function () { window.__localApi.record(true); return 1; })()`)
  await ev(`(function () { document.querySelector('#app').__vue__.$router.push('/parkColligationEnergy').catch(function (e) {}); return 1; })()`)
  await sleep(6000)
  console.log('els', JSON.stringify(await ev(`(function () { var fb = document.querySelector('.frame-box'); return fb ? fb.querySelectorAll('*').length : -1; })()`, 10000)))
  console.log('shape keys', JSON.stringify(await ev(`(function () { var s = window.__localApi.shapes; return Object.keys(s).map(function (k) { return k + ':' + Object.keys(s[k]).length; }); })()`, 10000)))
  console.log('probe keys', JSON.stringify(await ev(`(function () { var s = window.__localApi.shapes; var out = []; Object.keys(s).forEach(function (k) { Object.keys(s[k]).forEach(function (p) { var v = s[k][p]; if (typeof v !== 'object' || v === null) out.push('BAD ' + k + p); else Object.keys(v).forEach(function (c) { if (typeof v[c] === 'object' && v[c] !== null && !Array.isArray(v[c]) && c !== 'calls') out.push('NESTED ' + k + ' ' + p + ' ' + c) }) }) }); return out.slice(0, 10); })()`, 10000)))
  console.log('paths', JSON.stringify(await ev(`(function () { var s = window.__localApi.shapes; var k = 'Park_energy_loss/get_compare_power'; var keys = Object.keys(s[k]); keys.sort(function (a, b) { return b.length - a.length; }); var lens = {}; keys.forEach(function (x) { var L = x.length > 200 ? 'gt200' : (x.length > 50 ? 'gt50' : 'le50'); lens[L] = (lens[L] || 0) + 1; }); return { lens: lens, longest: keys.slice(0, 3).map(function (x) { return x.slice(0, 300); }), sample: keys.filter(function (x) { return x.length < 50; }).slice(0, 40) }; })()`, 20000)))
  console.log('stringify len', JSON.stringify(await ev(`(function () { var t0 = Date.now(); var s = JSON.stringify(window.__localApi.shapes); return { len: s.length, ms: Date.now() - t0 }; })()`, 60000)))
  ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 500)
}
main().catch((e) => { console.log('ERR ' + e); process.exit(1) })
