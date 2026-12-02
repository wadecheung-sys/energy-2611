// 布局对比：默认版 / 顶栏对调版 / 独立码头底图；输出截图与几何探针
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SCREEN_URL || 'http://127.0.0.1:8200/'
const FILE_URL = 'file:///E:/otherProject/energy_2612_v4/.run/portBaseMap.preview.html'
const port = 9800 + Math.floor(Math.random() * 80)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_cmp_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1920,1080', '--remote-debugging-port=' + port,
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } process.exit(2) }, 150000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, 2).join(' | ').slice(0, 200)) }
    if (d.method === 'Network.loadingFailed') errors.push('NET.fail: ' + (p.errorText || ''))
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    return r.result && r.result.result ? r.result.result.value : null
  }
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' })
    if (r.result && r.result.data) fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64'))
  }
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')

  const targets = [
    { name: 'screen_layout_normal.png', url: BASE, wait: 12000, w: 1920, h: 1080, probe: true },
    { name: 'screen_layout_swap.png', url: BASE + (BASE.includes('?') ? '&' : '?') + 'swap=1', wait: 12000, w: 1920, h: 1080, probe: true },
    { name: 'port_base_map.png', url: FILE_URL, wait: 1600, w: 1000, h: 600, probe: false }
  ]

  for (const t of targets) {
    await send('Emulation.setDeviceMetricsOverride', { width: t.w, height: t.h, deviceScaleFactor: 1, mobile: false })
    await send('Page.navigate', { url: t.url })
    await sleep(t.wait)
    await shot(t.name)
    if (t.probe) {
      const info = await ev(`(function(){
        function rect(e){ if(!e) return null; var r=e.getBoundingClientRect(); return {y:+r.y.toFixed(1),h:+r.height.toFixed(1),bottom:+r.bottom.toFixed(1)}; }
        function col(sel){ var c=document.querySelector(sel); if(!c) return null;
          return Array.from(c.children).map(function(k){ var b=k.querySelector('.itemBody'); return {name:b?(b.getAttribute('data-module-id')||''):'', rect:rect(k), canvas:k.querySelectorAll('canvas').length}; }); }
        return {
          left: col('.homeMainl'), right: col('.homeMainr'),
          mapPaths: document.querySelectorAll('.region-svg path').length,
          mapMarkers: document.querySelectorAll('.map-marker').length,
          mapPlaces: document.querySelectorAll('.place-label').length,
          portSvg: !!document.querySelector('.port-base, .region-svg svg'),
          period: (document.querySelector('.period-btn.active')||{}).innerText||'',
          hasMapWarning: /地图资源未加载/.test(document.body.innerText)
        };
      })()`)
      console.log('=== ' + t.name + ' ===')
      console.log(JSON.stringify(info, null, 1))
    } else {
      console.log('=== ' + t.name + ' === saved (1000x600)')
    }
  }
  console.log('=== errors ===', JSON.stringify(errors))
  ws.close(); try { chrome.kill() } catch (e) { }
  process.exit(0)
}
main().catch(e => { console.error('ERR', e); process.exit(1) })
