// 能耗监测改造验收：一级顺序、3 个二级页、能流图四级组织+红色路径、能耗报警（报警值/阈值/报警类型）、能效考核统计
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C://Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_meter_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []

const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引']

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
    if (d.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + ((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 160))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 160))
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64')) }
  const go = async (hash, selector, wait = 900) => {
    await ev(`location.hash = '#/${hash}'`)
    for (let i = 0; i < 40; i++) { await sleep(wait / 3); if (await ev(`Boolean(document.querySelector('${selector}'))`) === true) break }
    await sleep(500)
  }
  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'meter')
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 60; i++) { await sleep(300); if (await ev("document.querySelectorAll('.n-submenu').length >= 8 && Boolean(document.querySelector('.biz-kpi-value'))") === true) break }

  // 1) 一级顺序：能耗监测紧跟能耗分析之后
  const submenuTitles = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e => e.textContent.trim().split('\\n')[0])")
  const titles = (submenuTitles || []).map(x => x.split('公司用能')[0].trim()).slice(0, 8)
  const ia = titles.findIndex(x => x.includes('能耗分析'))
  const im = titles.findIndex(x => x.includes('能耗监测'))
  const meterAfterAnalysis = ia > -1 && im === ia + 1

  // 2) 展开「能耗监测」读取二级项（先读，不够再 toggle）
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
  let meterChildren = await readGroup('能耗监测')
  if (meterChildren.length < 4) { await toggleGroup('能耗监测'); await sleep(700); meterChildren = await readGroup('能耗监测') }
  const childrenText = meterChildren.join(' | ')
  const newNamesOK = ['能耗数据', '能耗报警', '能效考核'].every(n => childrenText.includes(n))
  const oldNamesGone = !childrenText.includes('水电表数据') && !childrenText.includes('电水表异常报警和统计')

  // 3) 能耗数据：四级组织能流图 + 红色路径
  await go('meter/data', '.ef-flow')
  await shot('meter-energy-flow.png')
  const flow = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('能耗数据'),
      cols: Array.from(document.querySelectorAll('.ef-col-title')).map(e => e.textContent.trim()),
      nodes: document.querySelectorAll('.ef-node').length,
      links: document.querySelectorAll('.ef-link').length,
      overLinks: document.querySelectorAll('.ef-link.is-over').length,
      overNodes: document.querySelectorAll('.ef-node-rect.is-over').length,
      overRows: document.querySelectorAll('.ef-table tbody tr').length,
      kpis: document.querySelectorAll('.ef-kpi-value').length,
      legend: document.querySelectorAll('.ef-legend .ef-dot').length,
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const flowOK = flow.title && flow.cols.join('/') === '集团/分公司/单位/班组' && flow.nodes >= 20 &&
    flow.links >= 20 && flow.overLinks >= 2 && flow.overNodes >= 2 && flow.overRows >= 2 &&
    flow.kpis === 4 && flow.legend === 2 && flow.explain.length === 0 && flow.banned.length === 0

  // 3b) 介质 Tab 切换后数值变化（确定性生成生效）
  const beforeVal = await ev("document.querySelector('.ef-kpi-value')?.textContent")
  await ev("(() => { const b=[...document.querySelectorAll('.ef-tab')].find(e=>e.textContent.includes('电')); if(b) b.click(); return true; })()")
  await sleep(600)
  const afterVal = await ev("document.querySelector('.ef-kpi-value')?.textContent")
  const mediumChanged = beforeVal !== afterVal

  // 4) 能耗报警：报警值 / 阈值 / 报警类型（能源单耗、能耗总耗）+ 筛选联动 + 底部统计栏
  await go('meter/alarm_manage', '.ea-page')
  await shot('meter-alarm-manage.png')
  const alarm = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('能耗报警'),
      root: Boolean(document.querySelector('.ea-page')),
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      typeTags: Array.from(document.querySelectorAll('.ea-type')).map(e => e.textContent.trim()),
      tabs: document.querySelectorAll('.sy-tab').length,
      kpis: document.querySelectorAll('.sy-kpi-value').length,
      statbar: document.querySelectorAll('.sy-statbar').length,
      valueCells: document.querySelectorAll('.ea-value').length,
      thresholdCells: document.querySelectorAll('.ea-threshold').length,
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const alarmOK = alarm.title && alarm.root &&
    ['报警值', '阈值', '报警类型'].every(h => alarm.heads.includes(h)) &&
    alarm.rows > 0 && alarm.tabs === 3 && alarm.kpis === 4 && alarm.statbar === 1 &&
    alarm.valueCells > 0 && alarm.thresholdCells > 0 &&
    alarm.typeTags.includes('能源单耗') && alarm.typeTags.includes('能耗总耗') &&
    !alarm.badNumber && alarm.explain.length === 0 && alarm.banned.length === 0

  // 4b) 报警类型 Tab 切换后记录数收敛；点击行出现详情对比
  const alarmRowsBefore = alarm.rows
  await ev("(() => { const b=[...document.querySelectorAll('.sy-tab')].find(e=>e.textContent.trim()==='能源单耗'); if(b) b.click(); return true; })()")
  await sleep(500)
  const alarmRowsAfter = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const alarmTypeFilterWorks = alarmRowsAfter > 0 && alarmRowsAfter < alarmRowsBefore
  await ev("document.querySelector('.sy-table tbody tr')?.click()")
  await sleep(300)
  const alarmDetail = await ev("Boolean(document.querySelector('.ea-detail')) && Boolean(document.querySelector('.ea-compare-bar'))")
  await ev("(() => { const b=[...document.querySelectorAll('.sy-tab')].find(e=>e.textContent.trim()==='全部'); if(b) b.click(); return true; })()")
  await sleep(300)

  // 5) 能效考核：四级组织树 + 目标完成值 + 超标统计
  await go('meter/assessment', '.as-page')
  await shot('meter-assessment.png')
  const assess = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('能效考核'),
      treeHead: t.includes('集团 / 分公司 / 单位 / 班组'),
      treeItems: document.querySelectorAll('.as-tree-item').length,
      heads: Array.from(document.querySelectorAll('.as-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.as-table tbody tr').length,
      overRows: document.querySelectorAll('.as-table tbody tr.is-over').length,
      statuses: document.querySelectorAll('.as-status.is-over').length,
      summary: document.querySelectorAll('.as-summary-card').length,
      kpis: document.querySelectorAll('.as-kpi-value').length,
      levelTabs: document.querySelectorAll('.as-tab').length,
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const assessOK = assess.title && assess.treeHead && assess.treeItems >= 5 &&
    assess.heads.includes('目标值 (tce)') && assess.heads.includes('完成值 (tce)') && assess.heads.includes('考核结果') &&
    assess.rows >= 5 && assess.overRows >= 1 && assess.statuses >= 1 && assess.summary === 4 &&
    assess.kpis === 4 && assess.levelTabs === 5 && assess.explain.length === 0 && assess.banned.length === 0

  // 5b) 组织树展开后节点增多（可展开层级生效）
  const beforeTree = assess.treeItems
  await ev("(() => { const a=[...document.querySelectorAll('.as-arrow:not(.is-leaf)')].find(e=>e.textContent.includes('▸')); if(a) a.click(); return true; })()")
  await sleep(400)
  const afterTree = await ev('document.querySelectorAll(".as-tree-item").length')
  const treeExpand = afterTree > beforeTree

  const r = {
    meterAfterAnalysis, ia, im,
    meterChildren, newNamesOK, oldNamesGone,
    flow, flowOK, mediumChanged, beforeVal, afterVal,
    alarm, alarmOK, alarmRowsBefore, alarmRowsAfter, alarmTypeFilterWorks, alarmDetail,
    assess, assessOK, treeExpand,
    errors
  }
  console.log(JSON.stringify(r, null, 1))
  const ok = meterAfterAnalysis && newNamesOK && oldNamesGone && flowOK && mediumChanged &&
    alarmOK && alarmTypeFilterWorks && alarmDetail && assessOK && treeExpand && errors.length === 0
  console.log('METER_OK=' + ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
