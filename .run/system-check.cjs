// 系统管理重规划验收：4 个二级页、四级组织 A/B/C/D 四班倒、折标系数编辑联动、旧页移除、禁用词、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C://Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_system_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []

const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引']

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, 200000).unref()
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
  await ensureLogin(ev, sleep, 'system')
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 60; i++) { await sleep(300); if (await ev("document.querySelectorAll('.n-submenu').length >= 8 && Boolean(document.querySelector('.biz-kpi-value'))") === true) break }

  const submenuTitles = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e => e.textContent.trim().split('\\n')[0])")
  const titles = (submenuTitles || []).map(x => x.split('公司用能')[0].trim()).slice(0, 8)
  const levelOK = titles.length === 8 && ['能耗分析', '能耗监测', '双碳管理', '能耗报表', '节能分析', '系统管理'].every(n => titles.some(x => x.includes(n)))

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

  // 1) 系统管理下恰好 4 个新二级页，旧 3 页消失
  let sysChildren = await readGroup('系统管理')
  if (sysChildren.length < 4) { await toggleGroup('系统管理'); await sleep(700); sysChildren = await readGroup('系统管理') }
  const childrenText = sysChildren.join(' | ')
  const newNamesOK = ['组织架构', '用户管理', '折算系数', '操作日志'].every(n => childrenText.includes(n))
  const oldNamesGone = ['报表管理', '操作记录'].every(n => !childrenText.includes(n))
  const onlyFour = sysChildren.filter(x => x && x.length && x !== '系统管理').length === 4

  // 2) 组织架构：四级树 + A/B/C/D 四班倒 + 层级筛选联动
  await go('system/org', '.sy-page')
  await shot('system-org.png')
  const org = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('组织架构'),
      kpis: document.querySelectorAll('.sy-kpi-value').length,
      treeItems: document.querySelectorAll('.sy-tree-item').length,
      tags: Array.from(document.querySelectorAll('.sy-tree-tag')).map(e => e.textContent.trim()),
      tabs: document.querySelectorAll('.sy-tab').length,
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      cards: document.querySelectorAll('.sy-card').length,
      statbar: document.querySelectorAll('.sy-statbar').length,
      fourShift: t.includes('四班倒'),
      shiftText: t.includes('A 班') || t.includes('A/B/C/D'),
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const orgOK = org.title && org.kpis === 4 && org.treeItems >= 10 && org.rows >= 10 &&
    org.cards === 4 && org.statbar === 1 && org.fourShift && org.shiftText &&
    org.heads.includes('组织编码') && org.heads.includes('班组制式') &&
    !org.badNumber && org.explain.length === 0 && org.banned.length === 0

  // 2b) 点「展开全部」后树节点增加；点层级 Tab「班组」后表格只剩班组行
  const treeBefore = org.treeItems
  await ev("(() => { const b=[...document.querySelectorAll('.sy-btn')].find(e=>e.textContent.includes('展开全部')); if(b) b.click(); return true; })()")
  await sleep(400)
  const treeAfter = await ev("document.querySelectorAll('.sy-tree-item').length")
  const expandWorks = treeAfter > treeBefore && treeAfter >= 20
  await ev("(() => { const b=[...document.querySelectorAll('.sy-tab')].find(e=>e.textContent.trim()==='班组'); if(b) b.click(); return true; })()")
  await sleep(400)
  const teamRows = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const teamTagText = await ev("document.querySelector('.sy-table tbody tr')?.innerText || ''")
  const levelFilterWorks = teamRows > 0 && teamRows < org.rows && teamTagText.includes('班组')

  // 3) 用户管理：表格、编辑态切换状态、角色/层级筛选联动
  await go('system/user', '.sy-page')
  await shot('system-user.png')
  const user = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('用户管理'),
      kpis: document.querySelectorAll('.sy-kpi-value').length,
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      pager: document.querySelectorAll('.sy-pager').length,
      statbar: document.querySelectorAll('.sy-statbar').length,
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const userOK = user.title && user.kpis === 4 && user.rows === 12 && user.pager === 1 && user.statbar === 1 &&
    user.heads.includes('数据权限范围') && user.heads.includes('角色') &&
    !user.badNumber && user.explain.length === 0 && user.banned.length === 0
  const firstStatusBefore = await ev("document.querySelector('.sy-table tbody tr .sy-status')?.textContent")
  await ev("(() => { const b=[...document.querySelectorAll('.sy-btn')].find(e=>e.textContent.includes('编辑用户')); if(b) b.click(); return true; })()")
  await sleep(300)
  await ev("(() => { const b=document.querySelector('.sy-table tbody tr .sy-op'); if(b) b.click(); return true; })()")
  await sleep(300)
  const firstStatusAfter = await ev("document.querySelector('.sy-table tbody tr .sy-status')?.textContent")
  const editWorks = firstStatusBefore !== firstStatusAfter

  // 4) 折算系数：介质 Tab、编辑态出现输入框、试算联动、启用/停用
  await go('system/coefficient', '.sy-page')
  await shot('system-coefficient.png')
  const coeff = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('折算系数'),
      kpis: document.querySelectorAll('.sy-kpi-value').length,
      tabs: document.querySelectorAll('.sy-tab').length,
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      calc: document.querySelectorAll('.sy-calc-result').length,
      calcText: document.querySelector('.sy-calc-result')?.textContent || '',
      statbar: document.querySelectorAll('.sy-statbar').length,
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const coeffOK = coeff.title && coeff.kpis === 4 && coeff.tabs === 8 && coeff.rows === 20 &&
    coeff.calc === 1 && coeff.statbar === 1 &&
    coeff.heads.includes('折标系数 (kgce/单位)') && coeff.heads.includes('折标合计 (tce)') &&
    !coeff.badNumber && coeff.explain.length === 0 && coeff.banned.length === 0

  // 4b) 介质 Tab「油品」后行数减少
  await ev("(() => { const b=[...document.querySelectorAll('.sy-tab')].find(e=>e.textContent.trim()==='油品'); if(b) b.click(); return true; })()")
  await sleep(400)
  const oilRows = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const categoryFilterWorks = oilRows > 0 && oilRows < coeff.rows

  // 4c) 编辑系数后出现输入框；改动试算器用量后 tce 结果变化
  await ev("(() => { const b=[...document.querySelectorAll('.sy-btn')].find(e=>e.textContent.includes('编辑系数')); if(b) b.click(); return true; })()")
  await sleep(300)
  const inputCount = await ev("document.querySelectorAll('.sy-cell-input').length")
  const editInputsWork = inputCount > 0
  const calcBefore = coeff.calcText
  await ev("(() => { const i=[...document.querySelectorAll('.sy-input')].find(e=>e.type==='number'); if(i){ i.value='20000'; i.dispatchEvent(new Event('input',{bubbles:true})); } return true; })()")
  await sleep(400)
  const calcAfter = await ev("document.querySelector('.sy-calc-result')?.textContent || ''")
  const calcWorks = calcBefore !== calcAfter && !/NaN|undefined/.test(calcAfter)

  // 5) 操作日志：筛选联动、结果着色、分页、常驻统计栏
  await go('system/logs', '.sy-page')
  await shot('system-logs.png')
  const log = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('操作日志'),
      kpis: document.querySelectorAll('.sy-kpi-value').length,
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      pager: document.querySelectorAll('.sy-pager').length,
      statbar: document.querySelectorAll('.sy-statbar').length,
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const logOK = log.title && log.kpis === 4 && log.rows === 14 && log.pager === 1 && log.statbar === 1 &&
    log.heads.includes('操作模块') && log.heads.includes('IP 地址') && log.heads.includes('结果') &&
    !log.badNumber && log.explain.length === 0 && log.banned.length === 0
  await ev("(() => { const b=[...document.querySelectorAll('.sy-tab')].find(e=>e.textContent.trim()==='失败'); if(b) b.click(); return true; })()")
  await sleep(400)
  const failRows = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const logFilterWorks = failRows > 0 && failRows < log.rows

  // 6) 旧路由不再渲染系统管理旧业务页（用旧页专属短语，避开「其他」55 页同名菜单）
  await ev("location.hash = '#/system/report'")
  await sleep(800)
  const oldReport = await ev("document.body.innerText.includes('五类数据源') && document.querySelectorAll('.sy-page').length > 0")
  await ev("location.hash = '#/system/permission'")
  await sleep(800)
  const oldPerm = await ev("document.body.innerText.includes('分公司级角色') && document.querySelectorAll('.sy-page').length > 0")
  const oldRoutesGone = !oldReport && !oldPerm

  const r = {
    levelOK, titles,
    sysChildren, newNamesOK, oldNamesGone, onlyFour,
    org, orgOK, treeBefore, treeAfter, expandWorks, teamRows, levelFilterWorks,
    user, userOK, firstStatusBefore, firstStatusAfter, editWorks,
    coeff, coeffOK, oilRows, categoryFilterWorks, inputCount, editInputsWork, calcBefore, calcAfter, calcWorks,
    log, logOK, failRows, logFilterWorks,
    oldReport, oldPerm, oldRoutesGone,
    errors
  }
  console.log(JSON.stringify(r, null, 1))
  const ok = levelOK && newNamesOK && oldNamesGone && onlyFour &&
    orgOK && expandWorks && levelFilterWorks &&
    userOK && editWorks &&
    coeffOK && categoryFilterWorks && editInputsWork && calcWorks &&
    logOK && logFilterWorks && oldRoutesGone && errors.length === 0
  console.log('SYSTEM_OK=' + ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
