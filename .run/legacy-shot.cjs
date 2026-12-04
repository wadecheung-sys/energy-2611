// 单页稳定截图：对仍保留原版版式的正式页截图（「其他」55 页已整体删除）
// 用法：SHOT_PAGES=meter/alarm_manage,analysis/proportion node .run/legacy-shot.cjs
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const ensureLogin = require('./login-helper.cjs')

const ROOT = path.resolve(__dirname, '..')
const URL = process.env.APP_URL || 'http://127.0.0.1:9725/'
const PAGES = (process.env.SHOT_PAGES || 'meter/alarm_manage,analysis/proportion').split(',')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_lshot_'))
const get = u => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, s => { let b = ''; s.on('data', d => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = ms => new Promise(r => setTimeout(r, ms))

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
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) } }
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async expression => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    return r.result && r.result.exceptionDetails ? { __err: r.result.exceptionDetails.text } : r.result.result.value
  }
  const shot = async name => {
    const r = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
    fs.writeFileSync(path.join(ROOT, '.run', name), Buffer.from(r.result.data, 'base64'))
  }

  await send('Page.enable'); await send('Runtime.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await ensureLogin(ev, sleep, 'legacy-shot')

  for (const hash of PAGES) {
    await ev(`location.hash = '#/${hash}'`)
    for (let i = 0; i < 40; i++) {
      if (await ev("Boolean(document.querySelector('.lp-root') || document.querySelector('.legacy-tab'))") === true) break
      await sleep(400)
    }
    await sleep(1800)
    const name = `legacy-final-${hash.replace(/\//g, '-')}.png`
    await shot(name)
    const info = await ev(`(() => ({ root: document.querySelectorAll('.lp-root').length, canvas: document.querySelectorAll('.legacy-chart canvas').length, rows: document.querySelectorAll('.legacy-table tbody tr').length }))()`)
    console.log('shot', hash, name, JSON.stringify(info))
  }
  try { chrome.kill() } catch (e) {}
  process.exit(0)
}
main().catch(e => { console.error('FAIL', e.message); process.exit(1) })
