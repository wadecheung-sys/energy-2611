// 系统管理验收：四级组织维护、用户 CRUD、班组排班四班两倒、折算系数 X/Y 与电能 kWh 互算、操作日志查询、报警阈值联动、英文标签清理、禁用词、0 异常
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
// 折算系数页不得再出现旧「折标 tce」口径
const OLD_COEFF = ['折标系数', 'kgce', 'tce', 'GB/T 2589', '本期用量', '折标合计']

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, 220000).unref()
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
  const clickBtn = async text => ev(`(() => { const b=[...document.querySelectorAll('.sy-btn')].find(e=>e.textContent.includes(${JSON.stringify(text)})); if(b){ b.click(); return true; } return false; })()`)
  const clickLink = async (rowText, linkText) => ev(`(() => {
    const tr=[...document.querySelectorAll('.sy-table tbody tr')].find(e=>(e.innerText||'').includes(${JSON.stringify(rowText)}));
    if(!tr) return false;
    const b=[...tr.querySelectorAll('.sy-link')].find(e=>e.textContent.trim()===${JSON.stringify(linkText)});
    if(b){ b.click(); return true; } return false;
  })()`)
  const setVal = async (selector, value, event = 'change') => ev(`(() => { const i=document.querySelector(${JSON.stringify(selector)}); if(!i) return false; i.value=${JSON.stringify(String(value))}; i.dispatchEvent(new Event('${event}',{bubbles:true})); i.dispatchEvent(new Event('input',{bubbles:true})); return true; })()`)
  const common = `(() => {
    const t = document.body.innerText;
    return {
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w)),
      kpis: document.querySelectorAll('.sy-kpi-value').length,
      statbar: document.querySelectorAll('.sy-statbar').length
    };
  })()`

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

  // 1) 系统管理下恰好 6 个二级页，旧 3 页消失
  let sysChildren = await readGroup('系统管理')
  if (sysChildren.length < 6) { await toggleGroup('系统管理'); await sleep(700); sysChildren = await readGroup('系统管理') }
  const childrenText = sysChildren.join(' | ')
  const newNamesOK = ['组织架构', '用户管理', '班组排班', '折算系数', '操作日志', '考核配置'].every(n => childrenText.includes(n))
  const oldNamesGone = ['报表管理', '操作记录'].every(n => !childrenText.includes(n))
  const onlySix = sysChildren.filter(x => x && x.length && x !== '系统管理').length === 6

  // 2) 组织架构：四级树 + 维护弹窗（新增/编辑/删除/启停用）+ 班组末级约束
  await go('system/org', '.sy-page')
  await shot('system-org.png')
  const org = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('组织架构'),
      treeItems: document.querySelectorAll('.sy-tree-item').length,
      tags: Array.from(document.querySelectorAll('.sy-tree-tag')).map(e => e.textContent.trim()),
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      info: document.querySelectorAll('.sy-info').length,
      mini: document.querySelectorAll('.sy-mini').length,
      addBtn: [...document.querySelectorAll('.sy-btn')].some(e => e.textContent.includes('新增下级')),
      editLink: [...document.querySelectorAll('.sy-link')].some(e => e.textContent.trim() === '编辑'),
      delLink: [...document.querySelectorAll('.sy-link')].some(e => e.textContent.trim() === '删除'),
      levelTabsGone: document.querySelectorAll('.sy-tab').length === 0,
      fourLevel: ['集团','分公司','单位','班组'].every(n => t.includes(n)),
      ...${common}
    };
  })()`)
  const orgOK = org.title && org.treeItems >= 10 && org.rows >= 4 && org.info === 1 && org.mini === 0 &&
    org.addBtn && org.editLink && org.delLink && org.levelTabsGone && org.fourLevel &&
    org.heads.includes('组织编码') && org.heads.includes('创建日期') &&
    !org.heads.includes('班组制式') && org.kpis === 0 && org.statbar === 0 &&
    !org.badNumber && org.explain.length === 0 && org.banned.length === 0

  // 2b) 展开全部 → 树节点增加
  const treeBefore = org.treeItems
  await clickBtn('展开全部')
  await sleep(400)
  const treeAfter = await ev("document.querySelectorAll('.sy-tree-item').length")
  const expandWorks = treeAfter > treeBefore && treeAfter >= 20

  // 2c) 新增下级 → 弹窗填写 → 表格 +1
  await clickBtn('新增下级')
  await sleep(300)
  const addDialog = await ev("Boolean(document.querySelector('.sy-dialog'))")
  await setVal('[data-field="code"]', 'TG-99')
  await setVal('[data-field="name"]', '临港分公司')
  await setVal('[data-field="leader"]', '赵明远')
  await sleep(200)
  await clickBtn('保存')
  await sleep(500)
  const rowsAfterAdd = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const orgAdded = (await ev("document.body.innerText.includes('临港分公司')")) === true
  const orgAddWorks = addDialog && rowsAfterAdd === org.rows + 1 && orgAdded

  // 2d) 编辑该行 → 改名 → 生效
  await clickLink('临港分公司', '编辑')
  await sleep(300)
  await setVal('[data-field="name"]', '临港分公司甲')
  await sleep(200)
  await clickBtn('保存')
  await sleep(500)
  const orgEdited = (await ev("document.querySelector('.sy-table tbody')?.innerText.includes('临港分公司甲')")) === true

  // 2e) 停用 → 状态变化
  await clickLink('临港分公司甲', '停用')
  await sleep(400)
  const orgOffWorks = (await ev("(() => { const tr=[...document.querySelectorAll('.sy-table tbody tr')].find(e=>e.innerText.includes('临港分公司甲')); return tr ? tr.innerText.includes('停用') : false; })()")) === true

  // 2f) 删除该行 → 行数恢复
  await clickLink('临港分公司甲', '删除')
  await sleep(400)
  const rowsAfterDel = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const orgDelWorks = rowsAfterDel === org.rows

  // 2g) 选中班组 → 新增下级禁用（四级末级约束）
  await ev("(() => { const l=[...document.querySelectorAll('.sy-tree-label')].find(e=>e.textContent.includes('A 班')); if(l) l.click(); return Boolean(l); })()")
  await sleep(400)
  const leafConstraint = await ev("(() => { const bs=[...document.querySelectorAll('.sy-btn.is-primary')]; return bs.length > 0 && bs.every(b=>b.disabled) && document.body.innerText.includes('班组为末级'); })()")

  // 3) 用户管理：常规账号列、新增/编辑/删除/重置密码/筛选
  await go('system/user', '.sy-page')
  await shot('system-user.png')
  const user = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('用户管理'),
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      pager: document.querySelectorAll('.sy-pager').length,
      mini: document.querySelectorAll('.sy-mini').length,
      noPermissionPanel: !t.includes('数据权限模型'),
      noScopeCol: !t.includes('数据权限范围'),
      addBtn: [...document.querySelectorAll('.sy-btn')].some(e => e.textContent.includes('新增用户')),
      pwdLink: [...document.querySelectorAll('.sy-link')].some(e => e.textContent.trim() === '重置密码'),
      ...${common}
    };
  })()`)
  const userOK = user.title && user.rows === 12 && user.pager === 1 && user.mini === 0 &&
    user.noPermissionPanel && user.noScopeCol && user.addBtn && user.pwdLink &&
    ['账号','姓名','所属组织','角色','手机','邮箱','状态','创建日期'].every(h => user.heads.includes(h)) &&
    user.kpis === 0 && user.statbar === 0 &&
    !user.badNumber && user.explain.length === 0 && user.banned.length === 0

  // 3b) 新增用户 → 账号总数 +1
  await clickBtn('新增用户')
  await sleep(300)
  await setVal('[data-field="account"]', 'linput01')
  await setVal('[data-field="name"]', '林普')
  await sleep(200)
  await clickBtn('保存')
  await sleep(500)
  const userAddWorks = (await ev("document.querySelector('.sy-table tbody')?.innerText.includes('linput01')")) === true &&
    (await ev("document.querySelector('.sy-subbar')?.innerText.includes('共 25 个账号')")) === true

  // 3c) 重置密码 → toast 出现新密码 + 操作日志联动
  await clickLink('linput01', '重置密码')
  await sleep(400)
  const pwdResetWorks = (await ev("document.querySelector('.sy-toast')?.innerText.includes('Tg@')")) === true

  // 3d) 角色筛选联动
  await setVal('.sy-toolbar select[data-field="role"]', '集团管理员')
  await sleep(400)
  const roleRows = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const roleFilterWorks = roleRows > 0 && roleRows <= user.rows

  // 3e) 删除新增账号 → 账号总数恢复 24
  await setVal('.sy-toolbar select[data-field="role"]', '全部')
  await sleep(300)
  await clickLink('linput01', '删除')
  await sleep(400)
  const userDelWorks = (await ev("document.querySelector('.sy-subbar')?.innerText.includes('共 24 个账号')")) === true

  // 4) 折算系数：非电能源维护、电力内置基准、停用项不参与互算、输入校验
  await go('system/coefficient', '.sy-page')
  await shot('system-coefficient.png')
  const coeff = await ev(`(() => {
    const t = document.body.innerText;
    const options = field => [...document.querySelectorAll('[data-field="' + field + '"] option')].map(e => e.textContent.trim());
    return {
      title: t.includes('折算系数'),
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      xInputs: document.querySelectorAll('.sy-cell-input.is-x').length,
      yInputs: document.querySelectorAll('.sy-cell-input.is-y').length,
      relations: Array.from(document.querySelectorAll('.sy-relation')).map(e => e.textContent.trim()),
      optionsA: options('aId'),
      optionsB: options('bId'),
      kwhText: document.querySelector('[data-role="kwh"]')?.textContent || '',
      bText: document.querySelector('[data-role="amountB"]')?.textContent || '',
      convert: document.querySelectorAll('.sy-convert').length,
      mini: document.querySelectorAll('.sy-mini').length,
      oldCoeff: ${JSON.stringify(OLD_COEFF)}.filter(w => t.includes(w)),
      ...${common}
    };
  })()`)
  const identityRows = coeff.relations.filter(r => /^(电力|外购绿电)（kWh）/.test(r))
  const baselineWorks = coeff.optionsA.includes('电力（kWh）') && coeff.optionsB.includes('电力（kWh）')
  const disabledExcluded = !coeff.optionsA.some(x => x.includes('煤油') || x.includes('焦炉煤气'))
  const coeffOK = coeff.title && coeff.rows === 12 && coeff.xInputs === 12 && coeff.yInputs === 12 &&
    coeff.convert === 1 && coeff.mini === 0 && identityRows.length === 0 && baselineWorks && disabledExcluded &&
    ['单位折算电量 (kWh/单位)','折算关系'].every(h => coeff.heads.includes(h)) &&
    coeff.relations.some(r => r.includes('汽油') && r.includes('电力（kWh）')) &&
    coeff.oldCoeff.length === 0 && coeff.kwhText.replace(/\s/g, '') === '95kWh' &&
    coeff.bText.replace(/\s/g, '') === '8.8m³' &&
    coeff.kpis === 0 && coeff.statbar === 0 &&
    !coeff.badNumber && coeff.explain.length === 0 && coeff.banned.length === 0

  // 4b) 互算：改 A 用量 → 等效电量变化；改 B 能源 → 折合用量变化
  const kwhBefore = coeff.kwhText
  await setVal('[data-field="aAmount"]', '100')
  await sleep(400)
  const kwhAfter = await ev("document.querySelector('[data-role=\"kwh\"]')?.textContent || ''")
  const kwhWorks = kwhAfter.replace(/\s/g, '') === '950kWh'
  const bBefore = coeff.bText
  await setVal('[data-field="bId"]', 'f11')
  await sleep(400)
  const bAfter = await ev("document.querySelector('[data-role=\"amountB\"]')?.textContent || ''")
  const toBWorks = bAfter.replace(/\s/g, '') === '1.24t'

  // 4c) 修改汽油行 Y 电量 → 单位折算电量与互算结果联动
  await ev("(() => { const tr=[...document.querySelectorAll('.sy-table tbody tr')].find(e=>e.innerText.includes('汽油')); const i=tr && tr.querySelector('.sy-cell-input.is-y'); if(i){ i.value='190'; i.dispatchEvent(new Event('change',{bubbles:true})); } return Boolean(i); })()")
  await sleep(400)
  const unitKwhAfter = await ev("(() => { const tr=[...document.querySelectorAll('.sy-table tbody tr')].find(e=>e.innerText.includes('汽油')); return tr ? tr.querySelectorAll('td')[5].textContent.trim() : ''; })()")
  const yEditWorks = unitKwhAfter === '19' &&
    (await ev("document.querySelector('[data-role=\"kwh\"]')?.textContent.replace(/[\s,]/g, '') || ''")) === '1900kWh'

  // 4d) 禁止 kWh→kWh 恒等折算、Y=0 与相同能源+单位的重复配置
  await clickBtn('新增折算')
  await sleep(300)
  await setVal('[data-field="energy"]', '电力')
  await setVal('[data-field="unit"]', 'kWh')
  await clickBtn('保存')
  await sleep(250)
  const identityRejected = (await ev("document.querySelector('.sy-form-error')?.textContent.includes('无需再配置')")) === true
  await setVal('[data-field="energy"]', '生物质燃料')
  await setVal('[data-field="unit"]', 'kg')
  await setVal('[data-field="x"]', '5')
  await setVal('[data-field="y"]', '0')
  await clickBtn('保存')
  await sleep(250)
  const zeroYRejected = (await ev("document.querySelector('.sy-form-error')?.textContent.includes('须大于 0')")) === true
  await setVal('[data-field="y"]', '30')
  await clickBtn('保存')
  await sleep(500)
  const coeffRowsAfterAdd = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const relationText = await ev("(() => { const tr=[...document.querySelectorAll('.sy-table tbody tr')].find(e=>e.innerText.includes('生物质燃料')); const rel=tr ? tr.querySelector('.sy-relation') : null; return rel ? rel.textContent.trim()+' '+[...rel.querySelectorAll('input')].map(i=>i.value).join(',') : ''; })()")
  const coeffAddWorks = coeffRowsAfterAdd === coeff.rows + 1 && relationText.includes('生物质燃料（kg）') && relationText.includes('电力（kWh）') && relationText.includes('5,30')

  await clickBtn('新增折算')
  await sleep(250)
  await setVal('[data-field="energy"]', '生物质燃料')
  await setVal('[data-field="unit"]', 'kg')
  await setVal('[data-field="x"]', '5')
  await setVal('[data-field="y"]', '30')
  await clickBtn('保存')
  await sleep(250)
  const duplicateRejected = (await ev("document.querySelector('.sy-form-error')?.textContent.includes('已存在')")) === true
  await clickBtn('取消')

  // 4e) 分类筛选联动 + 删除新增行
  await setVal('[data-field="category"]', '油品')
  await sleep(400)
  const oilRows = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const categoryFilterWorks = oilRows > 0 && oilRows < coeffRowsAfterAdd
  await setVal('[data-field="category"]', '全部')
  await sleep(300)
  await clickLink('生物质燃料', '删除')
  await sleep(400)
  const coeffDelWorks = (await ev("document.querySelectorAll('.sy-table tbody tr').length")) === coeff.rows

  // 4f) 停用正在互算的系数后回到内置电力基准；负数用量归零
  await clickLink('汽油', '停用')
  await sleep(400)
  const disabledId = await ev("document.querySelector('[data-field=\"aId\"]')?.value || ''")
  const disabledKwh = await ev("document.querySelector('[data-role=\"kwh\"]')?.textContent.replace(/\s/g, '') || ''")
  const disableStopsWorks = disabledId === 'base-electricity' && disabledKwh === '100kWh'
  await clickLink('汽油', '启用')
  await setVal('[data-field="aAmount"]', '-5')
  await sleep(300)
  const negativeAmount = await ev("document.querySelector('[data-field=\"aAmount\"]')?.value || ''")
  const negativeKwh = await ev("document.querySelector('[data-role=\"kwh\"]')?.textContent.replace(/\s/g, '') || ''")
  const negativeAmountWorks = negativeAmount === '0' && negativeKwh === '0kWh'

  // 5) 操作日志：查询筛选、详情弹窗、分页、无分析包装
  await go('system/logs', '.sy-page')
  await shot('system-logs.png')
  const log = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('操作日志'),
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      pager: document.querySelectorAll('.sy-pager').length,
      mini: document.querySelectorAll('.sy-mini').length,
      tabGone: document.querySelectorAll('.sy-tab').length === 0,
      resetPwdLog: t.includes('重置密码'),
      ...${common}
    };
  })()`)
  const logOK = log.title && log.rows === 14 && log.pager === 1 && log.mini === 0 && log.tabGone &&
    log.resetPwdLog &&
    ['操作时间','操作人','操作模块','操作类型','IP 地址','结果'].every(h => log.heads.includes(h)) &&
    log.kpis === 0 && log.statbar === 0 &&
    !log.badNumber && log.explain.length === 0 && log.banned.length === 0

  // 5b) 模块筛选 + 结果筛选 + 日期筛选（用筛选后总条数判断，避免恰好满一页时行数不变）
  const logTotal = `(() => { const m=(document.querySelector('.sy-pager')?.innerText||'').match(/共\\s*(\\d+)\\s*条/); return m ? Number(m[1]) : -1; })()`
  const totalBefore = await ev(logTotal)
  await setVal('[data-field="module"]', '组织架构')
  await sleep(400)
  const moduleRows = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const moduleFilterWorks = moduleRows > 0 && moduleRows < log.rows
  await setVal('[data-field="module"]', '全部模块')
  await setVal('[data-field="result"]', '失败')
  await sleep(400)
  const failRows = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const resultFilterWorks = failRows > 0 && failRows < log.rows
  await setVal('[data-field="result"]', '全部')
  await setVal('[data-field="dateFrom"]', '2026-12-06')
  await sleep(400)
  const dateRows = await ev("document.querySelectorAll('.sy-table tbody tr').length")
  const dateTotal = await ev(logTotal)
  const dateFilterWorks = dateRows > 0 && dateTotal > 0 && dateTotal < totalBefore
  await setVal('[data-field="dateFrom"]', '')

  // 5c) 详情弹窗
  await sleep(300)
  const detailOpen = (await ev("(() => { const b=[...document.querySelectorAll('.sy-link')].find(e=>e.textContent.trim()==='详情'); if(b){ b.click(); return true; } return false; })()")) === true
  await sleep(300)
  const detailWorks = detailOpen && (await ev("(() => { const t=document.querySelector('.sy-dialog')?.innerText||''; return t.includes('客户端') && t.includes('执行结果') && t.includes('IP 地址'); })()")) === true
  await ev("(() => { const b=[...document.querySelectorAll('.sy-dialog .sy-btn')].find(e=>e.textContent.includes('关闭')); if(b) b.click(); return true; })()")

  // 5d) 分页
  await clickBtn('下一页')
  await sleep(400)
  const pagerWorks = (await ev("document.querySelector('.sy-pager')?.innerText.includes('2 /')")) === true

  // 6) 班组排班：四天一循环矩阵（白 A C D B / 夜 B A C D）、换班、重置、天数、导出、全中文
  await go('system/schedule', '.ss-page')
  await shot('system-schedule.png')
  const sched = await ev(`(() => {
    const t = document.body.innerText;
    const rows = [...document.querySelectorAll('.ss-table tbody tr')];
    const codes = tr => tr ? [...tr.querySelectorAll('td .ss-cell-code')].map(e => e.textContent.trim()) : [];
    return {
      title: t.includes('班组排班'),
      root: Boolean(document.querySelector('.ss-page')),
      ths: [...document.querySelectorAll('.ss-table thead th')].map(e => e.textContent.trim()),
      dayCodes: codes(rows[0]),
      nightCodes: codes(rows[1]),
      rows: rows.length,
      cycleBlocks: document.querySelectorAll('.ss-cycle-item').length,
      teams: document.querySelectorAll('.ss-team-card').length,
      statRows: document.querySelectorAll('.ss-statwrap tbody tr').length,
      statHeads: [...document.querySelectorAll('.ss-statwrap thead th')].map(e => e.textContent.trim()),
      todayCols: document.querySelectorAll('.ss-table thead th.is-today').length,
      mini: document.querySelectorAll('.ss-mini').length,
      info: document.querySelectorAll('.sy-info').length,
      english: (t.match(/[A-Za-z]{2,}/g) || []).filter(w => !['kWh','CO','tCO','IP','CSV','Chrome','Windows'].includes(w)),
      ...${common}
    };
  })()`)
  const dayCycle = sched.dayCodes.join('') === 'ACDBACDB'
  const nightCycle = sched.nightCodes.join('') === 'BACDBACD'
  const scheduleOK = sched.title && sched.root && sched.rows === 2 && sched.ths.length === 9 &&
    sched.cycleBlocks === 4 && sched.teams === 0 && sched.statRows === 4 && sched.mini === 0 &&
    sched.info === 1 && sched.todayCols === 1 && sched.english.length === 0 &&
    ['班长','在册人数','白班次数','夜班次数','合计班次','休息天数','出勤率'].every(h => sched.statHeads.includes(h)) &&
    sched.kpis === 0 && sched.statbar === 0 &&
    !sched.badNumber && sched.explain.length === 0 && sched.banned.length === 0 &&
    dayCycle && nightCycle

  // 6b) 换班弹窗 → 单元格变化、手工调整计数、操作日志联动
  await ev("(() => { const b=document.querySelector('[data-cell=\"0-day\"] .ss-cell'); if(b){ b.click(); return true; } return false; })()")
  await sleep(300)
  const schedDialog = await ev("Boolean(document.querySelector('.sy-dialog'))")
  await setVal('[data-field="team"]', 'D')
  await setVal('[data-field="reason"]', '临时替班')
  await sleep(200)
  await clickBtn('保存')
  await sleep(400)
  const cellAfter = await ev("document.querySelector('[data-cell=\"0-day\"] .ss-cell-code')?.textContent.trim() || ''")
  const adjustedText = await ev("(() => { const it=[...document.querySelectorAll('.sy-info-item')].find(e=>e.innerText.includes('手工调整')); return it ? it.innerText : ''; })()")
  const changeWorks = schedDialog && cellAfter === 'D' && adjustedText.includes('1 处') &&
    (await ev("document.body.innerText.includes('已调整')")) === true

  // 6c) 重置周期 → 回到循环模板
  await clickBtn('重置周期')
  await sleep(400)
  const resetWorks = (await ev("document.querySelector('[data-cell=\"0-day\"] .ss-cell-code')?.textContent.trim() || ''")) === 'A'

  // 6d) 排班天数切换 8 → 16 → 8
  await setVal('[data-field="days"]', '16')
  await sleep(250)
  await clickBtn('生成排班')
  await sleep(400)
  const cols16 = await ev("document.querySelectorAll('.ss-table thead th').length - 1")
  const daysWorks = cols16 === 16
  await setVal('[data-field="days"]', '8')
  await sleep(250)
  await clickBtn('生成排班')
  await sleep(300)

  // 6e) 导出排班
  await clickBtn('导出')
  await sleep(350)
  const exportWorks = (await ev("document.querySelector('.ss-toast')?.innerText.includes('排班表已导出')")) === true

  // 6f) 换班写入操作日志（跨页联动）
  await go('system/logs', '.sy-toolbar input[data-field="dateFrom"]')
  await sleep(400)
  const scheduleLogLinked = (await ev("document.body.innerText.includes('班组排班')")) === true

  // 7) 考核配置：阈值配置（保持跨页联动）
  await go('system/alarm', '.ac-page')
  await shot('system-alarm-config.png')
  const alarmCfg = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('考核配置') && !t.includes('报警管理'),
      root: Boolean(document.querySelector('.ac-page')),
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      tabs: document.querySelectorAll('.sy-tab').length,
      addPanel: Boolean(document.querySelector('.ac-add')),
      types: Array.from(document.querySelectorAll('.ac-type')).map(e => e.textContent.trim()),
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const alarmCfgOK = alarmCfg.title && alarmCfg.root && alarmCfg.heads.includes('阈值') &&
    alarmCfg.heads.includes('报警类型') && alarmCfg.heads.includes('适用范围') &&
    alarmCfg.rows > 0 && alarmCfg.tabs === 0 && !alarmCfg.addPanel &&
    alarmCfg.types.includes('能源单耗') && alarmCfg.types.includes('能耗总耗') &&
    !alarmCfg.badNumber && alarmCfg.explain.length === 0 && alarmCfg.banned.length === 0

  await clickBtn('编辑阈值')
  await sleep(300)
  const thresholdInputsWork = (await ev("document.querySelectorAll('.sy-cell-input').length")) > 0
  await clickBtn('新增规则')
  await sleep(250)
  await ev("(() => { const b=[...document.querySelectorAll('.ac-add .sy-btn')].find(e=>e.textContent.includes('保存规则')); if(b) b.click(); return true; })()")
  await sleep(400)
  const addRuleWorks = (await ev("document.querySelectorAll('.sy-table tbody tr').length")) === alarmCfg.rows + 1
  await ev("(() => { const ins=[...document.querySelectorAll('.sy-cell-input')]; ins.forEach(i=>{ i.value='999.5'; i.dispatchEvent(new Event('input',{bubbles:true})); }); return ins.length; })()")
  await sleep(500)
  await go('meter/alarm_manage', '.ea-page')
  const linked = await ev("(() => { const t = document.body.innerText; return { hasNew: t.includes('999.5'), root: Boolean(document.querySelector('.ea-page')) }; })()")
  const thresholdLinkWorks = linked.hasNew && linked.root

  // 8) 通用渲染页不得出现英文字段名（如 Id·合计、Score·合计）
  const ALLOW_EN = ['kWh', 'tCO', 'CO', 'kgce', 'tce', 'IP', 'Chrome', 'Windows', 'CSV', 'SVG', 'ECharts', 'TEU']
  const genericPages = ['dual-carbon/ledger', 'dual-carbon/emission', 'dual-carbon/decompose', 'dual-carbon/traceability', 'analysis/idle']
  const englishLabels = []
  for (const p of genericPages) {
    await go(p, '.biz')
    await sleep(400)
    const words = await ev(`(() => {
      const allow = ${JSON.stringify(ALLOW_EN)};
      const texts = [...document.querySelectorAll('.biz-kpi-label, .n-data-table-th, th')].map(e => (e.textContent || '').trim());
      const out = [];
      texts.forEach(txt => (txt.match(/[A-Za-z]{2,}/g) || []).forEach(w => { if (!allow.includes(w) && !out.includes(w)) out.push(w); }));
      return out;
    })()`)
    if (words && words.length) englishLabels.push({ page: p, words })
  }
  let ledgerText = ''
  await go('dual-carbon/ledger', '.biz')
  await sleep(350)
  ledgerText = (await ev("document.body.innerText")) || ''
  const oldEnglishGone = !/Id·合计|Score·合计|\bScore\b|\bId\b/.test(ledgerText)
  const englishClean = englishLabels.length === 0 && oldEnglishGone

  // 9) 旧路由不再渲染系统管理旧业务页
  await ev("location.hash = '#/system/report'")
  await sleep(800)
  const oldReport = await ev("document.body.innerText.includes('五类数据源') && document.querySelectorAll('.sy-page').length > 0")
  await ev("location.hash = '#/system/permission'")
  await sleep(800)
  const oldPerm = await ev("document.body.innerText.includes('分公司级角色') && document.querySelectorAll('.sy-page').length > 0")
  const oldRoutesGone = !oldReport && !oldPerm

  const r = {
    levelOK, titles,
    sysChildren, newNamesOK, oldNamesGone, onlySix,
    org, orgOK, treeBefore, treeAfter, expandWorks, addDialog, rowsAfterAdd, orgAdded, orgAddWorks,
    orgEdited, orgOffWorks, rowsAfterDel, orgDelWorks, leafConstraint,
    user, userOK, userAddWorks, pwdResetWorks, roleRows, roleFilterWorks, userDelWorks,
    coeff, coeffOK, identityRows, baselineWorks, disabledExcluded,
    kwhBefore, kwhAfter, kwhWorks, bBefore, bAfter, toBWorks, unitKwhAfter, yEditWorks,
    identityRejected, zeroYRejected, coeffRowsAfterAdd, relationText, coeffAddWorks, duplicateRejected,
    oilRows, categoryFilterWorks, coeffDelWorks, disabledId, disabledKwh, disableStopsWorks,
    negativeAmount, negativeKwh, negativeAmountWorks,
    log, logOK, totalBefore, moduleRows, moduleFilterWorks, failRows, resultFilterWorks, dateRows, dateTotal, dateFilterWorks,
    detailWorks, pagerWorks,
    sched, scheduleOK, dayCycle, nightCycle, schedDialog, cellAfter, adjustedText, changeWorks,
    resetWorks, cols16, daysWorks, exportWorks, scheduleLogLinked,
    englishLabels, oldEnglishGone, englishClean,
    alarmCfg, alarmCfgOK, thresholdInputsWork, addRuleWorks, linked, thresholdLinkWorks,
    oldReport, oldPerm, oldRoutesGone,
    errors
  }
  console.log(JSON.stringify(r, null, 1))
  const ok = levelOK && newNamesOK && oldNamesGone && onlySix &&
    orgOK && expandWorks && orgAddWorks && orgEdited && orgOffWorks && orgDelWorks && leafConstraint &&
    userOK && userAddWorks && pwdResetWorks && roleFilterWorks && userDelWorks &&
    coeffOK && kwhWorks && toBWorks && yEditWorks && identityRejected && zeroYRejected && coeffAddWorks &&
    duplicateRejected && categoryFilterWorks && coeffDelWorks && disableStopsWorks && negativeAmountWorks &&
    logOK && moduleFilterWorks && resultFilterWorks && dateFilterWorks && detailWorks && pagerWorks &&
    scheduleOK && changeWorks && resetWorks && daysWorks && exportWorks && scheduleLogLinked &&
    englishClean &&
    alarmCfgOK && thresholdInputsWork && addRuleWorks && thresholdLinkWorks &&
    oldRoutesGone && errors.length === 0
  console.log('SYSTEM_OK=' + ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
