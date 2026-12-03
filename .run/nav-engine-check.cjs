// 真实工程（标准 Vite）导航验收：深色主题、菜单齐全、路由跳转、占位页、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9527/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_eng_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, 180000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + ((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 200))
    if (d.method === 'Network.loadingFailed') netFail.push(p.errorText || '')
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }
    return r.result.result.value
  }
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(ROOT, '.run', name), Buffer.from(r.result.data, 'base64'))
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'nav-engine-check')
  // 首页为全屏数据大屏（无导航），先切到后台业务页再检查菜单结构。
  // Pages 冷启动 / 懒加载较慢：轮询等待菜单与业务内容真正渲染，避免固定等待造成假阴性。
  const READY_LOOPS = Number(process.env.READY_LOOPS || 60)
  const go = async (hash, wait = Number(process.env.PAGE_WAIT || 900)) => {
    await ev(`if (location.hash !== '#${hash}') { location.hash = '#${hash}' }`)
    await sleep(wait)
  }
  for (let i = 0; i < READY_LOOPS; i++) {
    await ev("if (!location.hash.includes('/analysis/comprehensive')) { location.hash = '#/analysis/comprehensive' }")
    await sleep(600)
    const ready = await ev("document.querySelectorAll('.n-submenu').length >= 9 && Boolean(document.querySelector('.biz-kpi-value'))")
    if (ready === true) break
  }
  await sleep(Number(process.env.SETTLE_MS || 600))
  console.log('pageReady= logged-in -> backend (menu rendered)')

  const dark = await ev("document.documentElement.className")
  const body = await ev("document.body.innerText.slice(0, 1200)")
  const menuAll = await ev("document.body.innerText")
  const menuText = await ev("Array.from(document.querySelectorAll('.n-menu-item-content-header, .n-menu-item')).map(e=>e.textContent.trim()).filter(Boolean).join('|')")
  const groups = await ev("document.querySelectorAll('.n-submenu').length")
  const dashSingle = await ev(
    "(() => { const hit = [...document.querySelectorAll('.n-menu-item')].find(e => e.textContent.includes('首页驾驶舱')); return !!hit && !hit.closest('.n-submenu'); })()"
  )
  console.log('htmlClass=', dark)
  console.log('bodyHead=', String(body).replace(/\n/g, ' ').slice(0, 260))
  console.log('submenuGroups=', groups, 'menuText=', String(menuText).slice(0, 240))
  await shot('engine-home.png')

  // 首页驾驶舱：单一级导航，直接进入全屏数据大屏
  await go('/dashboard', 1200)
  for (let i = 0; i < 30; i++) {
    if (await ev("Boolean(document.querySelector('iframe[title*=\"数据大屏\"]'))") === true) break
    await sleep(400)
  }
  const screenFrame = await ev("Boolean(document.querySelector('iframe[title*=\"数据大屏\"]'))")
  console.log('screenFrame=', screenFrame, 'dashboardSingleMenu=', dashSingle, 'sixSubPagesRemoved=', !/绿电模块|能源预测/.test(menuAll))
  await shot('engine-page-green.png')

  // 「其他」真实子路由（原版版式还原页）
  await go('/other/ce-elec', 900)
  for (let i = 0; i < 30; i++) {
    if (await ev("Boolean(document.querySelector('.lp-root') && document.querySelector('.lp-page-title'))") === true) break
    await ev("if (!location.hash.includes('/other/ce-elec')) { location.hash = '#/other/ce-elec' }")
    await sleep(400)
  }
  const p2 = await ev("document.body.innerText")
  const lpRoot = await ev("Boolean(document.querySelector('.lp-root'))")
  const lpRows = await ev("document.querySelectorAll('.lp-table tbody tr').length")
  const lpTabs = await ev("document.querySelectorAll('.legacy-tab').length")
  console.log('page2_has=', /公司用能/.test(p2), 'legacyTitle=', /用电分析/.test(p2), 'lpRoot=', lpRoot, 'lpRows=', lpRows, 'lpTabs=', lpTabs)
  await shot('engine-page-other.png')

  // 章节描述「对接河港集团能源管理平台」不再是导航项，功能点并入「能源采集」
  await go('/collection/meters', 900)
  for (let i = 0; i < 30; i++) {
    if (await ev("Boolean(document.querySelector('.biz-kpi-value')) && document.body.innerText.includes('重点能耗设备实时电表数')") === true) break
    await sleep(400)
  }
  const p3 = await ev("document.body.innerText")
  console.log('groupLinkRemoved=', !/对接河港集团能源管理平台/.test(menuAll),
    'metersPage=', /重点能耗设备实时电表数/.test(p3),
    'collectionModule=', /能源采集/.test(p3),
    'chapterAsNote=', /章节描述/.test(p3))
  await shot('engine-page-meters.png')

  console.log('errors=', errors.length, errors.slice(0, 6))
  console.log('netFail=', netFail.length, netFail.slice(0, 4))
  try { chrome.kill() } catch (e) {}
  process.exit(errors.length ? 1 : 0)
}
main().catch(e => { console.error('FAIL', e); process.exit(1) })
