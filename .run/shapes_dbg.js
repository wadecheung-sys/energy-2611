// 结构探测：开启访问记录代理后遍历大屏 + 首页 + 7 个模块的全部页签，输出每个接口被读取字段的类型摘要
// 用法: MSYS_NO_PATHCONV=1 node .run/shapes.js [--fast]
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const HERE = __dirname
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_shape_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []
const PER_PAGE = parseInt(process.env.PER_PAGE || '3500', 10)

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
  let id = 0; const pend = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, 2).join(' | ').slice(0, 220)) }
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 220))
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression, timeoutMs = 20000) => {
    const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(timeoutMs).then(() => 'TIMEOUT')])
    if (r === 'TIMEOUT') return { __err: 'EVAL TIMEOUT' }
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text + ' ' + ((r.result.exceptionDetails.exception || {}).description || '').slice(0, 160) }
    return r.result.result.value
  }
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')

  // 登录：验证码由本地生成（window.__localApi.captcha）
  const login = async () => {
    await send('Page.navigate', { url: BASE + '#/login' }); await sleep(5000)
    return ev(`(function () { var vm = document.querySelector('.login-warp').__vue__; vm.username = 'admin'; vm.psw = '123456'; vm.yzm = window.__localApi.captcha(); vm.submit(); return new Promise(function (resolve) { setTimeout(function () { resolve(location.hash); }, 4500); }); })()`, 20000)
  }
  await login()
  // 开启结构探测（hash 路由切换不会丢失 window 状态；整页跳转才会）
  await ev(`(function () { window.__localApi.record(true); return 1; })()`)
  const visit = async (hash, waitMs) => {
    const r = await ev(`(function () { document.querySelector('#app').__vue__.$router.push('${hash}').catch(function (e) {}); return 1; })()`)
    await sleep(waitMs)
    const s = await ev(`(function () { var fb = document.querySelector('.frame-box'); return { hash: location.hash, els: fb ? fb.querySelectorAll('*').length : -1 }; })()`)
    console.log('  visit', hash.padEnd(34), JSON.stringify(s))
  }

  // 大屏：登录后已在 bigScreen，但探测是在登录后才开启；用路由跳转离开再回来，使其重新取数并被记录
  await visit('/summarySituation', 9000)
  await visit('/bigScreen', 8000)
  await visit('/summarySituation', 8000)

  // 7 个模块：逐模块点击左侧导航 → 读取页签 → 逐页签访问
  // 整页刷新会清空模块级记录，因此每个模块单独落盘：shapes_m{mi}.json（原始）+ shapes_sum_m{mi}.json（摘要）
  // ONLY_MOD=7 只跑指定模块（逗号分隔）；TAG_FROM=20 从模块内第 20 个页签续跑
  const n = await ev(`document.querySelectorAll('.slider-warp .menu-item').length`)
  const only = (process.env.ONLY_MOD || '').split(',').map((s) => parseInt(s, 10)).filter((x) => x)
  const tagFrom = parseInt(process.env.TAG_FROM || '0', 10)
  const dump = async (mi) => {
    const raw = await ev('JSON.stringify(window.__localApi.shapes)', 30000)
    if (typeof raw !== 'string') { console.log('  dump FAILED module ' + mi + ': ' + JSON.stringify(raw).slice(0, 200)); return }
    fs.writeFileSync(path.join(HERE, 'shapes_m' + mi + '.json'), raw)
    const cnt = Object.keys(JSON.parse(raw)).length
    console.log('  dumped module ' + mi + ': ' + cnt + ' interfaces, ' + (raw.length / 1024).toFixed(0) + ' KB')
    const sum = await ev('JSON.stringify(window.__localApi.summarize(), null, 1)', 30000)
    if (typeof sum === 'string') fs.writeFileSync(path.join(HERE, 'shapes_sum_m' + mi + '.json'), sum)
  }
  const report = (tag) => {
    const uniq = [...new Set(errors)]
    console.log('--- 异常(' + uniq.length + ' 去重) ' + tag + ' ---'); uniq.slice(0, 40).forEach((e) => console.log('  ' + e))
    fs.appendFileSync(path.join(HERE, 'shapes_errors.log'), '## ' + tag + '\n' + uniq.join('\n') + '\n')
    errors.length = 0
  }
  for (let mi = 1; mi < n; mi++) {
    if (only.length && only.indexOf(mi) === -1) continue
    // 每个模块用全新会话：清空站点存储后重新登录，避免上一模块页面写入的缓存污染页签与菜单
    await send('Storage.clearDataForOrigin', { origin: BASE.replace(/\/(#.*)?$/, ''), storageTypes: 'all' })
    const lg = await login()
    console.log('  login →', JSON.stringify(lg), 'session=', JSON.stringify(await ev('sessionStorage.getItem("ove_session")')))
    await send('Page.navigate', { url: BASE + '#/summarySituation' }); await sleep(6000)
    console.log('  home →', JSON.stringify(await ev('location.hash')), 'items=', JSON.stringify(await ev('document.querySelectorAll(".slider-warp .menu-item").length')))
    await ev(`(function () { window.__localApi.resetShapes(); window.__localApi.record(true); return 1; })()`)
    errors.length = 0
    const mod = await ev(`(function () { var items = document.querySelectorAll('.slider-warp .menu-item'); var name = items[${mi}].innerText.replace(/\\s+/g, ' ').slice(0, 12); items[${mi}].click(); return name; })()`)
    await sleep(8000)
    const tags = await ev(`(function () { return Array.prototype.map.call(document.querySelectorAll('.tags-li'), function (e) { return { t: e.innerText.trim(), h: e.querySelector('a') ? e.querySelector('a').getAttribute('href') : '' }; }); })()`)
    console.log('## 模块 ' + mi + ' ' + mod + ' 页签 ' + (tags ? tags.length : 0) + (tags && tags[0] ? ' 首页签 ' + tags[0].t + ' ' + tags[0].h : ''))
    if (!tags || !tags.length || (tags[0].h || '').indexOf('energyAnalysis') > -1 && mi !== 1) { console.log('  !! 页签异常，模块可能未正确切换'); }
    if (!tags) { await dump(mi); report('module ' + mi); continue }
    for (let ti = tagFrom; ti < tags.length; ti++) {
      // 全屏路由（三维场景页等）没有页签栏：退回 hash 直接跳转
      await ev(`(function () { var l = document.querySelectorAll('.tags-li')[${ti}] ? document.querySelectorAll('.tags-li')[${ti}].querySelector('a') : null; if (l) { l.click(); } else { location.hash = '${tags[ti].h}'; } return 1; })()`)
      await sleep(PER_PAGE)
      const s = await ev(`(function () { var fb = document.querySelector('.frame-box'); return { hash: location.hash, els: fb ? fb.querySelectorAll('*').length : -1 }; })()`)
      console.log('  - ' + (tags[ti].t || '').padEnd(12), JSON.stringify(s))
    }
    await dump(mi)
    report('module ' + mi)
  }

  ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 500)
}
main().catch((e) => { console.log('ERR ' + e); process.exit(1) })
