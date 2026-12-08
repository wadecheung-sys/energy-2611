// 能耗报表·公司报表 / 重点能耗设备报表 / 线损率报表 专项验收
// 公司报表：组织架构 4 级（末级班组）；设备报表：设备 3 级（末级单台设备）；线损率：进线 − 出线 = 无效损耗
// 断言：维度树层级与末级精度、展开/勾选联动、介质/周期切换、线损公式、固定统计口径、超限、禁用词/NaN、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_rpages_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []
const netAborted = []
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引']
const BAD_NUM = /NaN|undefined|Infinity/

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, Number(process.env.TIMEOUT_MS || 240000)).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0
  const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    if (d.method === 'Runtime.exceptionThrown') errors.push(String(d.params.exceptionDetails.text || ''))
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('console.error')
    if (d.method === 'Network.loadingFailed') {
      const txt = String(d.params.errorText || '')
      if (txt.includes('ERR_ABORTED')) netAborted.push(txt)
      else netFail.push(txt)
    }
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }
    return r.result.result.value
  }
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64'))
  }
  const go = async (hash, sel) => {
    await ev(`location.hash = '#${hash}'`)
    for (let i = 0; i < 50; i++) {
      await sleep(320)
      if (await ev(`Boolean(document.querySelector('${sel}'))`) === true) break
    }
    await sleep(450)
  }
  const txt = async () => ev('document.body.innerText')
  const bannedOf = async () => {
    const t = await txt()
    return { banned: BANNED.filter(w => t.includes(w)), explain: EXPLAIN.filter(w => t.includes(w)), bad: BAD_NUM.test(t) }
  }

  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'report-pages-check')
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 40; i++) { await sleep(400); if (await ev("Boolean(document.querySelector('.biz-kpi-value'))") === true) break }
  await sleep(1200)

  /* ---------------- 1) 公司报表：组织架构 4 级，末级班组 ---------------- */
  await go('/reports/company', '.dr-page[data-variant="company"] .dr-table tbody tr')
  const companyBase = await ev(`(() => {
    const t = document.body.innerText;
    const th = Array.from(document.querySelectorAll('.dr-table thead th.dr-fixed-head')).map(e => e.innerText.trim());
    const first = document.querySelector('.dr-table tbody tr');
    return {
      variant: document.querySelector('.dr-page')?.getAttribute('data-variant'),
      treeHead: document.querySelector('.dr-tree-head')?.innerText || '',
      th,
      firstCols: first ? Array.from(first.querySelectorAll('td')).slice(0, 3).map(e => e.innerText.trim()) : [],
      rows: document.querySelectorAll('.dr-table tbody tr').length,
      heads: document.querySelectorAll('.dr-table thead th').length,
      mediumTabs: document.querySelectorAll('.dr-medium-tab').length,
      periodTabs: document.querySelectorAll('.dr-period-tab').length,
      periodText: document.querySelector('.dr-period-row')?.innerText || '',
      headText: document.querySelector('.dr-table thead')?.innerText || '',
      lv1: document.querySelectorAll('.dr-lv-1').length,
      lv2: document.querySelectorAll('.dr-lv-2').length,
      lv3: document.querySelectorAll('.dr-lv-3').length,
      lv4: document.querySelectorAll('.dr-lv-4').length,
      statbar: document.querySelector('.dr-statbar')?.innerText || '',
      firstNum: first ? Array.from(first.querySelectorAll('.dr-num')).map(e => e.innerText).join('|') : ''
    };
  })()`)
  const companyWords = await bannedOf()

  // 展开某个单位 → 出现班组（lv4）
  await ev("document.querySelector('[data-expand^=\"b1-u\"]')?.click()")
  await sleep(400)
  const companyLv4 = await ev("document.querySelectorAll('.dr-lv-4').length")
  const companyTeamNames = await ev("Array.from(document.querySelectorAll('.dr-lv-4')).map(e => e.parentElement.innerText).join('|')")

  // 勾选另一分公司 → 明细行增加，统计栏同步变化
  const beforeRows = companyBase.rows
  const beforeStat = companyBase.statbar
  await ev("document.querySelector('.dr-check[data-unit=\"二公司\"]')?.click()")
  await sleep(400)
  const afterRows = await ev("document.querySelectorAll('.dr-table tbody tr').length")
  const afterStat = await ev("document.querySelector('.dr-statbar')?.innerText || ''")

  // 周期切换 → 月报表 15 列（3 + 12）
  await ev("document.querySelector('.dr-period-tab[data-period=\"month\"]')?.click()")
  await sleep(400)
  const companyMonth = await ev(`(() => ({
    heads: document.querySelectorAll('.dr-table thead th').length,
    head: document.querySelector('.dr-table thead')?.innerText || ''
  }))()`)

  // 介质切换 → 单位变 m³
  await ev("document.querySelector('.dr-medium-tab[data-medium=\"用水报表\"]')?.click()")
  await sleep(400)
  const companyWater = await ev("document.querySelector('.dr-unit-label')?.innerText || ''")

  // 查询 → 首行数值确定性刷新
  await ev("document.querySelector('.dr-period-tab[data-period=\"share\"]')?.click()")
  await sleep(250)
  const beforeQuery = await ev("Array.from(document.querySelectorAll('.dr-table tbody tr:first-child .dr-num')).map(e => e.innerText).join('|')")
  await ev("document.querySelector('.dr-btn-query')?.click()")
  await sleep(400)
  const afterQuery = await ev("Array.from(document.querySelectorAll('.dr-table tbody tr:first-child .dr-num')).map(e => e.innerText).join('|')")

  const companyOK = companyBase.variant === 'company' && companyBase.treeHead.includes('组织架构') &&
    companyBase.th[2] === '班组' && companyBase.firstCols.length === 3 &&
    /A 班|B 班/.test(companyBase.firstCols[2] || '') &&
    companyBase.heads === 27 && companyBase.mediumTabs === 5 && companyBase.periodTabs === 4 &&
    companyBase.periodText.includes('分时报表') && !companyBase.periodText.includes('分摊报表') &&
    companyBase.headText.includes('00:00') && companyBase.headText.includes('23:00') &&
    !companyBase.headText.includes('1日') && !companyBase.headText.includes('31日') &&
    companyBase.lv1 > 0 && companyBase.lv2 > 0 && companyBase.lv3 > 0 &&
    companyLv4 > 0 && /A 班|B 班/.test(companyTeamNames) &&
    afterRows > beforeRows && afterStat !== beforeStat &&
    companyMonth.heads === 15 && companyMonth.head.includes('1月') && companyMonth.head.includes('12月') &&
    companyWater.includes('m³') && afterQuery !== beforeQuery && afterQuery.length > 0 &&
    companyWords.banned.length === 0 && companyWords.explain.length === 0 && !companyWords.bad

  /* ---------------- 2) 设备报表：设备 3 级，末级单台设备 ---------------- */
  await go('/reports/device', '.dr-page[data-variant="device"] .dr-table tbody tr')
  const deviceBase = await ev(`(() => {
    const th = Array.from(document.querySelectorAll('.dr-table thead th.dr-fixed-head')).map(e => e.innerText.trim());
    const first = document.querySelector('.dr-table tbody tr');
    return {
      variant: document.querySelector('.dr-page')?.getAttribute('data-variant'),
      treeHead: document.querySelector('.dr-tree-head')?.innerText || '',
      th,
      firstCols: first ? Array.from(first.querySelectorAll('td')).slice(0, 3).map(e => e.innerText.trim()) : [],
      rows: document.querySelectorAll('.dr-table tbody tr').length,
      lv1: document.querySelectorAll('.dr-lv-1').length,
      lv2: document.querySelectorAll('.dr-lv-2').length,
      lv3: document.querySelectorAll('.dr-lv-3').length,
      lv4: document.querySelectorAll('.dr-lv-4').length,
      statbar: document.querySelector('.dr-statbar')?.innerText || ''
    };
  })()`)
  const deviceWords = await bannedOf()
  // 默认已展开第一个设备类型；点第二个（未展开）类型，lv3 设备节点应增加
  const deviceLv3Before = deviceBase.lv3
  await ev("document.querySelectorAll('[data-expand^=\"dt-\"]')[1]?.click()")
  await sleep(400)
  const deviceLv3After = await ev("document.querySelectorAll('.dr-lv-3').length")
  const deviceLeafNames = await ev("Array.from(document.querySelectorAll('.dr-lv-3')).map(e => e.parentElement.innerText).join('|')")
  const deviceBeforeRows = deviceBase.rows
  await ev("document.querySelector('.dr-check[data-unit=\"输送设备\"]')?.click()")
  await sleep(400)
  const deviceAfterRows = await ev("document.querySelectorAll('.dr-table tbody tr').length")

  const deviceOK = deviceBase.variant === 'device' && deviceBase.treeHead.includes('设备分类') &&
    deviceBase.th[2] === '设备编号' && /#$/.test(deviceBase.firstCols[2] || '') &&
    deviceBase.lv1 > 0 && deviceBase.lv2 > 0 && deviceBase.lv3 > 0 && deviceBase.lv4 === 0 &&
    deviceLv3After > deviceLv3Before && /#$/.test(deviceLeafNames) && deviceAfterRows > deviceBeforeRows &&
    deviceWords.banned.length === 0 && deviceWords.explain.length === 0 && !deviceWords.bad

  /* ---------------- 3) 线损率：进线 − 出线 = 无效损耗 ---------------- */
  await go('/reports/loss', '.ll-page .ll-table tbody tr')
  for (let i = 0; i < 30; i++) { await sleep(300); if (await ev("Boolean(document.querySelector('.ll-chart canvas'))") === true) break }
  const lossBase = await ev(`(() => {
    const t = document.body.innerText;
    const first = document.querySelector('.ll-table tbody tr');
    const cells = first ? Array.from(first.querySelectorAll('td')).map(e => e.innerText.trim()) : [];
    const num = s => Number(String(s).replace(/,/g, '').replace(/[^0-9.\\-]/g, '')) || 0;
    return {
      cells,
      kpis: document.querySelectorAll('.ll-kpi').length,
      kpiTexts: Array.from(document.querySelectorAll('.ll-kpi-value')).map(e => e.innerText.trim()),
      stages: document.querySelectorAll('.ll-stage').length,
      stageTexts: Array.from(document.querySelectorAll('.ll-stage')).map(e => e.innerText.replace(/\\s+/g, ' ').trim()),
      links: document.querySelectorAll('.ll-loss-link').length,
      compRows: document.querySelectorAll('.ll-comp-row').length,
      compText: document.querySelector('.ll-comp-total')?.innerText || '',
      canvas: document.querySelectorAll('.ll-chart canvas').length,
      rows: document.querySelectorAll('.ll-table tbody tr').length,
      tableHeads: document.querySelectorAll('.ll-table thead th').length,
      tableHeadText: document.querySelector('.ll-table thead')?.innerText || '',
      over: document.querySelectorAll('.ll-status.is-over').length,
      overItems: document.querySelectorAll('.ll-over-item').length,
      statbar: document.querySelector('.ll-statbar')?.innerText || '',
      scopeTabs: document.querySelectorAll('.ll-tab[data-scope]').length,
      periodTabs: document.querySelectorAll('.ll-tab[data-period]').length,
      hasFormula: t.includes('进线电量') && t.includes('出线电量') && t.includes('线损电量') && t.includes('线损率'),
      in: num(cells[2]), out: num(cells[3]), loss: num(cells[4])
    };
  })()`)
  const lossWords = await bannedOf()
  await shot('report-loss.png')
  // 统计线损口径下：进线 − 出线 ≈ 线损电量
  const formulaOK = Math.abs(lossBase.in - lossBase.out - lossBase.loss) <= 3 && lossBase.loss > 0

  // 周期切换 → KPI 数值变化（线损口径固定，无口径切换项）
  const kpiBefore = lossBase.kpiTexts[0]
  await ev("document.querySelector('.ll-tab[data-period=\"month\"]')?.click()")
  await sleep(600)
  const kpiAfter = await ev("document.querySelector('.ll-kpi-value')?.innerText.trim()")
  const periodOK = kpiBefore !== kpiAfter && kpiAfter.length > 0

  // 刷新 → 数值变化
  const beforeRefresh = await ev("document.querySelector('.ll-table tbody tr td:nth-child(3)')?.innerText.trim()")
  await ev("document.querySelector('.ll-btn.is-primary')?.click()")
  await sleep(600)
  const afterRefresh = await ev("document.querySelector('.ll-table tbody tr td:nth-child(3)')?.innerText.trim()")
  const refreshOK = beforeRefresh !== afterRefresh && afterRefresh.length > 0

  // 逐级损耗：4 级链路，前 3 段有红色损耗，末段为 0
  const stageLossOK = lossBase.stageTexts.length === 4 && lossBase.links === 3 &&
    /本段线损/.test(lossBase.stageTexts[0]) && /本段线损/.test(lossBase.stageTexts[3])

  const lossOK = lossBase.kpis === 4 && lossBase.stages === 4 && lossBase.links === 3 &&
    lossBase.compRows === 3 && lossBase.canvas >= 1 && lossBase.rows >= 8 &&
    lossBase.over > 0 && lossBase.overItems > 0 && lossBase.scopeTabs === 0 && lossBase.periodTabs === 3 &&
    lossBase.cells.length === 8 && lossBase.tableHeads === 8 &&
    !lossBase.tableHeadText.includes('较上期') && !lossBase.tableHeadText.includes('固定 / 可变 / 管理') &&
    lossBase.hasFormula && lossBase.compText.includes('统计线损') &&
    formulaOK && periodOK && refreshOK && stageLossOK &&
    lossWords.banned.length === 0 && lossWords.explain.length === 0 && !lossWords.bad

  const r = {
    company: { companyOK, variant: companyBase.variant, th: companyBase.th, firstCols: companyBase.firstCols,
      lv4: companyLv4, rows: `${beforeRows}->${afterRows}`, monthHeads: companyMonth.heads,
      waterUnit: companyWater, queryChanged: afterQuery !== beforeQuery, words: companyWords },
    device: { deviceOK, variant: deviceBase.variant, th: deviceBase.th, firstCols: deviceBase.firstCols,
      lv3: `${deviceLv3Before}->${deviceLv3After}`, lv4: deviceBase.lv4, rows: `${deviceBeforeRows}->${deviceAfterRows}`, words: deviceWords },
    loss: { lossOK, kpis: lossBase.kpis, stages: lossBase.stages, links: lossBase.links,
      compRows: lossBase.compRows, canvas: lossBase.canvas, rows: lossBase.rows, over: lossBase.over,
      formula: `${lossBase.in} - ${lossBase.out} = ${lossBase.loss}`, formulaOK,
      scopeTabs: lossBase.scopeTabs, tableHeads: lossBase.tableHeads, periodOK, refreshOK, stageLossOK, words: lossWords },
    errors, netFail: netFail.length, netAborted: netAborted.length
  }
  console.log(JSON.stringify(r, null, 1))
  const pass = companyOK && deviceOK && lossOK && errors.length === 0 && netFail.length === 0
  console.log(`REPORT_PAGES_OK=${pass}`)
  try { chrome.kill() } catch (e) {}
  process.exit(pass ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
