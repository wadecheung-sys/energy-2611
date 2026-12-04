// 节能分析收敛验收：2 个二级页、5 个旧页移除、量化诊断/成效评估内容、周期联动、禁用词、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C://Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_saving_'))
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
  await ensureLogin(ev, sleep, 'saving')
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 60; i++) { await sleep(300); if (await ev("document.querySelectorAll('.n-submenu').length >= 8 && Boolean(document.querySelector('.biz-kpi-value'))") === true) break }

  // 1) 一级导航仍 10 项，节能分析仍在原位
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

  // 2) 节能分析下只剩 2 个二级页
  let savingChildren = await readGroup('节能分析')
  if (savingChildren.length < 2) { await toggleGroup('节能分析'); await sleep(700); savingChildren = await readGroup('节能分析') }
  const childrenText = savingChildren.join(' | ')
  const newNamesOK = ['节能潜力诊断', '节能成效评估'].every(n => childrenText.includes(n))
  const oldNamesGone = ['电节能', '水节能', '重点设备能耗分析', '能耗异常诊断', '节能评估报告'].every(n => !childrenText.includes(n))
  // readGroup 会连分组头「节能分析」一起读到，过滤后才是真实二级项
  const onlyTwo = savingChildren.filter(x => x && x.length && x !== '节能分析').length === 2

  // 3) 节能潜力诊断页
  await go('saving/potential', '.sp-page')
  await shot('saving-potential.png')
  const potential = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('节能潜力诊断'),
      kpis: document.querySelectorAll('.sp-kpi-value').length,
      tabs: document.querySelectorAll('.sp-tab').length,
      rankBars: document.querySelectorAll('.sp-rank-bar').length,
      domains: document.querySelectorAll('.sp-sum-row').length,
      priorityCards: document.querySelectorAll('.sp-pri-item').length,
      heads: Array.from(document.querySelectorAll('.sp-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sp-table tbody tr').length,
      advice: document.querySelectorAll('.sp-advice').length,
      statbar: document.querySelectorAll('.sp-statbar').length,
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const potentialOK = potential.title && potential.kpis === 4 && potential.tabs >= 6 &&
    potential.rankBars >= 6 && potential.domains === 5 && potential.priorityCards === 3 &&
    potential.heads.some(h => h.includes('预计可节约')) && potential.heads.some(h => h.includes('节约费用')) &&
    potential.heads.some(h => h.includes('减碳')) && potential.heads.includes('优先级') &&
    potential.rows >= 10 && potential.advice === 1 && potential.statbar === 1 &&
    !potential.badNumber && potential.explain.length === 0 && potential.banned.length === 0

  // 3b) 诊断域 Tab 切换后表格行数变化
  const rowsAll = potential.rows
  await ev("(() => { const b=[...document.querySelectorAll('.sp-tab')].find(e=>e.textContent.includes('电节能')); if(b) b.click(); return true; })()")
  await sleep(500)
  const rowsPower = await ev("document.querySelectorAll('.sp-table tbody tr').length")
  const domainFilterWorks = rowsPower !== rowsAll && rowsPower > 0

  // 3c) 重新诊断后数值变化（确定性生成随刷新序号变化）
  const savingBefore = await ev("document.querySelector('.sp-table tbody tr .is-saving')?.textContent")
  await ev("(() => { const b=[...document.querySelectorAll('.sp-btn')].find(e=>e.textContent.includes('重新诊断')); if(b) b.click(); return true; })()")
  await sleep(500)
  const savingAfter = await ev("document.querySelector('.sp-table tbody tr .is-saving')?.textContent")
  const refreshWorks = savingBefore !== savingAfter

  // 4) 节能成效评估页
  await go('saving/effect', '.se-page')
  await shot('saving-effect.png')
  const effect = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('节能成效评估'),
      kpis: document.querySelectorAll('.se-kpi-value').length,
      periods: document.querySelectorAll('.se-tab').length,
      bars: document.querySelectorAll('.se-bar').length,
      line: document.querySelectorAll('.se-line').length,
      rateLabels: document.querySelectorAll('.se-rate-label').length,
      conclusion: document.querySelectorAll('.se-conclusion-text').length,
      typeRows: document.querySelectorAll('.se-sum-row').length,
      statusItems: document.querySelectorAll('.se-status-item').length,
      heads: Array.from(document.querySelectorAll('.se-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.se-table tbody tr').length,
      statbar: document.querySelectorAll('.se-statbar').length,
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const effectOK = effect.title && effect.kpis === 4 && effect.periods === 3 &&
    effect.bars === 24 && effect.line === 1 && effect.rateLabels === 12 &&
    effect.conclusion === 1 && effect.typeRows === 4 && effect.statusItems === 3 &&
    effect.heads.some(h => h.includes('静态回收期')) && effect.heads.some(h => h.includes('年节能量')) &&
    effect.heads.includes('状态') && effect.rows === 10 && effect.statbar === 1 &&
    !effect.badNumber && effect.explain.length === 0 && effect.banned.length === 0

  // 4b) 周期切换：月 24 柱 → 季 8 柱 → 年 6 柱
  await ev("(() => { const b=[...document.querySelectorAll('.se-tab')].find(e=>e.textContent.trim()==='季'); if(b) b.click(); return true; })()")
  await sleep(500)
  const barsQuarter = await ev("document.querySelectorAll('.se-bar').length")
  await ev("(() => { const b=[...document.querySelectorAll('.se-tab')].find(e=>e.textContent.trim()==='年'); if(b) b.click(); return true; })()")
  await sleep(500)
  const barsYear = await ev("document.querySelectorAll('.se-bar').length")
  const periodSwitchOK = barsQuarter === 8 && barsYear === 6

  // 5) 旧路由不再渲染业务页（用旧页专属描述短语，避开「其他」55 页里的同名菜单项）
  await ev("location.hash = '#/saving/electric'")
  await sleep(900)
  const oldElectric = await ev("document.body.innerText.includes('功率因数评估')")
  await ev("location.hash = '#/saving/report'")
  await sleep(900)
  const oldReport = await ev("document.body.innerText.includes('自动生成节能评估报告')")
  const oldRoutesGone = !oldElectric && !oldReport

  const r = {
    levelOK, titles,
    savingChildren, newNamesOK, oldNamesGone, onlyTwo,
    potential, potentialOK, rowsAll, rowsPower, domainFilterWorks, refreshWorks,
    effect, effectOK, barsQuarter, barsYear, periodSwitchOK,
    oldElectric, oldReport, oldRoutesGone,
    errors
  }
  console.log(JSON.stringify(r, null, 1))
  const ok = levelOK && newNamesOK && oldNamesGone && onlyTwo &&
    potentialOK && domainFilterWorks && refreshWorks &&
    effectOK && periodSwitchOK && oldRoutesGone && errors.length === 0
  console.log('SAVING_OK=' + ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
