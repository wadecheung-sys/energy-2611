// 能源采集（原系统「用电分析」页）还原验收：4 介质 tab、筛选、饼图+表格+双同比图、下载/打印、周期联动、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9726/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PAGE_WAIT = Number(process.env.PAGE_WAIT || 2200)
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_legacy_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

const MEDIA = [
  ['collection/electric', '电实时采集', '用电分析', '当月用电量(kWh)'],
  ['collection/water', '水实时采集', '用水分析', '当月用水量(t)'],
  ['collection/oil', '油实时采集', '用油分析', '当月用油量(L)'],
  ['collection/gas', '气实时采集', '用气分析', '当月用气量(m³)']
]
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']

async function main () {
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
  const go = async hash => {
    await ev(`location.hash = '#${hash}'`)
    await sleep(PAGE_WAIT)
    // Pages 懒加载较慢：等原版页面主体渲染后再断言
    for (let i = 0; i < 40; i++) {
      if (await ev("Boolean(document.querySelector('.legacy-tab'))") === true) break
      await sleep(700)
    }
  }
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(ROOT, '.run', name), Buffer.from(r.result.data, 'base64'))
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'collection-legacy-check')
  // 首页是全屏大屏；Pages 冷启动时守卫可能把 hash 回弹到 /home，需重设并等原版页渲染
  for (let i = 0; i < 90; i++) {
    await ev("if (!location.hash.includes('/collection/electric')) { location.hash = '#/collection/electric' }")
    await sleep(700)
    if (await ev("Boolean(document.querySelector('.legacy-tab'))") === true) break
  }
  await sleep(900)

  let okCount = 0
  for (const [hash, title, tab, amountLabel] of MEDIA) {
    await go('/' + hash)
    const r = await ev(`(() => {
      const t = document.body.innerText;
      return {
        title: t.includes(${JSON.stringify(title)}),
        tab: document.querySelector('.legacy-tab.is-active')?.textContent.trim() || '',
        tabs: document.querySelectorAll('.legacy-tab').length,
        canvas: document.querySelectorAll('.legacy-chart canvas').length,
        rows: document.querySelectorAll('.legacy-table tbody tr').length,
        amountLabel: t.includes(${JSON.stringify(amountLabel)}),
        legend: document.querySelectorAll('.legacy-legend li').length,
        tools: document.querySelectorAll('.legacy-tools button').length,
        hasToolbar: !!document.querySelector('.legacy-toolbar'),
        note: t.includes('数据口径沿用既有业务层'),
        banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w))
      };
    })()`)
    const ok = r.title && r.tab === tab && r.tabs === 4 && r.canvas >= 3 && r.rows >= 7 &&
      r.amountLabel && r.legend >= 10 && r.tools >= 6 && r.hasToolbar && r.note && r.banned.length === 0
    if (ok) okCount++
    console.log(`  ${ok ? 'OK ' : 'BAD'} ${hash.padEnd(22)} tab=${r.tab} canvas=${r.canvas} rows=${r.rows} legend=${r.legend} tools=${r.tools} label=${r.amountLabel} note=${r.note} banned=${r.banned.join(',') || '-'}`)
    if (hash === 'collection/electric') await shot('collection-legacy-electric.png')
  }
  console.log('legacyMediaOK=', okCount, '/', MEDIA.length)

  // 日/月/年切换：图表指纹变化，且日期控件同步
  await go('/collection/electric')
  const before = await ev("document.querySelectorAll('.legacy-chart canvas')[1]?.toDataURL().slice(0,140)")
  await ev("[...document.querySelectorAll('.legacy-segment-btn')].find(e=>e.textContent.trim()==='年')?.click()")
  await sleep(1400)
  const after = await ev("document.querySelectorAll('.legacy-chart canvas')[1]?.toDataURL().slice(0,140)")
  const yearDate = await ev("document.querySelector('.legacy-input')?.value")
  console.log('periodSwitchChanged=', before !== after, 'yearDate=', yearDate)
  await shot('collection-legacy-year.png')

  // 介质 tab 点击切换路由
  await ev("[...document.querySelectorAll('.legacy-tab')].find(e=>e.textContent.trim()==='用油分析')?.click()")
  await sleep(1400)
  const tabSwitch = await ev("location.hash.includes('/collection/oil')")
  console.log('mediumTabSwitch=', tabSwitch)

  // 查询按钮可用
  await ev("document.querySelector('.legacy-query')?.click()")
  await sleep(500)
  const queried = await ev("Boolean(document.querySelector('.legacy-toast'))")
  console.log('queryFeedback=', queried)

  console.log('errors=', errors.length, errors.slice(0, 5))
  console.log('netFail=', netFail.length, netFail.slice(0, 3))
  const ok = okCount === MEDIA.length && before !== after && yearDate === '2020' && tabSwitch && queried && !errors.length && !netFail.length
  console.log('LEGACY_OK=', ok)
  try { chrome.kill() } catch (e) {}
  process.exit(ok ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
