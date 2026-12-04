// 综合能耗分析：用电情况总体分析同比柱状图 + 装卸设备用电情况节超量分析表
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_compctl_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []
const netAborted = []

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
    if (d.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + ((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 180))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 180))
    if (d.method === 'Network.loadingFailed') {
      if ((p.errorText || '').includes('ERR_ABORTED')) netAborted.push(p.errorText)
      else netFail.push(p.errorText || '')
    }
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }
    return r.result.result.value
  }
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64')) }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'comp-check')
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 60; i++) { await sleep(350); if (await ev("Boolean(document.querySelector('.ec-page .biz-chart canvas'))") === true) break }
  await sleep(900)

  const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
  const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引', '按综合、公司级', '支持综合 / 公司级', '采集通道', '真实中台与权限联调', '原系统版式还原页', '自动对接', '人工录入']

  const base = await ev(`(() => {
    const t = document.body.innerText;
    const root = document.querySelector('.ec-page');
    return {
      root: document.querySelectorAll('.ec-page').length,
      pageTitle: root?.getAttribute('data-page-title') || '',
      title: t.includes('综合能耗分析'),
      crumb: t.includes('能耗分析'),
      section1: t.includes('用电情况总体分析'),
      section2: t.includes('装卸设备用电情况'),
      kpis: document.querySelectorAll('.ec-page .biz-kpi-value').length,
      canvas: document.querySelectorAll('.ec-page .biz-chart canvas').length,
      groups: Array.from(document.querySelectorAll('.ec-groupnames span')).map(e => e.textContent.trim()),
      years: Array.from(document.querySelectorAll('.ec-group-year')).map(e => e.textContent.trim()),
      conclusion: document.querySelector('.ec-conclusion')?.innerText || '',
      heads: Array.from(document.querySelectorAll('.ec-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.ec-table tbody tr').length,
      spans: document.querySelectorAll('.ec-table tbody td[rowspan]').length,
      merged: Array.from(document.querySelectorAll('.ec-table tbody td[rowspan]')).filter(e => Number(e.getAttribute('rowspan')) > 1).length,
      redCells: document.querySelectorAll('.ec-table tbody .ec-up').length,
      greenCells: document.querySelectorAll('.ec-table tbody .ec-down').length,
      reasons: document.querySelectorAll('.ec-reason').length,
      measures: document.querySelectorAll('.ec-measure').length,
      totalRow: document.querySelector('.ec-table tfoot')?.innerText.replace(/\\s+/g, ' ').trim() || '',
      cycles: Array.from(document.querySelectorAll('.ec-cycle-btn')).map(e => e.textContent.trim()),
      buttons: Array.from(document.querySelectorAll('.ec-actions .ec-btn')).map(e => e.textContent.trim()),
      descEl: document.querySelectorAll('.biz-desc').length,
      linkCard: document.querySelectorAll('.lp-linked').length,
      bizNote: document.querySelectorAll('.biz-note').length,
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w)),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w))
    };
  })()`)
  await shot('comp-clean.png')
  await shot('comp-control.png')

  // 滚动到表格区截图
  await ev("document.querySelector('.ec-page').scrollTop = 620")
  await sleep(400)
  await shot('comp-control-table.png')
  await ev("document.querySelector('.ec-page').scrollTop = 0")
  await sleep(250)

  // 1) 对比粒度切换后 KPI 变化
  const kpiBefore = await ev("document.querySelector('.ec-kpi-value')?.textContent")
  await ev("[...document.querySelectorAll('.ec-cycle-btn')].find(e => e.textContent.trim() === '年')?.click()")
  await sleep(700)
  const kpiAfterCycle = await ev("document.querySelector('.ec-kpi-value')?.textContent")
  const cycleOK = kpiBefore !== kpiAfterCycle

  // 2) 统计期切换后结论文字变化
  const beforeMonth = base.conclusion
  await ev("(() => { const i = document.querySelector('.ec-month'); i.value = '2026-08'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); })()")
  await sleep(700)
  const afterMonth = await ev("document.querySelector('.ec-conclusion')?.innerText || ''")
  const monthOK = beforeMonth !== afterMonth && afterMonth.includes('8月份')

  // 3) 公司筛选：专煤公司 2 行
  await ev("(() => { const s = document.querySelector('.ec-select'); s.value = '专煤公司'; s.dispatchEvent(new Event('change', { bubbles: true })); })()")
  await sleep(500)
  const rowsCompany = await ev("document.querySelectorAll('.ec-table tbody tr').length")
  const companyOK = rowsCompany === 2

  // 4) 只看超耗：全部公司下 5 行
  await ev("(() => { const s = document.querySelector('.ec-select'); s.value = 'all'; s.dispatchEvent(new Event('change', { bubbles: true })); })()")
  await sleep(300)
  const overBefore = await ev("document.querySelectorAll('.ec-table tbody tr').length")
  await ev("document.querySelector('.ec-check input')?.click()")
  await sleep(500)
  const overRows = await ev("document.querySelectorAll('.ec-table tbody tr').length")
  const overOK = overBefore === 10 && overRows === 5

  // 5) 节超量排序：降序后首行最大
  await ev("document.querySelector('.ec-th-sort')?.click()")
  await sleep(400)
  const firstDiff = await ev("document.querySelector('.ec-table tbody .ec-diff')?.textContent.trim()")
  const sortOK = Number(String(firstDiff).replace('+', '')) >= 0.03
  await ev("document.querySelector('.ec-th-sort')?.click()")
  await sleep(200)
  await ev("document.querySelector('.ec-th-sort')?.click()")
  await sleep(300)

  // 6) 点击行展开原因与控制措施详情
  await ev("document.querySelector('.ec-check input')?.click()")
  await sleep(350)
  await ev("document.querySelector('.ec-table tbody tr')?.click()")
  await sleep(350)
  const detail = await ev("document.querySelector('.ec-detail')?.innerText.replace(/\\s+/g, ' ').trim() || ''")
  const detailOK = detail.includes('原因分析') && detail.includes('控制措施')

  // 7) 查询按钮 toast
  await ev("[...document.querySelectorAll('.ec-actions .ec-btn')].find(e => e.textContent.trim() === '查询')?.click()")
  await sleep(300)
  const toast = await ev("document.querySelector('.ec-toast')?.innerText || ''")
  const toastOK = toast.includes('汇总')

  const pageOK = base.root === 1 && base.pageTitle === '综合能耗分析' && base.title && base.crumb &&
    base.section1 && base.section2 && base.kpis === 4 && base.canvas >= 1 &&
    base.groups.join('|') === '总量|主要作业单位' && base.years.length === 4 &&
    base.conclusion.includes('1785.41') && base.conclusion.includes('0.847') && base.conclusion.includes('0.822') &&
    base.heads.length === 9 && base.heads[2].includes('1-6月耗电') && base.heads.some(h => h.includes('节超量')) &&
    base.rows === 10 && base.spans >= 15 && base.merged >= 6 && base.redCells >= 10 &&
    base.greenCells >= 4 && base.reasons >= 6 && base.measures >= 4 && base.totalRow.includes('合计') &&
    base.cycles.join('') === '日月年' && base.buttons.length === 3 &&
    base.descEl === 0 && base.linkCard === 0 && base.bizNote === 0 &&
    base.banned.length === 0 && base.explain.length === 0

  const pass = pageOK && cycleOK && monthOK && companyOK && overOK && sortOK && detailOK && toastOK && errors.length === 0 && netFail.length === 0

  console.log('root=', base.root, 'pageTitle=', base.pageTitle, 'title=', base.title, 'crumb=', base.crumb)
  console.log('sections=', base.section1, base.section2, 'kpis=', base.kpis, 'canvas=', base.canvas)
  console.log('groups=', base.groups.join('|'), 'years=', base.years.join(' / '))
  console.log('conclusion=', base.conclusion)
  console.log('heads=', base.heads.join(' | '))
  console.log('rows=', base.rows, 'spans=', base.spans, 'merged=', base.merged, 'red=', base.redCells, 'green=', base.greenCells, 'reasons=', base.reasons, 'measures=', base.measures)
  console.log('totalRow=', base.totalRow)
  console.log('cycles=', base.cycles.join(''), 'buttons=', base.buttons.join('/'))
  console.log('cycleOK=', cycleOK, `(${kpiBefore} -> ${kpiAfterCycle})`, 'monthOK=', monthOK, `(${afterMonth.slice(0, 32)}...)`)
  console.log('companyOK=', companyOK, `(${rowsCompany})`, 'overOK=', overOK, `(${overBefore} -> ${overRows})`)
  console.log('sortOK=', sortOK, `(${firstDiff})`, 'detailOK=', detailOK, `(${detail.slice(0, 60)})`, 'toastOK=', toastOK, `(${toast})`)
  console.log('banned=', base.banned.join(',') || '-', 'explain=', base.explain.join(',') || '-')
  console.log('errors=', errors.length, errors.slice(0, 5), 'netFail=', netFail.length, netFail.slice(0, 5), 'aborted=', netAborted.length)
  console.log(`COMP_CLEAN_OK=${pass}`)
  try { chrome.kill() } catch (e) {}
  process.exit(pass ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
