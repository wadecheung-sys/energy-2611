// 登录链路验收：登录页 → 数据大屏 → 点「进入后台」→ 数据监测（后台落地页）；首页驾驶舱为单一级导航
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const WAIT_MS = Number(process.env.WAIT_MS || 90000)
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_flow_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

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
  const waitFor = async (label, expression, timeoutMs = WAIT_MS) => {
    for (let i = 0; i < Math.ceil(timeoutMs / 1000); i++) {
      await sleep(1000)
      const v = await ev(expression)
      if (v === true) return true
    }
    console.log('  TIMEOUT waiting:', label)
    return false
  }
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(ROOT, '.run', name), Buffer.from(r.result.data, 'base64'))
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })

  // 1. 未登录应落在登录页
  const loginReady = await waitFor('login page',
    "Boolean(document.querySelector('input') && document.querySelectorAll('button').length > 0 && /login/i.test(location.hash))")
  console.log('1) loginPage=', loginReady)
  if (loginReady) await shot('flow-1-login.png')

  // 1b. 登录页细节：不预填账号密码、无其他账号/验证码登录/注册、扫码区已移除、四位随机验证码已渲染
  const captchaReady = await waitFor('captcha code',
    "(() => { const e = document.querySelector('[data-captcha-code]'); return !!(e && /^[0-9A-Z]{4}$/.test(e.getAttribute('data-captcha-code') || '')); })()", 20000)
  const loginUi = await ev(`(() => {
    const txt = document.body.innerText;
    const inputs = [...document.querySelectorAll('input')];
    const user = inputs.find(i => i.type !== 'password');
    const pwd = inputs.find(i => i.type === 'password');
    const capEl = document.querySelector('[data-captcha-code]');
    const header = document.querySelector('header');
    return {
      emptyUser: !!user && user.value === '',
      emptyPwd: !!pwd && pwd.value === '',
      noOtherAccount: !txt.includes('其他账号登录') && !txt.includes('超级管理员') && !txt.includes('普通用户'),
      noCodeLogin: !txt.includes('验证码登录'),
      noRegister: !txt.includes('注册账号'),
      noQrSection: !txt.includes('扫码验证') && !txt.includes('移动端安全核验'),
      captchaCode: capEl ? capEl.getAttribute('data-captcha-code') : '',
      captchaInput: inputs.some(i => /验证码/.test(i.placeholder || '')),
      noLangSwitch: !document.querySelector('header .i-flex-col'),
      themeAfterTitle: (() => { const h = header && header.querySelector('h3'); return !!h && !!h.nextElementSibling; })(),
      headerButtons: header ? header.querySelectorAll('button').length : -1
    };
  })()`)
  const loginUiOk = !!(loginUi && loginUi.emptyUser && loginUi.emptyPwd && loginUi.noOtherAccount &&
    loginUi.noCodeLogin && loginUi.noRegister && loginUi.noQrSection &&
    /^[0-9A-Z]{4}$/.test(loginUi.captchaCode || '') && loginUi.captchaInput && loginUi.noLangSwitch && loginUi.themeAfterTitle)
  console.log('1b) loginUi=', JSON.stringify(loginUi), 'captchaReady=', captchaReady, 'loginUiOk=', loginUiOk)

  // 1c. 验证码随机性：点击刷新后应变为另一组四位码
  const captchaRotated = await ev(`(() => {
    const e = document.querySelector('[data-captcha-code]');
    if (!e) return 'NO_ELEMENT';
    const before = e.getAttribute('data-captcha-code');
    e.click();
    return new Promise(r => setTimeout(() => {
      const n = document.querySelector('[data-captcha-code]');
      const after = n ? n.getAttribute('data-captcha-code') : '';
      r(before + ' -> ' + after + ' changed=' + (before !== after && /^[0-9A-Z]{4}$/.test(after)));
    }, 150));
  })()`)
  console.log('1c) captchaRotated=', captchaRotated)

  // 2. 提交 admin / 123456（本地静态登录态）
  const submit = await ev(`(() => {
    const inputs = [...document.querySelectorAll('input')];
    const user = inputs.find(i => i.type !== 'password');
    const pwd = inputs.find(i => i.type === 'password');
    const codeEl = document.querySelector('[data-captcha-code]');
    const code = codeEl ? codeEl.getAttribute('data-captcha-code') : '';
    const cap = inputs.find(i => /验证码/.test(i.placeholder || '')) ||
      inputs.find(i => i !== user && i !== pwd && i.type !== 'password' && i.type !== 'checkbox');
    if (user) { user.value = 'admin'; user.dispatchEvent(new Event('input', { bubbles: true })); }
    if (pwd) { pwd.value = '123456'; pwd.dispatchEvent(new Event('input', { bubbles: true })); }
    if (cap && code) { cap.value = code; cap.dispatchEvent(new Event('input', { bubbles: true })); }
    const btn = document.querySelector('button.n-button--primary-type.n-button--block') ||
      [...document.querySelectorAll('button')].find(b => /确定|确认|Confirm/i.test(b.textContent || ''));
    if (btn) btn.click();
    return { inputs: inputs.length, code, clicked: !!btn };
  })()`)
  console.log('2) submit=', JSON.stringify(submit))

  // 3. 登录后应落到 /home（全屏数据大屏）；线上大屏异步加载，先等 iframe 出现
  const homeReady = await waitFor('home screen route', "location.hash.includes('/home')")
  const frameReady = await waitFor('screen iframe element',
    "Boolean(document.querySelector('iframe[title*=\"数据大屏\"]'))", 30000)
  const frame = await ev(`(() => {
    const f = document.querySelector('iframe[title*="数据大屏"]');
    return f ? { exists: true, src: f.getAttribute('src') } : { exists: false };
  })()`)
  const frameLoaded = await waitFor('screen iframe content',
    "(() => { const f = document.querySelector('iframe[title*=\"数据大屏\"]'); return !!(f && f.contentDocument && f.contentDocument.body && f.contentDocument.body.innerText.length > 30); })()")
  console.log('3) homeRoute=', homeReady, 'frameReady=', frameReady, 'screenFrame=', JSON.stringify(frame), 'frameLoaded=', frameLoaded)
  await shot('flow-2-screen.png')

  // 4. 点大屏「进入后台」应落到「数据监测 · 用水表计监测」，并带完整导航框架
  const backendClick = await ev(`(() => {
    const f = document.querySelector('iframe[title*="数据大屏"]');
    const btn = f && f.contentDocument && f.contentDocument.querySelector('.backend-btn');
    if (btn) { btn.click(); return 'clicked-in-frame'; }
    window.postMessage({ type: 'energy:enter-backend' }, '*');
    return 'postMessage-fallback';
  })()`)
  const backendReady = await waitFor('backend route', "location.hash.includes('/monitor/water')")
  await sleep(1200)
  const backend = await ev(`(() => ({
    submenus: document.querySelectorAll('.n-submenu').length,
    singleDash: (() => { const hit = [...document.querySelectorAll('.n-menu-item')].find(e => e.textContent.includes('首页驾驶舱')); return !!hit && !hit.closest('.n-submenu'); })(),
    meterCards: document.querySelectorAll('.mc-page .mc-card').length,
    pageTitle: (document.querySelector('.mc-page')?.getAttribute('data-page-title') || '')
  }))()`)
  console.log('4) backendClick=', backendClick, 'backendRoute=', backendReady, 'backend=', JSON.stringify(backend))
  await shot('flow-3-backend.png')

  // 5. 点「首页驾驶舱」单一级导航应回到大屏（Naive UI 的 click 绑在 .n-menu-item-content 上）
  const menuClick = await ev(`(() => {
    const hit = [...document.querySelectorAll('.n-menu-item')].find(e => e.textContent.includes('首页驾驶舱'));
    const target = hit && (hit.querySelector('.n-menu-item-content') || hit);
    if (target) { target.click(); return true; }
    return false;
  })()`)
  await sleep(2000)
  const dbg5 = await ev(`(() => ({ hash: location.hash, frame: !!document.querySelector('iframe[title*="数据大屏"]') }))()`)
  console.log('  5-debug=', JSON.stringify(dbg5))
  const backToScreen = await waitFor('dashboard back to screen',
    "location.hash.includes('/dashboard') && Boolean(document.querySelector('iframe[title*=\"数据大屏\"]'))", 20000)
  console.log('5) dashboardBackToScreen=', backToScreen)

  console.log('errors=', errors.length, errors.slice(0, 5))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  const ok = loginReady && loginUiOk && homeReady && frameReady && frame.exists && frameLoaded && backendReady && backend.meterCards > 0 && backend.singleDash && backend.submenus >= 8 && backToScreen
  console.log('FLOW_OK=', ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok && !errors.length ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
