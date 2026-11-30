// CDP 驱动的页面验证：固定等待后取 DOM / 截图 / 控制台异常，不依赖 load 事件
// 用法: node .run/cdp.js <hash> <name> [waitMs]      例: node .run/cdp.js /login login 8000
//       MSYS_NO_PATHCONV=1 防止 Git Bash 把 "/login" 当路径转换
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const HERE = __dirname
const PLOG = path.join(HERE, 'cdp.progress.log')
const plog = (m) => { try { fs.appendFileSync(PLOG, new Date().toISOString().slice(11, 19) + ' ' + m + '\n') } catch (e) { } }
const hash = process.argv[2] || '/login'
const name = process.argv[3] || 'page'
const waitMs = Number(process.argv[4] || 8000)
const port = 9400 + Math.floor(Math.random() * 400)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_cdp_'))

const get = (url, method = 'GET') => new Promise((res, rej) => {
  const r = http.request(url, { method }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => res(b)) })
  r.on('error', rej); r.end()
})
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1600,900', `--remote-debugging-port=${port}`,
    '--host-resolver-rules=MAP *.baidu.com 127.0.0.1:9, MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9',
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  let ws
  try {
    plog('chrome spawned')
    let target = null
    for (let i = 0; i < 40 && !target; i++) {
      await sleep(250)
      try { target = JSON.parse(await get(`http://127.0.0.1:${port}/json/new?about:blank`, 'PUT')) } catch (e) { }
    }
    if (!target) throw new Error('chrome did not expose a debugging target')
    plog('target ready')
    ws = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
    plog('ws open')
    let id = 0
    const pending = new Map()
    const events = []
    const errors = []
    const requests = []
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data)
      if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); return }
      if (d.method === 'Runtime.exceptionThrown') errors.push('EXC: ' + (d.params.exceptionDetails.exception && d.params.exceptionDetails.exception.description || d.params.exceptionDetails.text))
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push('CONSOLE: ' + d.params.args.map((a) => a.value || a.description || '').join(' ').slice(0, 400))
      if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') errors.push('LOG: ' + d.params.entry.text + ' ' + (d.params.entry.url || ''))
      if (d.method === 'Network.responseReceived') requests.push(d.params.response.status + ' ' + d.params.response.url)
      if (d.method === 'Network.loadingFailed') errors.push('NETFAIL: ' + d.params.errorText)
    }
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
    await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable'); await send('Network.enable')
    plog('sessions enabled')
    await send('Page.navigate', { url: BASE + '#' + hash })
    plog('navigated')
    await sleep(waitMs)
    plog('wait done')
    const ev = await send('Runtime.evaluate', { expression: `JSON.stringify({href:location.href,title:document.title,appLen:(document.querySelector('#app')||{}).innerHTML.length,appHtml:(document.querySelector('#app')||{}).innerHTML,text:(document.querySelector('#app')||{}).innerText.slice(0,1500)})`, returnByValue: true })
    const info = JSON.parse(ev.result.result.value)
    plog('evaluated')
    const shot = await send('Page.captureScreenshot', { format: 'png' })
    const png = path.join(HERE, name + '.png')
    if (shot.result && shot.result.data) fs.writeFileSync(png, Buffer.from(shot.result.data, 'base64'))
    fs.writeFileSync(path.join(HERE, name + '.dom.html'), '<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">' + info.appHtml + '</div></body></html>')
    fs.writeFileSync(path.join(HERE, name + '.report.json'), JSON.stringify({ href: info.href, title: info.title, appLen: info.appLen, errors, requests }, null, 2))
    console.log('url      :', info.href)
    console.log('title    :', info.title)
    console.log('app bytes:', info.appLen, '| elements:', (info.appHtml.match(/<[a-z]/g) || []).length)
    console.log('text     :', info.text.replace(/\s+/g, ' ').slice(0, 400))
    console.log('requests :', requests.length, requests.filter((r) => !/^2|^3/.test(r)).slice(0, 8).join(' ; '))
    console.log('errors   :', errors.length)
    errors.slice(0, 15).forEach((e) => console.log('   ', e.slice(0, 300)))
    console.log('shot     :', png, fs.existsSync(png))
  } finally {
    try { ws && ws.close() } catch (e) { }
    plog('cleanup')
    chrome.kill()
    await sleep(500)
    try { fs.rmSync(tmp, { recursive: true, force: true }) } catch (e) { }
  }
}
main().catch((e) => { console.error('FAILED', e); process.exit(1) })
