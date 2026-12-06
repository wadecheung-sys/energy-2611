// 能耗分析导航删减验收：删除「能耗预警」「能效考核」两个二级页，其余结构不变
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C://Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_amenu_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, 150000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + ((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 160))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 160))
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64')) }
  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'analysis-menu')
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 60; i++) { await sleep(300); if (await ev("document.querySelectorAll('.n-submenu').length >= 8 && Boolean(document.querySelector('.biz-kpi-value'))") === true) break }

  // 一级导航仍为 10 项、9 个可展开分组
  const submenuTitles = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e => e.textContent.trim().split('\\n')[0])")
  const firstLevelNames = ['首页驾驶舱', '数据监测', '数据台账', '能耗分析', '能耗监测', '双碳管理', '能耗报表', '节能分析', '系统管理']
  const bodyText = await ev('document.body.innerText')
  const levelOK = firstLevelNames.every(n => bodyText.includes(n))

  // 读取某个分组已挂载的二级项（Naive UI 懒渲染：当前路由所在分组默认已展开，点击反而会收起）
  const readGroup = async group => ev(`(() => {
    const subs = Array.from(document.querySelectorAll('.n-submenu'));
    const s = subs.find(e => (e.textContent || '').includes('${group}'));
    return s ? Array.from(s.querySelectorAll('.n-menu-item-content')).map(e => (e.textContent || '').trim()) : [];
  })()`)
  const toggleGroup = async group => ev(`(() => {
    const heads = Array.from(document.querySelectorAll('.n-menu-item-content'));
    const h = heads.find(e => (e.textContent || '').trim().includes('${group}'));
    if (h) h.click();
    return Boolean(h);
  })()`)

  // 先直接读「能耗分析」；若子项未挂载再展开后重读
  let analysisChildren = await readGroup('能耗分析')
  if (analysisChildren.length < 5) { await toggleGroup('能耗分析'); await sleep(700); analysisChildren = await readGroup('能耗分析') }
  const removed = ['能耗预警', '能效考核'].every(n => !analysisChildren.some(x => x.includes(n)))
  const keptInMenu = ['能源占比', '能流分析', '空载待机能耗统计', '综合能耗分析'].every(n => analysisChildren.some(x => x.includes(n)))

  // 保留的 4 个二级页：逐个访问路由，确认业务内容仍正常渲染
  const keptRoutes = [
    ['analysis/proportion', '能源占比'],
    ['analysis/report', '能流分析'],
    ['analysis/idle', '空载待机能耗统计'],
    ['analysis/comprehensive', '综合能耗分析']
  ]
  const keptPageOK = []
  for (const [hash, title] of keptRoutes) {
    await ev(`location.hash = '#/${hash}'`)
    for (let i = 0; i < 30; i++) { await sleep(300); if (await ev("Boolean(document.querySelector('.biz-kpi-value, .lp-legend li, .n-data-table-tr, .fa-flow'))") === true) break }
    const txt = await ev('document.body.innerText')
    keptPageOK.push({ hash, ok: txt.includes(title) })
  }

  // 「其他」收纳桶已整体清空：一级分组不再存在，55 个原版还原页与 6 个旧采集页均从菜单消失
  const otherModuleGone = !(submenuTitles || []).some(x => x.includes('其他'))
  const otherChildren = await readGroup('其他')
  const otherText = otherChildren.join(' | ')
  const legacyGone = ['能耗预警', '能效考核', '用能考核', '用电分析'].every(n => !otherText.includes(n))

  // 旧路由不再可达：跳转后不应渲染出对应业务页
  await ev("location.hash = '#/analysis/warning'")
  await sleep(900)
  const warningRouteHash = await ev('location.hash')
  const warningRouteText = await ev('document.body.innerText')
  await ev("location.hash = '#/analysis/efficiency'")
  await sleep(900)
  const efficiencyRouteText = await ev('document.body.innerText')
  const oldRoutesGone = !warningRouteText.includes('能耗预警') && !efficiencyRouteText.includes('能效考核')

  // 回到正常业务页截图
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 40; i++) { await sleep(300); if (await ev("Boolean(document.querySelector('.biz-kpi-value'))") === true) break }
  await shot('analysis-menu.png')

  const r = {
    submenuGroups: (submenuTitles || []).length,
    levelOK,
    analysisChildren,
    removed,
    keptInMenu,
    keptPageOK,
    otherModuleGone,
    legacyGone,
    otherCount: otherChildren.length,
    warningRouteHash,
    oldRoutesGone,
    errors
  }
  console.log(JSON.stringify(r, null, 1))
  const kept = keptInMenu && keptPageOK.every(x => x.ok)
  const ok = levelOK && r.submenuGroups === 8 && removed && kept && otherModuleGone && legacyGone && oldRoutesGone && errors.length === 0
  console.log('ANALYSIS_MENU_OK=' + ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
