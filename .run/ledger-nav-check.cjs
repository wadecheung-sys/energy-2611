// 导航结构验收：一级 10 项、数据监测 1 个二级、数据台账 6 个新二级、6 个旧页归「其他」且原版内容不丢、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PAGE_WAIT = Number(process.env.PAGE_WAIT || 700)
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_ledger_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

const NEW_PAGES = [
  ['collection/gasoline', '汽油数据'],
  ['collection/diesel', '柴油数据'],
  ['collection/electricity', '电耗数据'],
  ['collection/wateruse', '水耗数据'],
  ['collection/workload', '作业量数据'],
  ['collection/greenpower', '绿电购电']
]
const MONITOR_PAGES = [
  ['monitor/meters', '水电油气能源采集']
]
/** 随「其他」整体清空而删除的 6 个旧采集路由：应从菜单消失且不再可访问 */
const REMOVED_PAGES = [
  ['collection/water', '水实时采集'],
  ['collection/electric', '电实时采集'],
  ['collection/oil', '油实时采集'],
  ['collection/gas', '气实时采集'],
  ['collection/production', '生产数据采集（吞吐量）'],
  ['collection/meters', '重点能耗设备实时电表数']
]
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
const OLD_NAMES = ['能源采集', '数据采集', '电水表检测功能']

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, Number(process.env.TIMEOUT_MS || 240000)).unref()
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
  const go = async (hash, readyExpr) => {
    await ev(`location.hash = '#${hash}'`)
    await sleep(PAGE_WAIT)
    for (let i = 0; i < 30; i++) {
      if (readyExpr && await ev(readyExpr) === true) break
      await ev(`if (!location.hash.includes('/${hash.split('/').slice(-1)[0]}')) { location.hash = '#${hash}' }`)
      await sleep(300)
    }
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'ledger-nav-check')
  // 首页为全屏大屏，切到后台业务页让菜单渲染
  await ev("location.hash = '#/analysis/comprehensive'")
  for (let i = 0; i < 60; i++) {
    if (await ev("document.querySelectorAll('.n-submenu').length >= 8 && Boolean(document.querySelector('.biz-kpi-value'))") === true) break
    await sleep(300)
  }

  const firstLevel = await ev("Array.from(document.querySelectorAll('.n-menu-item-content, .n-submenu')).map(e => e.textContent.trim().split('\\n')[0]).filter(Boolean)")
  const menuAll = await ev("document.body.innerText")
  const submenuGroups = await ev("document.querySelectorAll('.n-submenu').length")
  const lastTwo = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e => e.textContent.trim().split('\\n')[0]).slice(-2).join(' | ')")
  const firstLevelNames = ['首页驾驶舱', '数据监测', '数据台账', '能耗分析', '能耗监测', '双碳管理', '能耗报表', '节能分析', '系统管理']
  const levelOK = firstLevelNames.every(n => menuAll.includes(n))
  // 一级顺序：.n-submenu 头部标题按 DOM 顺序排列，判断数据监测在数据台账之前
  const submenuTitles = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e => e.textContent.trim().split('\\n')[0])")
  const monitorBeforeLedger = (() => {
    const m = (submenuTitles || []).findIndex(x => x.includes('数据监测'));
    const l = (submenuTitles || []).findIndex(x => x.includes('数据台账'));
    return m > -1 && l > -1 && m < l;
  })()
  const oldRemoved = OLD_NAMES.every(n => !menuAll.includes(n))

  // 子菜单是懒渲染：逐个展开目标分组后读取其全部子项，累积成挂载清单
  let menuDom = ''
  for (const group of ['数据监测', '数据台账']) {
    await ev(`(() => {
      const heads = Array.from(document.querySelectorAll('.n-menu-item-content'));
      const h = heads.find(e => (e.textContent || '').trim().includes('${group}'));
      if (h) h.click();
      return Boolean(h);
    })()`)
    await sleep(500)
    menuDom += await ev(`(() => {
      const subs = Array.from(document.querySelectorAll('.n-submenu'));
      const s = subs.find(e => (e.textContent || '').includes('${group}'));
      return s ? Array.from(s.querySelectorAll('.n-menu-item-content')).map(e => (e.textContent || '').trim()).join(' | ') : '';
    })()`) + ' | '
  }
  // 子菜单默认折叠，innerText 读不到；用含隐藏节点的 DOM 文本判断挂载关系
  const newSubOK = NEW_PAGES.every(([, title]) => menuDom.includes(title))
  const monitorSubOK = MONITOR_PAGES.every(([, title]) => menuDom.includes(title))
  // 「其他」已整体清空：一级分组清单不含「其他」，6 个旧采集页从菜单中消失
  const otherModuleGone = !(submenuTitles || []).some(x => x.includes('其他'))
  const removedFromMenu = REMOVED_PAGES.every(([, title]) => !menuAll.includes(title))
  console.log('submenuGroups=', submenuGroups, 'lastTwo=', lastTwo)
  console.log('level9OK=', levelOK, 'monitorBeforeLedger=', monitorBeforeLedger, 'oldNamesRemoved=', oldRemoved, 'ledgerTitle=', menuAll.includes('数据台账'))
  console.log('newSubmenu6=', newSubOK, 'monitorSubmenu=', monitorSubOK, 'otherModuleGone=', otherModuleGone, 'removedFromMenu=', removedFromMenu)

  // 5 个新二级页可达且标题正确
  let newOK = 0
  for (const [hash, title] of NEW_PAGES) {
    await go(`/${hash}`, `document.body.innerText.includes('${title}') && Boolean(document.querySelector('.card-wrapper'))`)
    const txt = await ev('document.body.innerText')
    const banned = BANNED.filter(w => txt.includes(w))
    const ok = txt.includes(title) && banned.length === 0
    if (ok) newOK++
    else console.log('  NEW BAD', hash, 'title=', txt.includes(title), 'banned=', banned.join(','))
  }
  console.log('newPagesOK=', newOK + '/' + NEW_PAGES.length)

  // 数据监测样板页：设备表计读数（表底数/倍率/用量）+ 4 介质 Tab + 常驻合计栏
  let monitorOK = 0
  for (const [hash, title] of MONITOR_PAGES) {
    await go(`/${hash}`, "Boolean(document.querySelector('.monitor-page .mp-table tbody tr'))")
    const r = await ev(`(() => {
      const root = document.querySelector('.monitor-page');
      if (!root) return { root: 0 };
      const txt = root.innerText || '';
      const banned = ${JSON.stringify(BANNED)}.filter(w => txt.includes(w));
      return {
        root: 1,
        title: txt.includes('${title}') ? 1 : 0,
        tabs: root.querySelectorAll('.mp-tab').length,
        rows: root.querySelectorAll('.mp-table tbody tr').length,
        head: root.querySelectorAll('.mp-table thead th').length,
        kpi: root.querySelectorAll('.mp-kpi').length,
        stat: root.querySelector('.mp-statbar') ? 1 : 0,
        baseReading: txt.includes('上期表底数') && txt.includes('本期表底数') && txt.includes('倍率') && txt.includes('结算用量') ? 1 : 0,
        banned
      };
    })()`)
    const ok = r && !r.__err && r.root === 1 && r.title === 1 && r.tabs === 4 && r.rows > 0 &&
      r.head >= 10 && r.kpi === 4 && r.stat === 1 && r.baseReading === 1 && r.banned.length === 0
    if (ok) monitorOK++
    else console.log('  MONITOR BAD', hash, JSON.stringify(r))
  }
  console.log('monitorPagesOK=', monitorOK + '/' + MONITOR_PAGES.length)

  // 6 个旧采集路由已删除：访问后不再渲染原版页（.lp-root / .legacy-tab）
  let removedRouteOK = 0
  for (const [hash, title] of REMOVED_PAGES) {
    await go(`/${hash}`, 'true')
    const txt = await ev('document.body.innerText')
    const legacyRoot = await ev("Boolean(document.querySelector('.lp-root') || document.querySelector('.legacy-tab'))")
    const ok = !legacyRoot && !txt.includes(title)
    if (ok) removedRouteOK++
    else console.log('  REMOVED BAD', hash, 'legacyRoot=', legacyRoot, 'titleHit=', txt.includes(title))
  }
  console.log('removedRoutesOK=', removedRouteOK + '/' + REMOVED_PAGES.length)

  const pass = levelOK && monitorBeforeLedger && oldRemoved && newSubOK && monitorSubOK && otherModuleGone && removedFromMenu && submenuGroups === 8 &&
    newOK === NEW_PAGES.length && monitorOK === MONITOR_PAGES.length && removedRouteOK === REMOVED_PAGES.length && errors.length === 0 && netFail.length === 0
  console.log('errors=', errors.length, errors.slice(0, 4))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  console.log('LEDGER_NAV_OK=', pass)
  try { chrome.kill() } catch (e) {}
  process.exit(pass ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e); process.exit(1) })
