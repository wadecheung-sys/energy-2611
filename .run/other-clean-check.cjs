// 「其他」收纳桶整体清空专项验收（2026-12-05）
// 静态：nav.config.ts 不再含 other 模块 / OTHER_NAV_PAGES / PENDING_LEGACY_PAGES
// 动态：一级 9 项（8 个可展开分组）、无「其他」分组、旧路由不再渲染原版页、
//       能耗监测·能耗报警页正常渲染、能源占比 4 介质合并页仍在、无禁用词/NaN、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C://Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_other_clean_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

// 源码静态断言：单一数据源里「其他」相关定义已清除
const navSrc = fs.readFileSync(path.join(ROOT, 'src/router/nav.config.ts'), 'utf8')
const navStatic = {
  noOtherModule: !/key:\s*'other'/.test(navSrc),
  noOtherNavImport: !/OTHER_NAV_PAGES/.test(navSrc),
  noPendingPages: !/PENDING_LEGACY_PAGES/.test(navSrc)
}
// 旧路由清单：55 个原版还原页 + 6 个迁入旧采集页
const legacySrc = fs.readFileSync(path.join(ROOT, 'src/data/legacy-pages.ts'), 'utf8')
const OTHER_KEYS = [...legacySrc.matchAll(/^\s*\['([a-z0-9-]+)',\s*'/gm)].map(m => m[1])
const OLD_COLLECTION = ['water', 'electric', 'oil', 'gas', 'production', 'meters']
const OLD_TITLES = ['水实时采集', '电实时采集', '油实时采集', '气实时采集', '生产数据采集（吞吐量）', '重点能耗设备实时电表数']
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供', '后续还原索引']
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image']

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
    if (d.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + ((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 160))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 160))
    if (d.method === 'Network.loadingFailed') netFail.push(p.errorText || '')
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64')) }
  const go = async (hash, readyExpr, wait = 900) => {
    await ev(`location.hash = '#/${hash}'`)
    for (let i = 0; i < 40; i++) { await sleep(wait / 3); if (readyExpr && await ev(readyExpr) === true) break }
    await sleep(400)
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'other-clean')
  await go('analysis/comprehensive', "Boolean(document.querySelector('.biz-kpi-value'))")
  for (let i = 0; i < 60; i++) {
    if (await ev("document.querySelectorAll('.n-submenu').length >= 8") === true) break
    await sleep(300)
  }

  // 1) 一级结构：9 项（首页驾驶舱单级 + 8 个可展开分组），「其他」消失
  const submenuTitles = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e => e.textContent.trim().split('\\n')[0])")
  const groups = (submenuTitles || []).length
  const otherGone = !(submenuTitles || []).some(x => x.includes('其他'))
  const bodyText = await ev('document.body.innerText')
  const firstLevel = ['首页驾驶舱', '数据监测', '数据台账', '能耗分析', '能耗监测', '双碳管理', '能耗报表', '节能分析', '系统管理']
  const levelOK = groups === 8 && otherGone && firstLevel.every(n => bodyText.includes(n))
  const oldTitlesGone = OLD_TITLES.every(n => !bodyText.includes(n))
  const legacyNamesGone = !/公司用能|用电分析|后续还原索引/.test(bodyText)
  console.log('groups=', groups, 'otherGone=', otherGone, 'levelOK=', levelOK, 'oldTitlesGone=', oldTitlesGone, 'legacyNamesGone=', legacyNamesGone)
  console.log('submenuTitles=', JSON.stringify(submenuTitles))

  // 2) 旧路由不再渲染原版页：抽样 /other/* 与 6 个 /collection/* 旧采集路由
  const sampleOther = OTHER_KEYS.filter((_, i) => i % 7 === 0).slice(0, 9)
  let deadRoutes = 0
  for (const key of sampleOther) {
    await go(`other/${key}`, 'true', 260)
    const isLegacy = await ev("Boolean(document.querySelector('.lp-root') || document.querySelector('.legacy-tab'))")
    if (isLegacy === false) deadRoutes++
    else console.log('  OTHER ALIVE', key)
  }
  for (const key of OLD_COLLECTION) {
    await go(`collection/${key}`, 'true', 260)
    const isLegacy = await ev("Boolean(document.querySelector('.lp-root') || document.querySelector('.legacy-tab'))")
    if (isLegacy === false) deadRoutes++
    else console.log('  COLLECTION ALIVE', key)
  }
  const allOldRoutesDead = deadRoutes === sampleOther.length + OLD_COLLECTION.length
  console.log('otherKeys=', OTHER_KEYS.length, 'sampled=', sampleOther.length, 'deadRoutes=', deadRoutes, 'allOldRoutesDead=', allOldRoutesDead)

  // 3) 能耗监测·能耗报警页正常渲染（删除「其他」不应破坏这一正式页）
  await go('meter/alarm_manage', "Boolean(document.querySelector('.ea-page'))")
  const alarm = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('能耗报警'),
      root: Boolean(document.querySelector('.ea-page')),
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      types: Array.from(document.querySelectorAll('.ea-type')).map(e => e.textContent.trim()),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w)),
      bad: /NaN|undefined|Infinity/.test(t)
    };
  })()`)
  const alarmOK = alarm.title && alarm.root && alarm.rows > 0 &&
    ['报警值', '阈值', '报警类型'].every(h => alarm.heads.includes(h)) &&
    alarm.types.includes('能源单耗') && alarm.types.includes('能耗总耗') &&
    alarm.explain.length === 0 && alarm.banned.length === 0 && !alarm.bad
  console.log('energyAlarmOK=', alarmOK, JSON.stringify(alarm))

  // 4) 能源占比 4 介质合并页仍在（原「用电/用水/用油/用气分析」材料已并入此正式页）
  await go('analysis/proportion', "Boolean(document.querySelector('.legacy-tab'))")
  const proportion = await ev(`(() => {
    const t = document.body.innerText;
    return {
      tabs: document.querySelectorAll('.legacy-tab').length,
      title: t.includes('能源占比'),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const proportionOK = proportion.tabs === 4 && proportion.title && proportion.explain.length === 0 && proportion.banned.length === 0
  console.log('proportionOK=', proportionOK, JSON.stringify(proportion))

  await shot('other-clean.png')

  const pass = Object.values(navStatic).every(Boolean) && levelOK && oldTitlesGone && legacyNamesGone &&
    allOldRoutesDead && alarmOK && proportionOK && errors.length === 0 && netFail.length === 0
  console.log('navStatic=', JSON.stringify(navStatic))
  console.log('errors=', errors.length, errors.slice(0, 5))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  console.log('OTHER_CLEAN_OK=' + pass)
  try { chrome.kill() } catch (e) {}
  process.exit(pass ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
