// KPI 图标语义替换验收：4 卡图标齐全、综合能耗=火焰、等效植树=松树、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.SCREEN_URL || 'http://127.0.0.1:8200/'
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_kpi_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))
const errors = []

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port, 'about:blank'],
    { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, Number(process.env.TIMEOUT_MS || 120000)).unref()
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
    if (d.method === 'Network.loadingFailed') errors.push('NET.fail: ' + (p.errorText || ''))
  }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }
    return r.result.result.value
  }
  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  // 轮询等待 KPI 卡 lottie 渲染（线上 Pages 素材加载慢，默认最多 30s，可用 WAIT_MS 调大）
  const WAIT_MS = Number(process.env.WAIT_MS || 30000)
  let ready = false
  for (let i = 0; i < Math.ceil(WAIT_MS / 1000) && !ready; i++) {
    await sleep(1000)
    try { ready = await ev("Boolean(document.querySelector('.homeMainTop .item .lottieIconMain svg'))") } catch (e) {}
  }
  await sleep(2000)

  const info = await ev(`(() => {
    const items = [...document.querySelectorAll('.homeMainTop .item')];
    return items.map(it => {
      const svg = it.querySelector('.lottieIconMain svg');
      const ds = svg ? [...svg.querySelectorAll('path')].map(p => p.getAttribute('d') || '').join('') : '';
      return {
        name: (it.querySelector('.itemRightName span') || {}).textContent || '',
        value: (it.querySelector('.itemRightNum') || {}).textContent || '',
        svg: !!svg,
        paths: svg ? svg.querySelectorAll('path').length : 0,
        fp: ds.slice(0, 90)
      };
    });
  })()`)

  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  fs.writeFileSync(path.join(ROOT, '.run/kpi_after_full.png'), Buffer.from(shot.result.data, 'base64'))

  console.log('items=', info.length)
  info.forEach((x, i) => console.log(`  [${i}] ${x.name} | ${x.value.trim()} | svg=${x.svg} paths=${x.paths} fp=${x.fp.slice(0, 42)}`))
  console.log('icon1_vs_icon4_different=', !!(info[0] && info[3] && info[0].fp !== info[3].fp))
  console.log('errors=', errors.length, errors.slice(0, 3))
  try { chrome.kill() } catch (e) {}
  ws.close()
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
