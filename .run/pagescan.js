// 逐页扫描：登录 → 进入指定模块 → 逐页签打开，每页独立超时；记录每页的元素数、异常与耗时
// 用法: MSYS_NO_PATHCONV=1 ONLY_MOD=1 [TAG_FROM=0] [WAIT=2500] node .run/pagescan.js
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_scan_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const ONLY = (process.env.ONLY_MOD || '1').split(',').map((s) => parseInt(s, 10))
const TAG_FROM = parseInt(process.env.TAG_FROM || '0', 10)
const WAIT = parseInt(process.env.WAIT || '2500', 10)
const SHOT = process.env.SHOT || ''

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1600,900', '--remote-debugging-port=' + port,
    '--host-resolver-rules=MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9',
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } process.exit(2) }, 900000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map(); const errors = []
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, 1).join(' | ').slice(0, 160)) }
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 160))
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression, timeoutMs = 8000) => {
    const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(timeoutMs).then(() => 'TIMEOUT')])
    if (r === 'TIMEOUT') return { __err: 'EVAL TIMEOUT' }
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text + ' ' + ((r.result.exceptionDetails.exception || {}).description || '').slice(0, 160) }
    return r.result.result.value
  }
  await send('Runtime.enable'); await send('Page.enable')
  await send('Page.navigate', { url: BASE + '#/login' }); await sleep(5000)
  await ev(`(function () { var vm = document.querySelector('.login-warp').__vue__; vm.username = 'admin'; vm.psw = '123456'; vm.yzm = window.__localApi.captcha(); vm.submit(); return new Promise(function (resolve) { setTimeout(function () { resolve(location.hash); }, 4500); }); })()`, 20000)
  await send('Page.navigate', { url: BASE + '#/summarySituation' }); await sleep(6000)
  for (const mi of ONLY) {
    await send('Page.navigate', { url: BASE + '#/summarySituation' }); await sleep(6000)
    const mod = await ev(`(function () { var items = document.querySelectorAll('.slider-warp .menu-item'); var name = items[${mi}].innerText.replace(/\\s+/g, ' ').slice(0, 12); items[${mi}].click(); return name; })()`)
    await sleep(7000)
    const tags = await ev(`(function () { return Array.prototype.map.call(document.querySelectorAll('.tags-li'), function (e) { return { t: e.innerText.trim(), h: e.querySelector('a') ? e.querySelector('a').getAttribute('href') : '' }; }); })()`)
    console.log('## 模块 ' + mi + ' ' + mod + ' 页签 ' + (tags ? tags.length : 0))
    for (let ti = TAG_FROM; tags && ti < tags.length; ti++) {
      errors.length = 0
      const t0 = Date.now()
      await ev(`(function () { var l = document.querySelectorAll('.tags-li')[${ti}] ? document.querySelectorAll('.tags-li')[${ti}].querySelector('a') : null; if (l) { l.click(); } else { location.hash = '${tags[ti].h}'; } return 1; })()`)
      await sleep(WAIT)
      const s = await ev(`(function () { var fb = document.querySelector('.frame-box'); return { hash: location.hash, els: fb ? fb.querySelectorAll('*').length : -1 }; })()`, 8000)
      const ms = Date.now() - t0 - WAIT - 0
      console.log('  - ' + (tags[ti].t || '').padEnd(10) + (s.__err ? 'HANG/ERR: ' + s.__err : 'els=' + s.els) + ' err=' + errors.length + (ms > 2000 ? ' +' + ms + 'ms' : ''))
      if (errors.length) [...new Set(errors)].slice(0, 3).forEach((e) => console.log('      ' + e))
      if (SHOT && s && !s.__err) {
        const shot = await send('Page.captureScreenshot', { format: 'png' })
        if (shot.result && shot.result.data) fs.writeFileSync(path.join(__dirname, SHOT + '_' + mi + '_' + ti + '.png'), Buffer.from(shot.result.data, 'base64'))
      }
      if (s.__err) { // 页面卡死：整页刷新后重新进入模块继续
        await send('Page.navigate', { url: BASE + '#/summarySituation' }); await sleep(6000)
        await ev(`(function () { document.querySelectorAll('.slider-warp .menu-item')[${mi}].click(); return 1; })()`); await sleep(6000)
      }
    }
  }
  ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 500)
}
main().catch((e) => { console.log('ERR ' + e); process.exit(1) })
