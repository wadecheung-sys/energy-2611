// v5 业务内容验收：导航顺序、内容页渲染（KPI/ECharts/表格）、周期联动、禁用词、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_content_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

const PAGES = [
  ['analysis/comprehensive', '综合能耗分析', 'biz'],
  ['analysis/idle', '空载待机能耗统计', 'biz'],
  ['dual-carbon/ledger', '碳排放台账', 'biz'],
  ['dual-carbon/emission', '碳排放', 'biz'],
  ['reports/company', '公司报表', 'biz'],
  ['reports/loss', '线损率报表', 'biz'],
  ['analysis/report', '能耗报表', 'biz'],
  ['reports/device', '重点能耗设备报表', 'biz'],
  ['dual-carbon/decompose', '碳分解核算', 'biz']
]
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
// 解释 / 溯源 / 口径文字：用户要求页面内全部清除，断言「一个都不许出现」
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引']

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, Number(process.env.TIMEOUT_MS || 180000)).unref()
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
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(ROOT, '.run', name), Buffer.from(r.result.data, 'base64'))
  }
  const PAGE_WAIT = Number(process.env.PAGE_WAIT || 900)
  const READY_LOOPS = Number(process.env.READY_LOOPS || 60)
  const go = async (hash, wait = PAGE_WAIT, expectContent = true) => {
    await ev(`location.hash = '#${hash}'`)
    await sleep(wait)
    if (!expectContent) return
    // Pages 懒加载 chunk 较慢：等页面主体真正渲染后再断言
    for (let i = 0; i < 40; i++) {
      if (await ev("Boolean(document.querySelector('.biz-kpi-value') || document.querySelector('.legacy-tab'))") === true) break
      await sleep(700)
    }
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'content-check')
  // 首页是全屏大屏（无导航），先切到后台业务页；
  // Pages 慢加载时守卫可能把 hash 回弹到 /home，需重设并等待业务内容真正渲染。
  const initLoops = Math.min(READY_LOOPS, 90)
  for (let i = 0; i < initLoops; i++) {
    await ev("if (!location.hash.includes('/analysis/comprehensive')) { location.hash = '#/analysis/comprehensive' }")
    await sleep(700)
    if (await ev("Boolean(document.querySelector('.biz-kpi-value') || document.querySelector('.legacy-tab'))") === true) break
  }
  await sleep(900)

  const dark = await ev("document.documentElement.className")
  const menu = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e=>e.textContent.trim().split('\\n')[0])")
  const lastTwo = menu.slice(-2).map(x => x.slice(0, 12))
  console.log('htmlClass=', dark, 'submenus=', menu.length, 'lastTwo=', lastTwo.join(' | '))

  // Pages 冷启动预热：先加载首屏业务页 chunk，避免前几页因懒加载超时
  await go('/analysis/comprehensive', 6000)
  await sleep(4000)

  const legacyExpr = title => `(() => {
    const t = document.body.innerText;
    return {
      title: t.includes(${JSON.stringify(title)}),
      tabs: document.querySelectorAll('.legacy-tab').length,
      canvas: document.querySelectorAll('.legacy-chart canvas').length,
      rows: document.querySelectorAll('.legacy-table tbody tr').length,
      legend: document.querySelectorAll('.legacy-legend li').length,
      tools: document.querySelectorAll('.legacy-tools button').length,
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`
  const bizExpr = title => `(() => {
    const t = document.body.innerText;
    return {
      title: t.includes(${JSON.stringify(title)}),
      kpis: document.querySelectorAll('.biz-kpi-value').length,
      canvas: document.querySelectorAll('.biz-chart canvas').length,
      rows: document.querySelectorAll('.n-data-table-tr').length,
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`
  const judge = (r, mode) => {
    if (!r || r.__err) return false
    if (mode === 'legacy') return !!(r.title && r.tabs === 4 && r.canvas >= 3 && r.rows >= 7 && r.legend >= 10 && r.tools >= 6 && r.explain.length === 0 && r.banned.length === 0)
    return !!(r.title && r.kpis > 0 && r.canvas > 0 && r.rows > 1 && r.explain.length === 0 && r.banned.length === 0)
  }

  let okCount = 0
  for (const [hash, title, mode] of PAGES) {
    const expr = mode === 'legacy' ? legacyExpr(title) : bizExpr(title)
    await go('/' + hash)
    let r = await ev(expr)
    let ok = judge(r, mode)
    if (!ok) {
      // 偶发懒加载慢：重进一次页面再断言
      await sleep(3000)
      await go('/' + hash)
      r = await ev(expr)
      ok = judge(r, mode)
    }
    if (ok) okCount++
    const d = r || {}
    if (mode === 'legacy') {
      console.log(`  ${ok ? 'OK ' : 'BAD'} ${hash.padEnd(28)} tabs=${d.tabs} canvas=${d.canvas} rows=${d.rows} legend=${d.legend} tools=${d.tools} title=${d.title} explain=${(d.explain || []).join(',') || '-'} banned=${(d.banned || []).join(',') || '-'}`)
    } else {
      console.log(`  ${ok ? 'OK ' : 'BAD'} ${hash.padEnd(28)} kpis=${d.kpis} canvas=${d.canvas} rows=${d.rows} title=${d.title} explain=${(d.explain || []).join(',') || '-'} banned=${(d.banned || []).join(',') || '-'}`)
    }
    if (hash === 'analysis/comprehensive') await shot('content-energy.png')
    if (hash === 'reports/device') await shot('content-system.png')
  }
  console.log('contentPagesOK=', okCount, '/', PAGES.length)

  // 周期联动：日/月/年切换后图表指纹或 KPI 数值变化
  await go('/analysis/comprehensive')
  const before = await ev("document.querySelector('.biz-kpi-value')?.textContent + '|' + (document.querySelector('.biz-chart canvas')?.toDataURL().slice(0,120) || '')")
  await ev("[...document.querySelectorAll('.n-radio-button')].find(e=>e.textContent.trim()==='月')?.click()")
  await sleep(Math.max(1100, PAGE_WAIT))
  const after = await ev("document.querySelector('.biz-kpi-value')?.textContent + '|' + (document.querySelector('.biz-chart canvas')?.toDataURL().slice(0,120) || '')")
  console.log('periodSwitchChanged=', before !== after)

  // 首页驾驶舱：单一级导航（在后台页检查菜单结构），点击进入全屏数据大屏
  const dashMenuSingle = await ev(
    "(() => { const hit = [...document.querySelectorAll('.n-menu-item')].find(e => e.textContent.includes('首页驾驶舱')); return !!hit && !hit.closest('.n-submenu'); })()"
  )
  await go('/dashboard', PAGE_WAIT, false)
  const dash = await ev("Boolean(document.querySelector('iframe[title*=\"数据大屏\"]'))")
  // 「其他」收纳桶已整体清空：回到后台业务页后，菜单中不得再出现该一级分组
  await go('/analysis/comprehensive')
  const submenuTitles = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e => e.textContent.trim().split('\\n')[0])")
  const otherRemoved = !(submenuTitles || []).some(x => x.includes('其他'))
  await go('/other/ce-elec', PAGE_WAIT, false)
  const otherRouteDead = await ev("!Boolean(document.querySelector('.lp-root'))")
  console.log('dashboardScreen=', dash, 'dashboardSingleMenu=', dashMenuSingle, 'otherModuleRemoved=', otherRemoved, 'otherRouteDead=', otherRouteDead)

  console.log('errors=', errors.length, errors.slice(0, 5))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  try { chrome.kill() } catch (e) {}
  process.exit(errors.length ? 1 : 0)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
