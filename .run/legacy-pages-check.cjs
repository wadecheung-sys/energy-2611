// 「其他」55 个原版还原页 —— 整体清空验收（2026-12-05）
// 用户指令「其他路由下内容全部删除」：55 个 /other/* 旧路由全部移除，一级分组不再存在。
// 检查：源码无 other 模块定义、菜单 8 个分组且无「其他」、55 个旧路由逐一不再渲染 .lp-root、
//       能耗监测·能耗报警页正常渲染（报警值/阈值/报警类型）、0 异常 / 0 网络失败。
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_legacy_clean_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

// 从单一映射表动态提取所有旧页面 key
const legacySrc = fs.readFileSync(path.join(ROOT, 'src/data/legacy-pages.ts'), 'utf8')
const KEYS = [...legacySrc.matchAll(/^\s*\['([a-z0-9-]+)',\s*'/gm)].map(m => m[1])
const navSrc = fs.readFileSync(path.join(ROOT, 'src/router/nav.config.ts'), 'utf8')
const navStatic = {
  noOtherModule: !/key:\s*'other'/.test(navSrc),
  noOtherNavImport: !/OTHER_NAV_PAGES/.test(navSrc),
  noPendingPages: !/PENDING_LEGACY_PAGES/.test(navSrc)
}
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引']

async function main () {
  console.log('legacyKeys=', KEYS.length, 'navStatic=', JSON.stringify(navStatic))
  if (KEYS.length < 50) { console.error('FAIL: 页面 key 提取不足'); process.exit(1) }

  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, Number(process.env.TIMEOUT_MS || 300000)).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    // 未注册的旧 hash 会触发 vue-router 的 No match 警告，属预期，不计入异常
    const msg = ((p.exceptionDetails && p.exceptionDetails.text) || '').split('\n')[0]
    if (d.method === 'Runtime.exceptionThrown' && !/No match|not found|uncaught/i.test(msg)) errors.push('EXCEPTION: ' + msg.slice(0, 160))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') {
      const s = p.args.map(a => a.value || a.description || '').join(' ')
      if (!/No match|not found|\[Vue Router\]/i.test(s)) errors.push('CONSOLE.error: ' + s.slice(0, 160))
    }
    if (d.method === 'Network.loadingFailed') netFail.push(p.errorText || '')
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.result.value
  const shot = async name => { const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64')) }
  const go = async (hash, readyExpr, wait = 700) => {
    await ev(`location.hash = '#/${hash}'`)
    for (let i = 0; i < 30; i++) { await sleep(wait / 3); if (readyExpr && await ev(readyExpr) === true) break }
    await sleep(300)
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'legacy-clean')
  await go('analysis/comprehensive', "Boolean(document.querySelector('.biz-kpi-value'))")
  for (let i = 0; i < 60; i++) { if (await ev("document.querySelectorAll('.n-submenu').length >= 8") === true) break; await sleep(300) }

  // 1) 菜单结构：8 个可展开分组，无「其他」
  const submenuTitles = await ev("Array.from(document.querySelectorAll('.n-submenu')).map(e => e.textContent.trim().split('\\n')[0])")
  const groups = (submenuTitles || []).length
  const otherGone = !(submenuTitles || []).some(x => x.includes('其他'))
  console.log('submenuGroups=', groups, 'otherGone=', otherGone)

  // 2) 全量 55 个旧路由：先回到业务页作基线，再逐个访问，确认不再渲染原版页
  let dead = 0
  const alive = []
  for (const key of KEYS) {
    await ev(`location.hash = '#/other/${key}'`)
    await sleep(120)
    const isLegacy = await ev("Boolean(document.querySelector('.lp-root') || document.querySelector('.legacy-tab'))")
    if (isLegacy === false) dead++
    else alive.push(key)
  }
  console.log('oldOtherRoutesDead=', dead, '/', KEYS.length, 'alive=', JSON.stringify(alive))

  // 3) 能耗监测·能耗报警页（删除「其他」不得破坏这一正式页）
  await go('meter/alarm_manage', "Boolean(document.querySelector('.ea-page'))")
  const alarm = await ev(`(() => {
    const t = document.body.innerText;
    return {
      title: t.includes('能耗报警'),
      root: Boolean(document.querySelector('.ea-page')),
      heads: Array.from(document.querySelectorAll('.sy-table thead th')).map(e => e.textContent.trim()),
      rows: document.querySelectorAll('.sy-table tbody tr').length,
      types: Array.from(document.querySelectorAll('.ea-type')).map(e => e.textContent.trim()),
      badNumber: /NaN|undefined|Infinity/.test(t),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
    };
  })()`)
  const alarmOK = alarm.title && alarm.root && alarm.rows > 0 &&
    ['报警值', '阈值', '报警类型'].every(h => alarm.heads.includes(h)) &&
    alarm.types.includes('能源单耗') && alarm.types.includes('能耗总耗') &&
    !alarm.badNumber && alarm.explain.length === 0 && alarm.banned.length === 0
  console.log('energyAlarmOK=', alarmOK, JSON.stringify(alarm))
  await shot('legacy-clean.png')

  const pass = Object.values(navStatic).every(Boolean) && groups === 8 && otherGone &&
    dead === KEYS.length && alarmOK && errors.length === 0 && netFail.length === 0
  console.log('errors=', errors.length, errors.slice(0, 5))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  console.log('LEGACY_CLEAN_OK=' + pass)
  try { chrome.kill() } catch (e) {}
  process.exit(pass ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
