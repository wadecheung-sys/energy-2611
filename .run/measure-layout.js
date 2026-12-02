// 量测大屏三栏各窗格的实际几何位置，判断左右是否等高/对齐
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL = process.env.SCREEN_URL || 'http://127.0.0.1:8200/'
const port = 9900 + Math.floor(Math.random() * 90)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_measure_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port,
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } process.exit(2) }, 90000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id) }
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    return r.result && r.result.result ? r.result.result.value : null
  }
  await send('Runtime.enable'); await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await sleep(9000)

  const out = await ev(`(function(){
    function rect(e){ if(!e) return null; var r=e.getBoundingClientRect(); return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),bottom:+r.bottom.toFixed(1)}; }
    function col(sel){ var c=document.querySelector(sel); if(!c) return {sel:sel,missing:true};
      var kids=Array.from(c.children).map(function(k){return {cls:k.className, name:(k.querySelector('.itemBody')||{}).getAttribute?((k.querySelector('.itemBody')||{}).getAttribute('data-module-id')||''):'', rect:rect(k)};});
      return {sel:sel, col:rect(c), kids:kids}; }
    return {
      vp:{w:innerWidth,h:innerHeight},
      main: rect(document.querySelector('.homeMain')),
      l: col('.homeMainl'),
      c: col('.homeMainc'),
      r: col('.homeMainr'),
      // 面板内 .itemBody 的真实高度（内容盒子）
      bodies: Array.from(document.querySelectorAll('.itemBody')).map(function(b){ return {name:b.getAttribute('data-module-id')||'', rect:rect(b)}; })
    };
  })()`)
  console.log(JSON.stringify(out, null, 2))
  ws.close(); try { chrome.kill() } catch (e) { }
  process.exit(0)
}
main().catch(e => { console.error('ERR', e); process.exit(1) })
