// 登录与导航全流程验证（CDP）
// 用法: MSYS_NO_PATHCONV=1 node .run/flow.js
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const HERE = __dirname
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_flow_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
const warnings = []

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1600,900',
    '--remote-debugging-port=' + port,
    '--host-resolver-rules=MAP *.baidu.com 127.0.0.1:9, MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9',
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } process.exit(2) }, 240000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map(); const netFail = []; const docs = []; const reqUrl = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, 3).join(' | ').slice(0, 500)) }
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 400))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'warning') warnings.push(p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 160))
    if (d.method === 'Network.requestWillBeSent') reqUrl.set(p.requestId, p.request.url + ' <- ' + ((p.initiator && p.initiator.stack && p.initiator.stack.callFrames) || []).slice(0, 2).map((f) => f.functionName + '@' + String(f.url).split('/').pop().split('?')[0] + ':' + f.lineNumber).join(' <- '))
    if (d.method === 'Network.loadingFailed' && !/baidu|ERR_BLOCKED_BY_CLIENT/.test(p.errorText)) netFail.push(p.errorText + ' ' + p.type + ' ' + (reqUrl.get(p.requestId) || ''))
    if (d.method === 'Network.requestWillBeSent' && p.type === 'Document') docs.push(new Date().toISOString().slice(11, 19) + ' ' + p.request.url + ' | initiator=' + JSON.stringify(p.initiator && p.initiator.type) + ' ' + ((p.initiator && p.initiator.stack && p.initiator.stack.callFrames || []).slice(0, 3).map((f) => f.functionName + '@' + String(f.url).split('/').pop().split('?')[0] + ':' + f.lineNumber).join(' <- ')))
    if (d.method === 'Page.javascriptDialogOpening') docs.push('DIALOG ' + p.message)
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression, timeoutMs = 20000) => {
    const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(timeoutMs).then(() => 'TIMEOUT')])
    if (r === 'TIMEOUT') return { __err: 'EVAL TIMEOUT' }
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text + ' ' + (r.result.exceptionDetails.exception || {}).description }
    return r.result.result.value
  }
  const waitFor = async (expression, timeoutMs = 120000) => {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
      if (await ev(expression)) return true
      await sleep(1000)
    }
    throw new Error('等待页面就绪超时：' + expression)
  }
  const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'png' }); const f = path.join(HERE, name + '.png'); fs.writeFileSync(f, Buffer.from(s.result.data, 'base64')); return f }
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Log.enable')

  const log = (k, v) => console.log(k.padEnd(26), typeof v === 'string' ? v : JSON.stringify(v))

  // 1. 登录页
  await send('Page.navigate', { url: BASE + '#/login' }); await waitFor(`!!document.querySelector('.login-warp')&&!!document.querySelector('.login-warp').__vue__`)
  const cap = await ev(`(function(){var i=document.querySelector('img.identifybox');return {src:(i&&i.src||'').slice(0,40),w:i&&i.naturalWidth,h:i&&i.naturalHeight,code:(window.__localApi&&window.__localApi.captcha())||''}})()`)
  log('1 captcha image', cap)
  await shot('flow_1_login')

  // 2. 错误密码：应提示且不进入系统
  const wrong = await ev(`(function(){var vm=document.querySelector('.login-warp').__vue__;vm.username='admin';vm.psw='wrong';vm.yzm=window.__localApi.captcha();vm.submit();return new Promise(function(r){setTimeout(function(){r({hash:location.hash,msg:[...document.querySelectorAll('.el-message')].map(function(e){return e.innerText}),cap:window.__localApi.captcha()})},1800)})})()`)
  log('2 wrong password', wrong)
  // 3. 错误验证码：应提示并自动换图
  const wrongCap = await ev(`(function(){var vm=document.querySelector('.login-warp').__vue__;vm.username='admin';vm.psw='123456';vm.yzm='0000';vm.submit();return new Promise(function(r){setTimeout(function(){r({hash:location.hash,msg:[...document.querySelectorAll('.el-message')].map(function(e){return e.innerText}),cap:(window.__localApi.captcha()||'').length})},1800)})})()`)
  log('3 wrong captcha', wrongCap)
  await sleep(1500)
  // 4. 正确登录
  await ev(`(function () {
    var vm = document.querySelector('.login-warp').__vue__;
    vm.username = 'admin'; vm.psw = '123456'; vm.yzm = window.__localApi.captcha();
    vm.submit(); return 1;
  })()`)
  await waitFor(`location.hash==='#/summarySituation'`)
  const ok = await ev(`(function () {
    return {
      hash: location.hash,
      session: sessionStorage.getItem('ove_session'),
      uname: sessionStorage.getItem('uname'),
      company: sessionStorage.getItem('company_name'),
      msg: Array.prototype.map.call(document.querySelectorAll('.el-message'), function (e) { return e.innerText })
    };
  })()`)
  log('4 login admin/123456', ok)
  await shot('flow_2_bigscreen')

  // 5. 首页 → 模块列表
  await send('Page.navigate', { url: BASE + '#/summarySituation' }); await waitFor(`document.querySelectorAll('.slider-warp .menu-item').length>=12`); await sleep(500)
  const home = await ev(`(function () {
    return {
      hash: location.hash,
      modules: Array.prototype.map.call(document.querySelectorAll('.slider-warp .menu-item .title-bar'), function (e) { return e.innerText; })
    };
  })()`)
  log('5 home modules', home)
  await shot('flow_3_home')

  // 6. 点击第一个模块（公司用能）
  await ev(`(function () { var items = document.querySelectorAll('.slider-warp .menu-item'); items[1].click(); return items.length; })()`); await waitFor(`document.querySelectorAll('.tags-li').length>0`); await sleep(500)

  const mod = await ev(`(function () {
    var titles = function (sel) { return Array.prototype.map.call(document.querySelectorAll(sel), function (e) { return e.innerText; }); };
    var fb = document.querySelector('.frame-box');
    return {
      hash: location.hash,
      slider: titles('.slider-warp .menu-item .title-bar').slice(0, 8),
      tags: titles('.tags-li').slice(0, 12),
      tagsN: document.querySelectorAll('.tags-li').length,
      frameChildren: fb ? fb.children.length : -1,
      els: document.querySelectorAll('*').length
    };
  })()`)
  log('6 module 公司用能', mod)
  await shot('flow_4_module')

  // 7. 依次点页签，统计每页是否有内容、有无新异常
  const tags = await ev(`(function () { return Array.prototype.map.call(document.querySelectorAll('.tags-li'), function (e) { return e.innerText; }); })()`)
  const results = []
  for (let i = 0; i < tags.length; i++) {
    const before = errors.length
    await ev(`(function(){var l=document.querySelectorAll('.tags-li')[${i}].querySelector('a');l.click();return 1})()`); await sleep(4500)
    const r = await ev(`(function () {
      var fb = document.querySelector('.frame-box');
      var act = document.querySelector('.tags-li.active');
      return {
        hash: location.hash,
        title: act ? act.innerText : '',
        els: fb ? fb.querySelectorAll('*').length : -1,
        text: fb ? fb.innerText.replace(/\s+/g, ' ').slice(0, 90) : ''
      };
    })()`)
    r.newErrors = errors.length - before
    results.push(r)
  }
  console.log('--- 页签逐页 ---')
  results.forEach((r) => console.log(('  ' + r.title).padEnd(16), 'els=' + r.els, 'err+' + r.newErrors, '|', r.text))
  await shot('flow_5_last_page')

  // 8. 本地接口调用统计
  const calls = await ev(`JSON.stringify(window.__localApi.calls)`)
  fs.writeFileSync(path.join(HERE, 'flow_calls.json'), calls || '{}')
  console.log('--- 文档请求（整页加载）---'); docs.forEach((e) => console.log('  ' + e.slice(0, 260)))
  console.log('--- 本地接口调用 ---')
  console.log(calls)

  console.log('--- 异常(' + errors.length + ') ---')
  ;[...new Set(errors)].slice(0, 25).forEach((e) => console.log('  ' + e))
  console.log('--- 网络失败(' + netFail.length + ') ---'); [...new Set(netFail)].slice(0, 8).forEach((e) => console.log('  ' + e))
  console.log('--- 警告去重(' + new Set(warnings).size + ') ---'); [...new Set(warnings)].slice(0, 12).forEach((e) => console.log('  ' + e))
  ws.close(); try { chrome.kill() } catch (e) { } setTimeout(() => process.exit(0), 300)
}
main().catch((e) => { console.error('FAILED', e); process.exit(1) })
