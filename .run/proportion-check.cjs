// 能耗分析·能源占比：4 介质合并页专项验收
// 断言：4 个介质 Tab 在同一路由内切换、图表/表格/图例随介质变化、无解释/溯源文字、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const PAGE_WAIT = Number(process.env.PAGE_WAIT || 900)
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_prop_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []
const netFail = []

const TABS = ['用电分析', '用水分析', '用油分析', '用气分析']
const BANNED = ['演示', 'mock', '模拟', '样例', '原型', 'demo', '假数据', '测试数据', '仅供']
const EXPLAIN = ['数据口径沿用', '还原自', '等比换算', '重采样', '自动对接 / 人工录入', '原系统溯源', '原始路由', '截图 image', '后续还原索引']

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
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(ROOT, '.run', name), Buffer.from(r.result.data, 'base64'))
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'proportion-check')
  // 首页大屏守卫可能把 hash 回弹到 /home，重设并等待合并页渲染
  for (let i = 0; i < 90; i++) {
    await ev("if (!location.hash.includes('/analysis/proportion')) { location.hash = '#/analysis/proportion' }")
    await sleep(700)
    if (await ev("Boolean(document.querySelector('.legacy-tab'))") === true) break
  }
  await sleep(900)

  const inspect = `(() => {
    const t = document.body.innerText;
    const q = s => document.querySelectorAll(s).length;
    return {
      hash: location.hash,
      activeTab: (document.querySelector('.legacy-tab.is-active') || {}).textContent?.trim() || '',
      tabs: q('.legacy-tab'),
      canvas: q('.legacy-chart canvas'),
      rows: q('.legacy-table tbody tr'),
      legend: q('.legacy-legend li'),
      tools: q('.legacy-tools button'),
      hasToolbar: !!document.querySelector('.legacy-toolbar'),
      firstRow: (document.querySelector('.legacy-table tbody tr')?.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 140),
      topbar: q('.lp-topbar-title'),
      footnote: q('.lp-footnote, .legacy-footnote, .biz-note'),
      explain: ${JSON.stringify(EXPLAIN)}.filter(w => t.includes(w)),
      banned: ${JSON.stringify(BANNED)}.filter(w => t.includes(w)),
      hasTitle: t.includes('能源占比')
    };
  })()`

  const results = []
  for (let i = 0; i < TABS.length; i++) {
    await ev(`(() => { const b = document.querySelectorAll('.legacy-tab')[${i}]; if (b) b.click(); return true })()`)
    await sleep(PAGE_WAIT + 600)
    const r = await ev(inspect)
    const ok = r && !r.__err && r.activeTab === TABS[i] && r.tabs === 4 &&
      r.canvas >= 3 && r.rows >= 7 && r.legend >= 10 && r.tools >= 6 && r.hasToolbar &&
      r.hash === '#/analysis/proportion' && r.topbar === 0 && r.footnote === 0 &&
      r.explain.length === 0 && r.banned.length === 0
    results.push({ ok, r })
    console.log(`  ${ok ? 'OK ' : 'BAD'} tab${i}=${r && r.activeTab} hash=${r && r.hash} canvas=${r && r.canvas} rows=${r && r.rows} legend=${r && r.legend} explain=${(r && r.explain || []).join(',') || '-'} firstRow=${r && r.firstRow}`)
  }

  const distinctRows = new Set(results.map(x => x.r && x.r.firstRow)).size
  await shot('proportion-page.png')
  const allOK = results.every(x => x.ok) && distinctRows >= 3 && errors.length === 0 && netFail.length === 0
  console.log('distinctRows=', distinctRows, 'hasTitle=', results[0] && results[0].r && results[0].r.hasTitle,
    'errors=', errors.length, 'netFail=', netFail.length)
  if (errors.length) console.log('errors=', errors.slice(0, 5).join(' | '))
  console.log(allOK ? 'PROPORTION_OK=true' : 'PROPORTION_OK=false')
  try { chrome.kill() } catch (e) {}
  process.exit(allOK ? 0 : 1)
}
main().catch(e => { console.error('FAIL', e.message); console.log('PROPORTION_OK=false'); process.exit(1) })
