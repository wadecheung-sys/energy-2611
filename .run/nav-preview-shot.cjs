// 导航结构确认预览页验收：菜单齐全、展开/切换交互、深色呈现、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const FILE = 'file:///' + path.join(ROOT, '.run/nav-preview.html').replace(/\\/g, '/')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_nav_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, 120000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = m => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') errors.push('EXCEPTION: ' + ((p.exceptionDetails.exception && p.exceptionDetails.exception.description) || p.exceptionDetails.text || '').split('\n')[0].slice(0, 200))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 200))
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
  await send('Page.navigate', { url: FILE })
  await sleep(2200)
  await shot('nav-preview-initial.png')

  const groups = await ev("document.querySelectorAll('[data-group]').length")
  const fullTreeRows = await ev("document.querySelectorAll('.nav-row').length")
  const subs = await ev("document.querySelectorAll('[data-page]').length")
  const dark = await ev("getComputedStyle(document.body).backgroundColor")
  const title = await ev("document.querySelector('.brand-name').textContent")
  console.log('menuGroups=', groups, 'pageItems=', subs, 'fullTreeRows=', fullTreeRows, 'bg=', dark, 'brand=', title)

  // 展开第一个模块并切到「绿电模块」
  await ev("select('dashboard_green')")
  await sleep(350)
  const activeText = await ev("document.querySelector('.content .page-title').textContent")
  const crumb = await ev("document.getElementById('crumb-current').textContent")
  console.log('afterSelect=', activeText, '| crumb=', crumb)
  await shot('nav-preview-detail.png')

  // 切到「其他」下的索引页
  await ev("select('other_company-energy')")
  await sleep(350)
  const tags = await ev("document.querySelectorAll('.tags .tag').length")
  console.log('otherIndexTags=', tags)
  await shot('nav-preview-other.png')

  // 回到首页主视图
  await ev("select('home')")
  await sleep(350)
  const kpis = await ev("Array.from(document.querySelectorAll('.kpi-num')).map(e=>e.textContent).join(',')")
  console.log('homeKpi=', kpis)
  await shot('nav-preview-home.png')

  console.log('errors=', errors.length, errors.slice(0, 5))
  try { chrome.kill() } catch (e) {}
  process.exit(errors.length ? 1 : 0)
}
main().catch(e => { console.error('FAIL', e); process.exit(1) })
