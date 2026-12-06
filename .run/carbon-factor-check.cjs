// 双碳管理 · 碳排放因子管理 专项验收
// 断言：因子库配置页而非通用展示页（表头含排放源/排放因子/本期碳排放/标准来源）、
//       碳排放换算试算（活动数据 × 因子 = tCO₂）、编辑因子联动、启停联动、分类/来源筛选、
//       新增删除自定义因子、恢复内置库、底部常驻统计、禁用词/NaN、0 异常 / 0 网络失败
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_cfactor_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引']
const num = s => Number(String(s || '').replace(/,/g, '').replace(/[^\d.\-]/g, '')) || 0

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, Number(process.env.TIMEOUT_MS || 220000)).unref()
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
    if (d.method === 'Network.loadingFailed') netFail.push(p.errorText || '')
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const go = async (hash, selector, wait = 700) => {
    await ev(`location.hash = '#/${hash}'`)
    for (let i = 0; i < 45; i++) { await sleep(wait / 3); if (await ev(`Boolean(document.querySelector('${selector}'))`) === true) break }
    await sleep(450)
  }
  const clickByText = async txt => ev(`(() => { const b=[...document.querySelectorAll('button')].find(x => (x.textContent||'').trim() === '${txt}'); if(b){b.click(); return true} return false })()`)

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'carbon-factor')
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 60; i++) { await sleep(300); if (await ev("document.querySelectorAll('.n-submenu').length >= 8") === true) break }

  await go('dual-carbon/factors', '.cf-page')

  // 1) 页面结构：必须是因子配置表，而不是通用业务展示（无 Id/Category/Factor 原始英文列）
  const base = await ev(`(() => {
    const root = document.querySelector('.cf-page');
    const t = document.body.innerText || '';
    const heads = Array.from(document.querySelectorAll('.cf-table thead th')).map(e => e.textContent.trim());
    return {
      root: Boolean(root),
      title: t.includes('碳排放因子管理'),
      heads,
      rows: document.querySelectorAll('.cf-table tbody tr').length,
      kpis: document.querySelectorAll('.sy-kpi').length,
      flow: Boolean(document.querySelector('.cf-flow')),
      flowText: (document.querySelector('.cf-flow') || {}).innerText || '',
      calcResult: (document.querySelector('.cf-flow-node.is-result b') || {}).innerText || '',
      statbar: Boolean(document.querySelector('.sy-statbar')),
      statText: (document.querySelector('.sy-statbar') || {}).innerText || '',
      rawCols: heads.filter(h => /^(Id|Category|Activity|Factor|Builtin|Updated)$/i.test(h)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w)),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      bad: /NaN|undefined|Infinity/.test(t)
    };
  })()`)
  const calcHit = num(base.calcResult)
  const structureOK = base.root && base.title && base.rows >= 14 && base.kpis === 4 && base.flow &&
    base.statbar && base.statText.includes('本期碳排放') &&
    ['排放源', '介质分类', '活动数据', '计量单位', '本期活动数据'].every(h => base.heads.some(x => x.includes(h))) &&
    base.heads.some(h => h.includes('排放因子')) && base.heads.some(h => h.includes('本期碳排放')) &&
    base.heads.some(h => h.includes('标准来源')) &&
    base.rawCols.length === 0 &&
    base.flowText.includes('活动数据') && base.flowText.includes('排放因子') && base.flowText.includes('碳排放量') &&
    Math.abs(calcHit - 5568) < 1 &&
    base.banned.length === 0 && base.explain.length === 0 && !base.bad
  console.log('STRUCTURE_OK=', structureOK, JSON.stringify({ heads: base.heads, rows: base.rows, kpis: base.kpis, calcResult: base.calcResult, rawCols: base.rawCols, banned: base.banned, explain: base.explain, bad: base.bad }))

  // 2) 编辑因子：改第一个因子 → 该行本期碳排放 + KPI 合计 + 试算结果同步变化
  const beforeKpi = num(await ev("(document.querySelectorAll('.sy-kpi-value')[3] || {}).innerText"))
  const beforeRow = num(await ev("(() => { const tr=document.querySelector('.cf-table tbody tr'); return tr ? tr.children[11].innerText : '' })()"))
  await clickByText('编辑因子')
  await sleep(250)
  const edited = await ev(`(() => {
    const el = document.querySelector('.cf-table tbody .sy-cell-input');
    if (!el) return false;
    el.value = '1.5';
    el.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`)
  await sleep(350)
  const afterKpi = num(await ev("(document.querySelectorAll('.sy-kpi-value')[3] || {}).innerText"))
  const afterRow = num(await ev("(() => { const tr=document.querySelector('.cf-table tbody tr'); return tr ? tr.children[11].innerText : '' })()"))
  const calcAfterEdit = num(await ev("(document.querySelector('.cf-flow-node.is-result b') || {}).innerText"))
  const editOK = edited && beforeRow > 0 && afterRow > beforeRow && afterKpi > beforeKpi && Math.abs(calcAfterEdit - 15000) < 1
  console.log('EDIT_OK=', editOK, JSON.stringify({ edited, beforeRow, afterRow, beforeKpi, afterKpi, calcAfterEdit }))

  // 3) 启停联动：停用第一个因子 → 该行本期碳排放归零
  await clickByText('停用')
  await sleep(300)
  const offRow = num(await ev("(() => { const tr=document.querySelector('.cf-table tbody tr'); return tr ? tr.children[11].innerText : '' })()"))
  const toggleOK = offRow === 0
  console.log('TOGGLE_OK=', toggleOK, JSON.stringify({ offRow }))
  await clickByText('启用')
  await sleep(250)

  // 4) 分类筛选：电力 → 行数收敛，统计栏同步变化
  const beforeCount = await ev("document.querySelectorAll('.cf-table tbody tr').length")
  await clickByText('电力')
  await sleep(300)
  const elecCount = await ev("document.querySelectorAll('.cf-table tbody tr').length")
  const elecStat = await ev("(document.querySelector('.sy-statbar') || {}).innerText || ''")
  const filterOK = elecCount > 0 && elecCount < beforeCount && /因子条目\s*\d+\s*项/.test(elecStat)
  console.log('CATEGORY_FILTER_OK=', filterOK, JSON.stringify({ beforeCount, elecCount, elecStat: elecStat.slice(0, 90) }))

  // 5) 标准来源筛选：交通运输部港口行业 → 仅剩港口行业条目
  await clickByText('全部')
  await sleep(200)
  const srcFilter = await ev(`(() => {
    const sels = [...document.querySelectorAll('.sy-toolbar select')];
    const s = sels[1];
    if (!s) return false;
    s.value = '交通运输部港口行业';
    s.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`)
  await sleep(350)
  const mot = await ev(`(() => {
    const trs = [...document.querySelectorAll('.cf-table tbody tr')];
    return { count: trs.length, allMot: trs.every(tr => (tr.children[6] || {}).innerText.includes('交通运输部港口行业')) };
  })()`)
  const sourceOK = srcFilter && mot.count > 0 && mot.count < base.rows && mot.allMot
  console.log('SOURCE_FILTER_OK=', sourceOK, JSON.stringify({ srcFilter, ...mot }))

  // 6) 新增 / 删除自定义因子
  await ev(`(() => { const s=[...document.querySelectorAll('.sy-toolbar select')][1]; if(s){s.value='全部来源';s.dispatchEvent(new Event('change',{bubbles:true}))} })()`)
  await sleep(250)
  const afterSrcCount = await ev("document.querySelectorAll('.cf-table tbody tr').length")
  await clickByText('新增因子')
  await sleep(200)
  const added = await ev(`(() => {
    const panel = document.querySelector('.cf-add');
    if (!panel) return false;
    const inputs = [...panel.querySelectorAll('input')];
    const set = (i, v) => { if (inputs[i]) { inputs[i].value = v; inputs[i].dispatchEvent(new Event('input', { bubbles: true })); } };
    set(0, '皮带机输送用电');
    return true;
  })()`)
  await clickByText('添加')
  await sleep(350)
  const afterAddCount = await ev("document.querySelectorAll('.cf-table tbody tr').length")
  const hasCustom = await ev("Boolean(document.querySelector('.cf-custom'))")
  const addOK = added && afterAddCount === afterSrcCount + 1 && hasCustom
  console.log('ADD_OK=', addOK, JSON.stringify({ added, afterSrcCount, afterAddCount, hasCustom }))

  const delBtn = await ev(`(() => { const b=[...document.querySelectorAll('.cf-del')][0]; if(b){b.click(); return true} return false })()`)
  await sleep(300)
  const afterDelCount = await ev("document.querySelectorAll('.cf-table tbody tr').length")
  const delOK = delBtn && afterDelCount === afterSrcCount
  console.log('DELETE_OK=', delOK, JSON.stringify({ delBtn, afterDelCount }))

  // 7) 恢复内置库：被改过的因子回到 0.5568
  await clickByText('恢复内置库')
  await sleep(350)
  const restored = await ev("(() => { const tr=document.querySelector('.cf-table tbody tr'); return tr ? (tr.children[5].innerText || '').trim() : '' })()")
  const resetOK = Math.abs(num(restored) - 0.5568) < 0.0001
  console.log('RESET_OK=', resetOK, JSON.stringify({ restored }))

  // 8) 试算切换排放源
  const calcSwitch = await ev(`(() => {
    const s = document.querySelector('.cf-calc select');
    if (!s) return { ok: false };
    const opt = [...s.options].find(o => o.textContent.includes('柴油'));
    if (!opt) return { ok: false };
    s.value = opt.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
    return { ok: true, label: opt.textContent.trim() };
  })()`)
  await sleep(350)
  const calcSwitched = await ev("(document.querySelector('.cf-flow-node.is-result b') || {}).innerText || ''")
  const calcOK = calcSwitch.ok && Math.abs(num(calcSwitched) - 30959) < 1
  console.log('CALC_SWITCH_OK=', calcOK, JSON.stringify({ ...calcSwitch, calcSwitched }))

  const finalBad = await ev("/NaN|undefined|Infinity/.test(document.body.innerText || '')")
  const realNetFail = netFail.filter(x => !/ERR_ABORTED/.test(x))
  const ok = structureOK && editOK && toggleOK && filterOK && sourceOK && addOK && delOK && resetOK && calcOK &&
    !finalBad && errors.length === 0 && realNetFail.length === 0
  console.log('CARBON_FACTOR_OK=', ok, 'errors=', errors.length, 'netFail=', realNetFail.length)
  if (errors.length) console.log('ERRORS', JSON.stringify(errors.slice(0, 6)))
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FATAL', e); process.exit(1) })
