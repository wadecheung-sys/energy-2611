// 港区影像地图验证（CDP）：在「综合能耗」驾驶舱页上验证瓦片加载、点位对齐、缩放/平移、主题切换、视图切换与点击跳转
// 用法: MSYS_NO_PATHCONV=1 node .run/maptest.js
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const HERE = __dirname
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_map_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => b += d); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const errors = []; const extReqs = new Set(); const localFail = []
let fail = 0
const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fail++ }
// 独立实现的 Web Mercator 像素换算（与组件实现无关），用于交叉验证点位与瓦片对齐
const gx = (lng, z) => (lng + 180) / 360 * 256 * Math.pow(2, z)
const gy = (lat, z) => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 256 * Math.pow(2, z) }

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run',
    '--user-data-dir=' + tmp, '--window-size=1600,900', '--remote-debugging-port=' + port,
    '--host-resolver-rules=MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9',
    'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) { } process.exit(2) }, 240000).unref()
  let t = null
  for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) { } }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pend = new Map(); const reqUrls = new Map()
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') { const ex = p.exceptionDetails; errors.push(((ex.exception && ex.exception.description) || ex.text || '').split('\n').slice(0, 2).join(' | ').slice(0, 240)) }
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE.error: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 240))
    if (d.method === 'Network.requestWillBeSent') { const u = p.request.url; reqUrls.set(p.requestId, u); if (!/localhost|127\.0\.0\.1/.test(u)) extReqs.add(u.split('/').slice(0, 3).join('/')) }
    if (d.method === 'Network.loadingFailed' && /localhost/.test(reqUrls.get(p.requestId) || '')) localFail.push(p.errorText + ' ' + (reqUrls.get(p.requestId) || '').slice(-60))
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression, timeoutMs = 20000) => {
    const r = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(timeoutMs).then(() => 'TIMEOUT')])
    if (r === 'TIMEOUT') return { __err: 'EVAL TIMEOUT' }
    if (r.result && r.result.exceptionDetails) return { __err: r.result.exceptionDetails.text + ' ' + ((r.result.exceptionDetails.exception || {}).description || '').slice(0, 200) }
    return r.result.result.value
  }
  const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(HERE, name + '.png'), Buffer.from(s.result.data, 'base64')) }
  const view = () => ev(`(function () { var w = document.querySelector('.map-warp'); return w ? w.__vue__.view : null; })()`)
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false })

  await send('Page.navigate', { url: BASE + '#/login' }); await sleep(5000)
  await ev(`(function () { var vm = document.querySelector('.login-warp').__vue__; vm.username = 'admin'; vm.psw = '123456'; vm.yzm = window.__localApi.captcha(); vm.submit(); return new Promise(function (resolve) { setTimeout(function () { resolve(location.hash); }, 4500); }); })()`, 20000)
  await send('Page.navigate', { url: BASE + '#/colligationEnergy' }); await sleep(9000)

  // 1. 瓦片层
  const tiles = await ev(`(function () {
    var w = document.querySelector('.map-warp'); if (!w) return { err: 'no map' };
    var imgs = w.querySelectorAll('.tile-layer .tile'); var loaded = 0, broken = [];
    for (var i = 0; i < imgs.length; i++) { if (imgs[i].complete && imgs[i].naturalWidth === 256) loaded++; else broken.push(imgs[i].src.split('/').slice(-3).join('/')); }
    return { count: imgs.length, loaded: loaded, broken: broken.slice(0, 5), size: [w.clientWidth, w.clientHeight] };
  })()`)
  console.log('     瓦片', JSON.stringify(tiles))
  check(tiles && tiles.count >= 6 && tiles.loaded === tiles.count, '瓦片全部加载（' + (tiles && tiles.loaded) + '/' + (tiles && tiles.count) + '）')
  check(tiles && tiles.size && tiles.size[1] >= 480, '地图撑满内容区 ' + JSON.stringify(tiles && tiles.size))

  // 2. 点位与瓦片对齐：ECharts 的像素位置 vs 独立 Mercator 换算
  const st = await ev(`(function () {
    var vm = document.querySelector('.map-warp').__vue__; var o = vm.chart.getOption();
    var pts = o.series[0].data.concat(o.series[1].data); var px = pts.map(function (p) { return vm.chart.convertToPixel({ geoIndex: 0 }, p.value.slice(0, 2)); });
    var r = vm.$el.getBoundingClientRect();
    return { view: vm.view, size: [r.width, r.height], names: pts.map(function (p) { return p.name; }), px: px, lng: pts.map(function (p) { return p.value[0]; }), labels: [o.series[0].label.position, o.series[1].label.position] };
  })()`)
  const lat = { '京唐港区': 39.201704, '曹妃甸港区': 39.029431, '丰南港区': 39.217 }
  let maxDiff = 0
  if (st && st.names) {
    const z = st.view.zoom
    for (let i = 0; i < st.names.length; i++) {
      const ex = gx(st.lng[i], z) - gx(st.view.center[0], z) + st.size[0] / 2
      const ey = gy(lat[st.names[i]], z) - gy(st.view.center[1], z) + st.size[1] / 2
      maxDiff = Math.max(maxDiff, Math.abs(ex - st.px[i][0]), Math.abs(ey - st.px[i][1]))
    }
  }
  console.log('     视野', JSON.stringify(st && st.view), '点位', JSON.stringify(st && st.names), 'px', JSON.stringify(st && st.px))
  check(st && st.names && st.names.length === 3, '三个港区点位 ' + JSON.stringify(st && st.names))
  check(maxDiff < 0.75, '点位与瓦片对齐（最大偏差 ' + maxDiff.toFixed(2) + ' px）')
  if (st && st.names) {
    const iJ = st.names.indexOf('京唐港区'); const iC = st.names.indexOf('曹妃甸港区')
    check(st.px[iC][0] > st.size[0] * 0.36 && st.px[iJ][0] < st.size[0] * 0.66, '曹妃甸、京唐港区落在中间无遮挡区（x=' + st.px[iC][0].toFixed(0) + ', ' + st.px[iJ][0].toFixed(0) + ' / 宽 ' + st.size[0] + '）')
  }
  await shot('map_cockpit')

  // 3. 交互：滚轮缩放、拖拽平移、复位、主题切换
  const rect = await ev(`(function () { var r = document.querySelector('.map-warp').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; })()`)
  const cx = rect[0] + rect[2] / 2; const cy = rect[1] + rect[3] / 2
  const before = await view()
  await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: cx, y: cy, deltaX: 0, deltaY: -120 })
  await sleep(600)
  const afterZoom = await view()
  check(afterZoom.zoom > before.zoom, '滚轮放大 ' + before.zoom.toFixed(2) + ' → ' + afterZoom.zoom.toFixed(2))
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx, y: cy, button: 'left', clickCount: 1 })
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cx + 120, y: cy + 40, button: 'left' })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cx + 120, y: cy + 40, button: 'left', clickCount: 1 })
  await sleep(600)
  const afterPan = await view()
  check(afterPan.center[0] < afterZoom.center[0] && afterPan.center[1] > afterZoom.center[1], '拖拽平移改变中心 ' + JSON.stringify(afterZoom.center.map((v) => +v.toFixed(3))) + ' → ' + JSON.stringify(afterPan.center.map((v) => +v.toFixed(3))))
  await ev(`(function () { document.querySelectorAll('.map-warp .tool-btn')[2].click(); return 1; })()`); await sleep(500)
  const afterReset = await view()
  check(afterReset.zoom === before.zoom && afterReset.center[0] === before.center[0], '复位回到默认视野')
  await ev(`(function () { document.querySelector('.map-warp .tool-text').click(); return 1; })()`); await sleep(400)
  const theme = await ev(`(function () { var w = document.querySelector('.map-warp'); return { cls: w.className, filter: getComputedStyle(w.querySelector('.tile')).filter }; })()`)
  check(/theme-image/.test(theme.cls) && theme.filter === 'none', '主题切换为原始影像 ' + JSON.stringify(theme))
  await shot('map_cockpit_image')
  await ev(`(function () { document.querySelector('.map-warp .tool-text').click(); return 1; })()`); await sleep(300)

  // 4. 点击港区 → 跳转详情
  const target = await ev(`(function () {
    var vm = document.querySelector('.map-warp').__vue__; var p = vm.points.filter(function (x) { return x.name === '曹妃甸港区'; })[0];
    var xy = vm.chart.convertToPixel({ geoIndex: 0 }, p.value.slice(0, 2)); var r = vm.$el.getBoundingClientRect();
    return { x: r.left + xy[0], y: r.top + xy[1], id: p.id, url: document.querySelector('.map-warp .tile').src };
  })()`)
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: target.x, y: target.y, button: 'left', clickCount: 1 })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: target.x, y: target.y, button: 'left', clickCount: 1 })
  await sleep(4000)
  const nav = await ev(`(function () { return { hash: location.hash, hasMap: !!document.querySelector('.map-warp') }; })()`)
  check(nav.hash === '#/energyInfo?id=' + target.id, '点击港区跳转详情 ' + nav.hash)
  check(/static\/geo\/tiles\/\d+\/\d+\/\d+\.jpg$/.test(target.url), '瓦片取自工程内置目录 ' + target.url.split('/').slice(-4).join('/'))

  // 5. 视图切换：平面布置图
  await send('Page.navigate', { url: BASE + '#/colligationEnergy' }); await sleep(8000)
  await ev(`(function () { document.querySelector('.map-switch').click(); return 1; })()`); await sleep(800)
  const plan = await ev(`(function () { var m = document.querySelector('#map'); var p = document.querySelector('.index_toggle'); return { mapShown: m.offsetParent !== null, planShown: p.offsetParent !== null, planImg: p.querySelector('img.bj').naturalWidth > 0, label: document.querySelector('.map-switch').innerText.trim() }; })()`)
  check(plan.mapShown === false && plan.planShown === true && plan.planImg, '切换为平面布置图 ' + JSON.stringify(plan))
  await shot('cockpit_plan')
  await ev(`(function () { document.querySelector('.map-switch').click(); return 1; })()`); await sleep(800)
  const back = await ev(`(function () { return { mapShown: document.querySelector('#map').offsetParent !== null, tiles: document.querySelectorAll('.map-warp .tile').length }; })()`)
  check(back.mapShown === true && back.tiles > 0, '切回港区影像 ' + JSON.stringify(back))

  console.log('     外部请求域名:', [...extReqs].join(' , ') || '无')
  console.log('     本地资源加载失败:', localFail.length ? [...new Set(localFail)].slice(0, 6).join(' ; ') : '无')
  const rel = errors.filter((e) => !/NavigationDuplicated|redirected|Network Error|createError|handleError|Request failed/.test(e))
  console.log('--- 异常（过滤预期项后）---'); [...new Set(rel)].slice(0, 12).forEach((e) => console.log('  ' + e))
  console.log(fail === 0 ? 'ALL PASS' : ('FAILED ' + fail)); ws.close(); chrome.kill(); setTimeout(() => process.exit(0), 500)
}
main().catch((e) => { console.log('ERR ' + e); process.exit(1) })
