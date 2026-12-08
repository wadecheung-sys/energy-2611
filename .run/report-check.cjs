// 能耗报表·常规报表（原版「单位报表」）专项验收：
// 无 KPI / 无图表 / 分时报表 24 小时列 / 明细+合计 / 组织架构可展开 / 勾选联动 / 介质切换 / 无解释文字 / 0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_report_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []
const netAborted = []
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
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
  let id = 0
  const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    if (d.method === 'Runtime.exceptionThrown') errors.push(String(d.params.exceptionDetails.text || ''))
    if (d.method === 'Network.loadingFailed') {
      const txt = String(d.params.errorText || '')
      // 登录跳转 / hash 切换 / iframe 取消属于正常的请求中断，不计为失败
      if (txt.includes('ERR_ABORTED')) netAborted.push(txt)
      else netFail.push(txt)
    }
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64')) }

  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'report-check')

  await ev("location.hash = '#/reports/regular'")
  for (let i = 0; i < 50; i++) {
    await sleep(350)
    if (await ev("Boolean(document.querySelector('.unit-report .ur-table tbody tr'))") === true) break
  }
  await sleep(500)

  const base = await ev(`(() => {
    const t = document.body.innerText;
    const cells = Array.from(document.querySelectorAll('.rt-table tbody tr:first-child .rt-num')).map(x => x.innerText).join('|');
    return {
      root: document.querySelectorAll('.report-tpl').length,
      pageTitle: document.querySelector('.report-tpl')?.getAttribute('data-page-title') || '',
      kpis: document.querySelectorAll('.biz-kpi-value').length,
      canvas: document.querySelectorAll('canvas').length,
      mediumTabs: document.querySelectorAll('.rt-medium-tab').length,
      periodTabs: document.querySelectorAll('.rt-period-tab').length,
      periodText: document.querySelector('.rt-period-row')?.innerText || '',
      heads: document.querySelectorAll('.rt-table thead th').length,
      rows: document.querySelectorAll('.rt-table tbody tr').length,
      total: document.querySelector('.rt-total')?.innerText || '',
      nodes: document.querySelectorAll('.rt-node').length,
      arrows: document.querySelectorAll('.rt-arrow').length,
      checks: document.querySelectorAll('.rt-check').length,
      children: document.querySelectorAll('.rt-child').length,
      treeHead: document.querySelector('.rt-tree-head')?.innerText || '',
      unitLabel: document.querySelector('.rt-unit-label')?.innerText || '',
      headText: document.querySelector('.rt-table thead')?.innerText || '',
      firstRow: cells,
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w)),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w))
    };
  })()`)
  await shot('report-regular.png')

  // 分类能耗树可展开：点击第 2 个节点（默认折叠）的箭头，子节点数应增加
  const beforeExpand = base.children
  await ev("document.querySelectorAll('.rt-node')[1]?.querySelector('.rt-arrow')?.click()")
  await sleep(350)
  const afterExpand = await ev("document.querySelectorAll('.rt-child').length")
  const expandOK = afterExpand > beforeExpand

  // 复选框联动：勾选「二公司」后明细行按单位增加
  const beforeRows = base.rows
  await ev("document.querySelector('.rt-check[data-unit=\"二公司\"]')?.click()")
  await sleep(350)
  const afterRows = await ev("document.querySelectorAll('.rt-table tbody tr').length")
  const checkOK = afterRows > beforeRows

  // 查询：数值按统计期确定性刷新
  await ev("document.querySelector('.rt-btn-query')?.click()")
  await sleep(350)
  const queryRow = await ev("Array.from(document.querySelectorAll('.rt-table tbody tr:first-child .rt-num')).map(x => x.innerText).join('|')")
  const queryOK = queryRow !== base.firstRow && queryRow.length > 0

  // 介质切换：切到「用水报表」，单位与周期 Tab 数、树节点应随之变化
  await ev("document.querySelector('.rt-medium-tab[data-medium=\"用水报表\"]')?.click()")
  await sleep(350)
  const water = await ev(`(() => ({
    unit: document.querySelector('.rt-unit-label')?.innerText || '',
    periods: document.querySelectorAll('.rt-period-tab').length,
    nodes: document.querySelectorAll('.rt-node').length,
    head: document.querySelector('.rt-table thead')?.innerText || ''
  }))()`)
  const mediumOK = water.unit.includes('m³') && water.periods === 4 && water.nodes >= 5

  // 周期切换：回到用电报表后切「月报表(Month)」，表头应由逐日变为 1~12 月
  await ev("document.querySelector('.rt-medium-tab[data-medium=\"用电报表\"]')?.click()")
  await sleep(250)
  await ev("document.querySelector('.rt-period-tab[data-period=\"month\"]')?.click()")
  await sleep(350)
  const month = await ev(`(() => ({
    heads: document.querySelectorAll('.rt-table thead th').length,
    head: document.querySelector('.rt-table thead')?.innerText || ''
  }))()`)
  const periodOK = month.heads === 15 && month.head.includes('1月') && month.head.includes('12月')

  const pageOK = base.root === 1 && base.kpis === 0 && base.canvas === 0 &&
    base.mediumTabs === 5 && base.periodTabs === 5 && base.heads === 27 &&
    base.periodText.includes('分时报表') && !base.periodText.includes('分摊报表') &&
    base.rows >= 5 && base.total.includes('以上总计') &&
    base.nodes >= 10 && base.arrows >= 10 && base.checks >= 10 &&
    base.treeHead.includes('分类能耗') && base.unitLabel.includes('kWh') &&
    base.headText.includes('00:00') && base.headText.includes('23:00') &&
    !base.headText.includes('1日') && !base.headText.includes('31日') &&
    base.banned.length === 0 && base.explain.length === 0
  const pass = pageOK && expandOK && checkOK && queryOK && mediumOK && periodOK &&
    errors.length === 0 && netFail.length === 0

  console.log('root=', base.root, 'pageTitle=', base.pageTitle, 'kpis=', base.kpis, 'canvas=', base.canvas)
  console.log('mediumTabs=', base.mediumTabs, 'periodTabs=', base.periodTabs, 'heads=', base.heads, 'rows=', base.rows)
  console.log('total=', base.total.replace(/\s+/g, ' ').trim())
  console.log('nodes=', base.nodes, 'arrows=', base.arrows, 'checks=', base.checks, 'children=', base.children)
  console.log('treeHead=', base.treeHead, 'unitLabel=', base.unitLabel)
  console.log('expandOK=', expandOK, `(${beforeExpand}->${afterExpand})`, 'checkOK=', checkOK, `(${beforeRows}->${afterRows})`)
  console.log('queryOK=', queryOK, 'mediumOK=', mediumOK, JSON.stringify(water))
  console.log('periodOK=', periodOK, JSON.stringify(month))
  console.log('banned=', base.banned.join(',') || '-', 'explain=', base.explain.join(',') || '-')
  console.log('errors=', errors.length, 'netFail=', netFail.length, netFail.slice(0, 5), 'aborted=', netAborted.length)
  console.log(`REPORT_OK=${pass}`)
  try { chrome.kill() } catch (e) {}
  process.exit(pass ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
