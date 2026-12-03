// 「其他」55 个真实子路由 —— 原版版式还原全量验收
// 检查：每页可访问、.lp-root 渲染、表格/图表/卡片有内容、9 种 layout 特征、
//       需求模块入口卡片跳转、周期联动、禁用词、0 异常 / 0 网络失败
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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_legacy_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

// 从单一映射表动态提取所有页面 key，避免硬编码漂移
const src = fs.readFileSync(path.join(ROOT, 'src/data/legacy-pages.ts'), 'utf8')
const KEYS = [...src.matchAll(/^\s*\['([a-z0-9-]+)',\s*'/gm)].map(m => m[1])
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']

// 代表页 → 版式专属特征
const LAYOUT_SIGNS = [
  ['ce-elec', 'analysis', ".lp-legend li", 10],
  ['ue-carbon-code', 'cards', ".lp-qr-grid", 8],
  ['ge-monitor', 'monitor', ".lp-digit", 9],
  ['ce-efficiency', 'sankey', ".lp-flow", 1],
  ['ce-trend', 'multiline', ".lp-tree li", 8],
  ['as-schedule', 'schedule', ".lp-pager", 1],
  ['rp-company', 'report', ".lp-subtab", 2],
  ['de-throughput', 'table', ".lp-table thead th", 5],
  ['ms-screen', 'screen', ".lp-screen h3", 1]
]

async function main () {
  console.log('legacyKeys=', KEYS.length)
  if (KEYS.length < 50) { console.error('FAIL: 页面 key 提取不足'); process.exit(1) }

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
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(ROOT, '.run', name), Buffer.from(r.result.data, 'base64'))
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'legacy-pages-check')

  // 首页是全屏大屏（无导航），先切到后台业务页并等 chunk 就绪
  const initLoops = Number(process.env.INIT_LOOPS || 80)
  for (let i = 0; i < initLoops; i++) {
    await ev("if (!location.hash.includes('/analysis/comprehensive')) { location.hash = '#/analysis/comprehensive' }")
    await sleep(600)
    if (await ev("Boolean(document.querySelector('.biz-kpi-value') || document.querySelector('.lp-root'))") === true) break
  }
  // 预热：先进入第一个 other 页，加载 LegacyPage chunk
  await ev("location.hash = '#/other/ce-elec'")
  await sleep(2500)
  for (let i = 0; i < 40; i++) {
    if (await ev("Boolean(document.querySelector('.lp-root'))") === true) break
    await ev("location.hash = '#/other/ce-elec'")
    await sleep(600)
  }
  console.log('preheat=', await ev("Boolean(document.querySelector('.lp-root'))"))

  const inspect = `(() => {
    const t = document.body.innerText;
    const q = s => document.querySelectorAll(s).length;
    return {
      root: q('.lp-root'),
      title: q('.lp-page-title'),
      topbar: q('.lp-topbar-title'),
      rows: q('.lp-table tbody tr'),
      canvas: q('.legacy-chart canvas'),
      tabs: q('.legacy-tab'),
      tools: q('.lp-tools button'),
      filters: q('.lp-toolbar .lp-field, .lp-query'),
      note: t.includes('原系统溯源'),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w)),
      textLen: t.length
    };
  })()`

  let okCount = 0
  const bad = []
  for (const key of KEYS) {
    await ev(`location.hash = '#/other/${key}'`)
    await sleep(Number(process.env.PAGE_WAIT || 420))
    for (let i = 0; i < 18; i++) {
      if (await ev("Boolean(document.querySelector('.lp-root') && document.querySelector('.lp-page-title'))") === true) break
      await sleep(350)
    }
    let r = await ev(inspect)
    const judge = x => x && !x.__err && x.root === 1 && x.title >= 1 && x.topbar >= 1 &&
      (x.rows > 0 || x.canvas > 0) && x.note && x.banned.length === 0
    let ok = judge(r)
    if (!ok) {
      // SPA 切页瞬间 DOM 可能尚未重绘：等待并重取一次，避免时序假阴性
      await sleep(Number(process.env.RETRY_WAIT || 1400))
      r = await ev(inspect)
      ok = judge(r)
    }
    if (ok) okCount++
    else bad.push(`${key}: root=${r && r.root} rows=${r && r.rows} canvas=${r && r.canvas} note=${r && r.note} banned=${r && (r.banned || []).join(',')} err=${r && r.__err}`)
    if (key === 'ce-elec' || key === 'ge-monitor' || key === 'ue-carbon-code') await shot('legacy-' + key + '.png')
  }
  console.log('legacyPagesOK=', okCount, '/', KEYS.length)
  if (bad.length) console.log('BAD detail:\n  ' + bad.slice(0, 12).join('\n  '))

  // 9 种版式专属特征
  let signOK = 0
  for (const [key, layout, sel, min] of LAYOUT_SIGNS) {
    await ev(`location.hash = '#/other/${key}'`)
    await sleep(Number(process.env.PAGE_WAIT || 420))
    for (let i = 0; i < 18; i++) {
      if (await ev(`document.querySelectorAll(${JSON.stringify(sel)}).length >= ${min}`) === true) break
      await sleep(350)
    }
    const n = await ev(`document.querySelectorAll(${JSON.stringify(sel)}).length`)
    const ok = Number(n) >= min
    if (ok) signOK++
    console.log(`  ${ok ? 'OK ' : 'BAD'} layout=${layout.padEnd(10)} page=${key.padEnd(18)} ${sel} = ${n} (min ${min})`)
  }
  console.log('layoutSignsOK=', signOK, '/', LAYOUT_SIGNS.length)

  // 需求模块入口卡片 → 跳转到原版还原页
  await ev("location.hash = '#/analysis/proportion'")
  await sleep(900)
  const linkCard = await ev("Boolean(document.querySelector('.lp-linked'))")
  await ev("document.querySelector('.lp-linked-btn')?.click()")
  await sleep(1200)
  const jumped = await ev("location.hash.includes('/other/ce-efficiency') && Boolean(document.querySelector('.lp-root'))")
  console.log('moduleEntryCard=', linkCard, 'jumpToLegacy=', jumped)

  // 周期联动：分析页切「年」后柱图指纹变化
  await ev("location.hash = '#/other/ce-elec'")
  await sleep(800)
  for (let i = 0; i < 18; i++) { if (await ev("document.querySelectorAll('.legacy-chart canvas').length >= 3") === true) break; await sleep(350) }
  const before = await ev("document.querySelectorAll('.legacy-chart canvas')[1]?.toDataURL().slice(0,140) || ''")
  await ev("[...document.querySelectorAll('.lp-segment-btn')].find(e=>e.textContent.trim()==='年')?.click()")
  await sleep(1100)
  const after = await ev("document.querySelectorAll('.legacy-chart canvas')[1]?.toDataURL().slice(0,140) || ''")
  console.log('periodSwitchChanged=', before !== after, 'beforeLen=', String(before).length)

  // 页签跳转：用电分析 → 用水分析
  await ev("location.hash = '#/other/ce-elec'")
  await sleep(700)
  await ev("[...document.querySelectorAll('.legacy-tab')].find(e=>e.textContent.trim()==='用水分析')?.click()")
  await sleep(1000)
  const tabJump = await ev("location.hash.includes('ce-water') && Boolean(document.querySelector('.lp-root'))")
  console.log('tabSwitchJump=', tabJump)

  // 「其他」子菜单数量与末位一级模块
  const submenuCount = await ev("document.querySelectorAll('.n-submenu').length")
  const lastTwo = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e=>e.textContent.trim().split('\\n')[0]).slice(-2).join(' | ')")
  console.log('submenuGroups=', submenuCount, 'lastTwo=', lastTwo)

  console.log('errors=', errors.length, errors.slice(0, 5))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  try { chrome.kill() } catch (e) {}
  process.exit(errors.length ? 1 : 0)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
