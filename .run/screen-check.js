// 独立模板大屏验收：面板齐全、地图标记点、日月年联动、点击弹窗、0 异常
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL = process.env.SCREEN_URL || 'http://127.0.0.1:8200/'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_scr_'))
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
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 200))
    if (d.method === 'Network.loadingFailed') errors.push('NET.fail: ' + (p.errorText || ''))
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text }
    return r.result.result.value
  }
  const shot = async (name) => {
    const r = await send('Page.captureScreenshot', { format: 'png' })
    if (r.result && r.result.data) fs.writeFileSync(path.join(__dirname, name), Buffer.from(r.result.data, 'base64'))
  }
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: URL })
  await sleep(13000)

  const base = await ev(`(function(){
    var txt = document.body.innerText.replace(/\\s+/g,' ');
    var titles = Array.from(document.querySelectorAll('.itemBody')).map(function(e){ return (e.getAttribute('data-module-id')||''); });
    return {
      title: (document.querySelector('.pageTop .title')||{}).innerText || '',
      panelTitles: titles,
      panels: document.querySelectorAll('.itemBody').length,
      periodBtns: document.querySelectorAll('.period-btn').length,
      periodName: (document.querySelector('.period-name')||{}).innerText || '',
      activePeriod: (document.querySelector('.period-btn.active')||{}).innerText || '',
      mapPaths: document.querySelectorAll('.region-svg path').length,
      mapMarkers: document.querySelectorAll('.map-marker').length,
      mapPlaces: document.querySelectorAll('.place-label').length,
      mapWarning: /地图资源未加载/.test(txt),
      canvas: document.querySelectorAll('canvas').length,
      chartCanvas: document.querySelectorAll('.echarts1 canvas').length,
      hasEnergyText: /绿电|用能|能耗|等效植树/.test(txt),
      hasForestText: /林业|森林资源|造林|病虫害监测|巡护任务/.test(txt),
      text: txt.slice(0, 700)
    };
  })()`)
  await shot('screen_year.png')

  // 图表指纹：只读 ECharts 容器里的 canvas，避开逐帧装饰
  const fingerprint = `(function(){
    try { return Array.from(document.querySelectorAll('.echarts1 canvas')).map(function(c){
      var d=c.toDataURL('image/png'); return d.length + ':' + d.slice(200,260);
    }).join('|'); } catch(e) { return 'ERR:'+e.message }
  })()`
  const fpYear = await ev(fingerprint)

  const clickPeriod = async (label) => {
    await ev(`(function(){ var b=Array.from(document.querySelectorAll('.period-btn')).find(function(x){return x.innerText.trim()==='${label}'}); if(b) b.click(); return 1; })()`)
    await sleep(1600)
    return await ev(`(function(){ return {
      name:(document.querySelector('.period-name')||{}).innerText||'',
      active:(document.querySelector('.period-btn.active')||{}).innerText||'',
      fp: ${fingerprint}
    }; })()`)
  }
  const day = await clickPeriod('日')
  await sleep(2200)
  await shot('screen_day.png')
  const month = await clickPeriod('月')
  const year2 = await clickPeriod('年')

  const pop = await ev(`(function(){
    var m=document.querySelector('.map-marker'); if(!m) return {open:false};
    m.click();
    return new Promise(function(res){ setTimeout(function(){
      var p=document.querySelector('.map-pop');
      res({open:!!p, text:p?p.innerText.replace(/\\s+/g,' ').slice(0,180):''});
    },400); });
  })()`)

  console.log(JSON.stringify({
    base,
    periodSwitch: {
      day: { name: day.name, active: day.active, fpChanged: day.fp !== fpYear },
      month: { name: month.name, active: month.active },
      year: { name: year2.name, active: year2.active }
    },
    pop,
    errors: errors.slice(0, 10), errorCount: errors.length
  }, null, 2))
  try { chrome.kill() } catch (e) { }
  process.exit(0)
}
main().catch((e) => { console.error('FATAL', e); process.exit(1) })
