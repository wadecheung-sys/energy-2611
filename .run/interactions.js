// 关键交互回归：周期组件、持久化操作与排班校验。
const { spawn } = require('child_process')
const http = require('http')
const fs = require('fs')
const os = require('os')
const path = require('path')
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE = process.env.SA_BASE || 'http://localhost:8089/'
const port = 9700 + Math.floor(Math.random() * 200)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sa_interactions_'))
const get = (u) => new Promise((r, j) => { const q = http.request(u, { method: 'PUT' }, (s) => { let b = ''; s.on('data', (d) => { b += d }); s.on('end', () => r(b)) }); q.on('error', j); q.end() })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function main () {
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--no-first-run', '--user-data-dir=' + tmp, '--window-size=1600,900', '--remote-debugging-port=' + port, '--host-resolver-rules=MAP *.baidu.com 127.0.0.1:9, MAP ove-idrip.com 127.0.0.1:9, MAP testtsg.ove-idrip.com 127.0.0.1:9, MAP 172.16.175.101 127.0.0.1:9', 'about:blank'], { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, detached: true })
  setTimeout(() => { try { chrome.kill() } catch (e) {} process.exit(2) }, 300000).unref()
  let target = null
  for (let i = 0; i < 40 && !target; i++) { await sleep(250); try { target = JSON.parse(await get('http://127.0.0.1:' + port + '/json/new?about:blank')) } catch (e) {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  let id = 0; const pending = new Map(); const errors = []; const netFail = []
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id); return }
    const p = d.params || {}
    if (d.method === 'Runtime.exceptionThrown') errors.push(((p.exceptionDetails.exception || {}).description || p.exceptionDetails.text || '').slice(0, 500))
    if (d.method === 'Runtime.consoleAPICalled' && p.type === 'error') errors.push('CONSOLE: ' + p.args.map((a) => a.value || a.description || '').join(' ').slice(0, 500))
    if (d.method === 'Network.loadingFailed' && !p.canceled && !/baidu|ERR_BLOCKED_BY_CLIENT/.test(p.errorText)) netFail.push(p.errorText + ' ' + p.type)
  }
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  const ev = async (expression, timeout = 15000) => {
    const res = await Promise.race([send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }), sleep(timeout).then(() => 'TIMEOUT')])
    if (res === 'TIMEOUT') throw new Error('页面执行超时')
    if (res.result.exceptionDetails) throw new Error(((res.result.exceptionDetails.exception || {}).description || res.result.exceptionDetails.text || '页面执行失败'))
    return res.result.result.value
  }
  const waitFor = async (expression, timeout = 120000) => {
    const start = Date.now()
    while (Date.now() - start < timeout) {
      if (await ev(expression)) return true
      await sleep(1000)
    }
    throw new Error('等待页面就绪超时：' + expression)
  }
  const vmExpr = 'var app=document.querySelector("#app").__vue__;var route=app.$route;var vm=route.matched[route.matched.length-1].instances.default;'
  let passed = 0; let failed = 0
  const check = (name, ok, detail) => { if (ok) { passed++; console.log('PASS', name, detail === undefined ? '' : JSON.stringify(detail)) } else { failed++; console.log('FAIL', name, JSON.stringify(detail)) } }
  const go = async (route) => { await ev(`(function(){var app=document.querySelector('#app').__vue__;app.$router.push('${route}').catch(function(){});return 1})()`); await waitFor(`location.hash==='#${route}'&&!!document.querySelector('.frame-box .up-page')`); await sleep(500) }
  const read = (body) => ev(`(function(){${vmExpr}${body}})()`)

  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable')
  await send('Page.navigate', { url: BASE + '#/login' }); await waitFor(`!!document.querySelector('.login-warp')&&!!document.querySelector('.login-warp').__vue__`)
  const bg = await ev(`(function(){var e=document.querySelector('.login-warp');var s=e&&getComputedStyle(e);return s?{size:s.backgroundSize,image:s.backgroundImage.slice(0,100)}:null})()`)
  check('登录背景即时加载与 cover', bg && bg.size === 'cover' && /bg1|data:image|jpg/.test(bg.image), bg)
  await ev(`(function(){var vm=document.querySelector('.login-warp').__vue__;vm.username='admin';vm.psw='123456';vm.yzm=window.__localApi.captcha();vm.submit();return 1})()`); await waitFor(`location.hash==='#/summarySituation'`)
  check('管理员登录', await ev('location.hash') === '#/summarySituation')
  await send('Page.navigate', { url: BASE + '#/summarySituation' }); await waitFor(`document.querySelectorAll('.slider-warp .menu-item').length>=10`)
  const headerAlign = await ev(`(function(){var h=document.querySelector('.header-warp').getBoundingClientRect();var r=document.querySelector('.rt-bar').getBoundingClientRect();var u=document.querySelector('.user-btn').getBoundingClientRect();return {viewport:window.innerWidth,headerRight:h.right,actionsRight:r.right,userRight:u.right,gap:h.right-r.right}})()`)
  check('页头操作区与个人信息靠右对齐', headerAlign.gap >= 16 && headerAlign.gap <= 20 && headerAlign.userRight <= headerAlign.actionsRight && headerAlign.actionsRight <= headerAlign.viewport, headerAlign)
  await ev(`window.__navRouteTable=document.querySelector('#app').__vue__.$store.state.permission.addRouters`)
  const navShape = await ev(`(function(){return document.querySelector('#app').__vue__.$store.state.permission.addRouters.filter(function(r){return r.id&&r.children}).map(function(r){return {name:r.name,count:r.children.length}})})()`)
  const expectedCounts = [6, 2, 5, 6, 3, 1, 6, 16, 3]
  check('9 个一级模块与 48 个页面入口完整', navShape.length === 9 && navShape.every((r, i) => r.count === expectedCounts[i]) && navShape.reduce((n, r) => n + r.count, 0) === 48, navShape)
  const moduleTargets = ['/electricityAnalysis', '/unitReport', '/energyQuota', '/electricityReport', '/reportManagement', '/dataEntry', '/greenMonitor', '/energyAnalysisPro', '/gateCranes']
  const moduleResults = []
  for (let mod = 1; mod <= 9; mod++) {
    await ev(`(function(){var e=document.querySelectorAll('.slider-warp .menu-item')[${mod}];if(e)e.click();return 1})()`)
    await waitFor(`location.hash==='#${moduleTargets[mod - 1]}'&&!!document.querySelector('.frame-box')&&document.querySelector('.frame-box').querySelectorAll('*').length>10`)
    moduleResults.push(await ev(`(function(){var s=document.querySelector('.slider-warp .menu-item.selected');var h=document.querySelector('.subnav-heading span');return {hash:location.hash,selected:s&&s.innerText,module:h&&h.innerText}})()`))
  }
  check('9 个模块逐一进入正确落地页', moduleResults.every((r, i) => r.hash === '#' + moduleTargets[i] && r.selected && r.module), moduleResults)
  check('路由表未随模块点击重建', await ev(`window.__navRouteTable===document.querySelector('#app').__vue__.$store.state.permission.addRouters`))
  await go('/energyAnalysisPro')
  const longNav = await ev(`(function(){var e=document.querySelector('.tag-scroll');var items=document.querySelectorAll('.tags-li');var last=items[items.length-1];if(e)e.scrollTop=e.scrollHeight;var r=last&&last.getBoundingClientRect();var p=e&&e.getBoundingClientRect();return {count:items.length,scrollable:e&&e.scrollHeight>e.clientHeight,last:last&&last.innerText,visible:r&&p&&r.bottom<=p.bottom+1}})()`)
  check('能碳管理长菜单可滚动至末项', longNav.count === 16 && longNav.scrollable && /实时采集/.test(longNav.last) && longNav.visible, longNav)

  await ev(`(function(){var items=document.querySelectorAll('.slider-warp .menu-item');[8,3,7,2].forEach(function(i){items[i].click()});return 1})()`)
  await waitFor(`location.hash==='#/unitReport'&&!!document.querySelector('.frame-box .up-page')`); await sleep(500)
  const rapid = await ev(`(function(){var s=document.querySelector('.slider-warp .menu-item.selected');var a=document.querySelector('.tags-li.active');return {hash:location.hash,selected:s&&s.innerText,page:a&&a.innerText}})()`)
  check('快速交替点击以最后选择为准', rapid.hash === '#/unitReport' && /单位能耗/.test(rapid.selected) && /单位能耗分析/.test(rapid.page), rapid)

  await send('Page.navigate', { url: BASE + '#/pvReport' }); await waitFor(`location.hash==='#/pvReport'&&!!document.querySelector('.frame-box .up-page')`)
  await send('Page.reload', { ignoreCache: true }); await waitFor(`location.hash==='#/pvReport'&&!!document.querySelector('.frame-box .up-page')&&!!document.querySelector('.tags-li.active')`)
  const refreshed = await ev(`(function(){var s=document.querySelector('.slider-warp .menu-item.selected');var a=document.querySelector('.tags-li.active');return {hash:location.hash,selected:s&&s.innerText,page:a&&a.innerText}})()`)
  check('刷新后模块与页面定位保持正确', refreshed.hash === '#/pvReport' && /绿色能源/.test(refreshed.selected) && /光伏报表/.test(refreshed.page), refreshed)

  await ev(`(function(){var app=document.querySelector('#app').__vue__;app.$router.push('/energyRank').catch(function(){});return 1})()`); await waitFor(`location.hash==='#/energyRank'&&!!document.querySelector('.frame-box .up-page')`)
  await ev(`(function(){history.back();return 1})()`); await waitFor(`location.hash==='#/pvReport'&&!!document.querySelector('.frame-box .up-page')`)
  await ev(`(function(){history.forward();return 1})()`); await waitFor(`location.hash==='#/energyRank'&&!!document.querySelector('.frame-box .up-page')`)
  check('浏览器前进后退保持导航同步', await ev(`(function(){var s=document.querySelector('.slider-warp .menu-item.selected');var a=document.querySelector('.tags-li.active');return location.hash==='#/energyRank'&&/能碳管理/.test(s&&s.innerText)&&/能耗排名/.test(a&&a.innerText)})()`))

  const greenRoutes = [['/pvReport', 'pv'], ['/windReport', 'wind'], ['/shorePowerReport', 'shore'], ['/chargingReport', 'charger'], ['/storageReport', 'storage']]
  const greenResults = []
  for (const [route, type] of greenRoutes) {
    await go(route)
    greenResults.push(await read(`return {hash:location.hash,tab:vm.tab,name:vm.cur.name}`))
    check('绿电路由联动 ' + route, greenResults[greenResults.length - 1].tab === type, greenResults[greenResults.length - 1])
  }

  const periods = [
    ['/energyAssess', 'upgrade/energy_assess', 'query'], ['/energyAnalysisPro', 'upgrade/energy_analysis', 'query'],
    ['/energyRank', 'upgrade/rank', 'self'], ['/unitReport', 'upgrade/unit_report', 'query'],
    ['/companyReport', 'upgrade/company_report', 'self'], ['/deviceReport', 'upgrade/device_report', 'self'],
    ['/lossReport', 'upgrade/loss_report', 'self'], ['/carbonAccount', 'upgrade/carbon_summary', 'query'],
    ['/carbonDecompose', 'upgrade/carbon_decompose', 'query'], ['/pvReport', 'upgrade/green_report', 'self']
  ]
  for (const [route, api, holder] of periods) {
    await go(route); errors.length = 0
    const before = await read(`return JSON.stringify(vm.d||vm.raw||vm.rows||[])`)
    await ev(`(function(){delete window.__localApi.calls['${api}'];var e=document.querySelector('.frame-box .up-period .el-radio-button input');if(e)e.click();return 1})()`); await sleep(650)
    const result = await read(`var p=${holder === 'query' ? 'vm.query.ptype' : 'vm.ptype'};var c=window.__localApi.calls['${api}'];return {ptype:p,call:c&&c.params,after:JSON.stringify(vm.d||vm.raw||vm.rows||[])}`)
    check('周期切换 ' + route, result && result.ptype === 'day' && result.call && result.call.ptype === 'day' && result.after !== before && errors.length === 0, { ptype: result && result.ptype, call: result && result.call, errors: errors.slice(0, 2) })
  }

  await go('/energyAssess')
  await read(`vm.query.type='water';vm.load();return 1`); await sleep(450)
  const assessType = await read(`return {type:vm.d.type,unit:vm.unit,target:vm.s.target,call:window.__localApi.calls['upgrade/energy_assess'].params}`)
  check('水目标参与用能考核', assessType.type === 'water' && assessType.unit === 't' && assessType.target > 0, assessType)

  await go('/companyReport')
  await read(`vm.$refs.customReport.open();return 1`); await sleep(700)
  await read(`var c=vm.$refs.customReport;c.templateName='公司月度能效模板';c.selectedMetrics=['elec','tce','throughput'];c.saveTemplate();return 1`); await sleep(500)
  const customReport = await read(`var c=vm.$refs.customReport;return {rows:c.rows.length,columns:c.columns.length,templates:c.templates.length,stored:localStorage.getItem('tsg_energy_report_templates')}`)
  check('定制报表模板保存与指标联动', customReport.rows > 0 && customReport.columns === 3 && customReport.templates > 0 && !!customReport.stored, customReport)
  await read(`vm.$refs.customReport.visible=false;return 1`)

  await go('/energyCollect')
  const collectAuto = await read(`return {timer:!!vm.timer,cycle:vm.s.cycle,loading:vm.loading}`)
  check('能源采集自动刷新已启用', collectAuto.timer && collectAuto.cycle === '5 分钟', collectAuto)

  await go('/savingReport'); errors.length = 0
  await ev(`(function(){var e=document.querySelectorAll('.frame-box .el-radio-button input')[1];if(e)e.click();return 1})()`); await sleep(600)
  const saving = await read(`return {cycle:vm.cycle,labels:vm.months,values:vm.trend.cur,text:vm.saving.text,archive:vm.archive.length,timer:!!vm.timer,stored:localStorage.getItem('tsg_energy_saving_report_archive')}`)
  check('节能报告季度趋势', saving.cycle === 'quarter' && saving.labels.length === 3 && saving.values.length === 3 && errors.length === 0, saving)
  check('节能报告自动归档', saving.archive >= 2 && saving.timer && !!saving.stored, { archive: saving.archive, timer: saving.timer })

  await go('/energyWarnings'); errors.length = 0
  const warningAuto = await read(`return {timer:!!vm.timer,noticed:sessionStorage.getItem('tsg_energy_warning_notified'),notifications:document.querySelectorAll('.el-notification').length}`)
  check('预警自动检查与主动提醒', warningAuto.timer && !!warningAuto.noticed && warningAuto.notifications > 0, warningAuto)
  const warningResult = await read(`var w=vm.d.list.filter(function(x){return x.status!=='正常'})[0];vm.ack(w);return w.id`); await sleep(500)
  const warningAck = await read(`var w=vm.d.list.filter(function(x){return x.id==='${warningResult}'})[0];return {ack:w.ackTime,stored:localStorage.getItem('tsg_energy_warning_acks')}`)
  check('预警确认保存', warningAck.ack && warningAck.stored && warningAck.stored.indexOf(warningResult) > -1, warningAck)
  await read(`var w=vm.d.list[0];vm.cfg={level:w.level,name:w.name,limit:w.value*0.5};vm.saveCfg();return 1`); await sleep(500)
  const warningCfg = await read(`return {status:vm.d.list[0].status,stored:localStorage.getItem('tsg_energy_warning_limits')}`)
  check('预警阈值重算保存', warningCfg.status === '超限' && !!warningCfg.stored, warningCfg)

  await go('/carbonFactors'); errors.length = 0
  await read(`vm.openEdit(vm.list[0]);vm.form.factor=0.61;vm.save();return 1`); await sleep(500)
  const factor = await read(`vm.openHistory(vm.list[0]);return {factor:vm.list[0].factor,history:vm.history.length,stored:localStorage.getItem('tsg_energy_carbon_factors')}`)
  check('碳因子与历史保存', factor.factor === 0.61 && factor.history === 1 && !!factor.stored, factor)

  await go('/meterMaintain'); errors.length = 0
  const orderBefore = await read('return vm.summary.month')
  await read(`vm.form={meter:vm.meterOptions[0],alarm:'通讯中断',owner:'王磊',remark:'现场检查'};vm.submit();return 1`); await sleep(500)
  const orderAdded = await read('return {month:vm.summary.month,status:vm.d.list[0].status}')
  await read('vm.advance(vm.d.list[0]);return 1'); await sleep(400)
  await read('vm.advance(vm.d.list[0]);return 1'); await sleep(400)
  const orderDone = await read(`return {status:vm.d.list[0].status,fix:vm.d.list[0].fixTime,stored:localStorage.getItem('tsg_energy_meter_workorders')}`)
  check('维护工单新增与全流程', orderAdded.month === orderBefore + 1 && orderAdded.status === '待处理' && orderDone.status === '已完成' && !!orderDone.fix && !!orderDone.stored, { added: orderAdded, done: orderDone })

  await go('/pushLogs')
  const logBefore = await read('return vm.s.today')
  await read('vm.manual();return 1'); await sleep(450)
  const logAfter = await read(`return {today:vm.s.today,success:vm.s.success,stored:localStorage.getItem('tsg_energy_push_manual_logs')}`)
  check('手动推送更新汇总并保存', logAfter.today === logBefore + 1 && !!logAfter.stored, logAfter)

  await go('/dataEntry')
  await read(`vm.rows[0].foreign=Number(vm.rows[0].foreign)+123;vm.save();return 1`); await sleep(450)
  const entryStored = await ev(`localStorage.getItem('tsg_energy_handling')`)
  check('吞吐量录入保存', !!entryStored && entryStored.indexOf('2026-11') > -1)

  await go('/permission')
  const org = await read('return vm.org&&vm.org.name')
  await read(`vm.addRole();vm.dlg.form.name='浏览器核查角色';vm.dlg.form.menuList=['首页'];vm.save();return 1`); await sleep(450)
  const roleStored = await ev(`localStorage.getItem('tsg_energy_permission_roles')`)
  await read('vm.load();return 1'); await sleep(450)
  const roleLoaded = await read(`return vm.roles.some(function(r){return r.name==='浏览器核查角色'})`)
  check('权限默认机构与配置持久化', org === '唐山港集团股份有限公司' && !!roleStored && roleLoaded, { org, roleLoaded })

  await go('/teamSchedule')
  const conflict = await read(`var c=vm.cols[0];vm.form={date:c.date,key:'day',letter:c.night};vm.saveEdit(c.night);return {msg:document.querySelector('.el-message')&&document.querySelector('.el-message').innerText}`); await sleep(250)
  const conflictMsg = await ev(`(function(){var list=document.querySelectorAll('.el-message');var e=list[list.length-1];return e?e.innerText:''})()`)
  check('排班连续值班拦截', /不可/.test(conflictMsg), conflictMsg)

  await ev(`(function(){var app=document.querySelector('#app').__vue__;app.$router.push('/energyScreen').catch(function(){});return 1})()`)
  await waitFor(`location.hash==='#/energyScreen'&&!!document.querySelector('.energy-screen')`); await sleep(1800)
  const screen = await read(`return {ptype:vm.ptype,columns:document.querySelectorAll('.screen-column').length,devices:vm.devices.total,facilities:vm.facilities.length,tiles:document.querySelectorAll('.map-content .tile').length,charts:document.querySelectorAll('.map-content canvas').length}`)
  check('能源大屏三栏、地图与同源数据', screen.ptype === 'year' && screen.columns === 3 && screen.devices === 228 && screen.facilities === 5 && screen.tiles > 0 && screen.charts > 0, screen)
  await read(`delete window.__localApi.calls['upgrade/energy_screen'];vm.changePeriod('day');return 1`); await sleep(650)
  const screenDay = await read(`return {ptype:vm.ptype,call:window.__localApi.calls['upgrade/energy_screen'].params,points:vm.d.energyTrend.x.length}`)
  check('能源大屏日周期联动', screenDay.ptype === 'day' && screenDay.call.ptype === 'day' && screenDay.points === 24, screenDay)
  const screenCorrections = await read(`return {text:document.querySelector('.energy-screen').innerText,treesUnit:vm.d.greenOverview.treesUnit,warnings:vm.warningDevices.length,options:document.querySelectorAll('.warning-select option').length,selected:vm.selectedWarning}`)
  check('等效植树单位与能耗预警文案', /等效植树/.test(screenCorrections.text) && /颗/.test(screenCorrections.text) && /能耗预警/.test(screenCorrections.text) && !/能耗排名/.test(screenCorrections.text) && screenCorrections.treesUnit === '颗' && screenCorrections.warnings > 1 && screenCorrections.options === screenCorrections.warnings && screenCorrections.selected && screenCorrections.selected.actual > screenCorrections.selected.target && screenCorrections.selected.exceed > 0, screenCorrections)
  const secondWarningId = await read(`return vm.warningDevices.length>1 ? vm.warningDevices[1].id : null`)
  await ev(`(function(){var s=document.querySelector('.warning-select');s.value=String(${JSON.stringify(secondWarningId)});s.dispatchEvent(new Event('change'));return 1})()`); await sleep(300)
  const switchedWarning = await read(`return {id:vm.warningId,device:vm.selectedWarning&&vm.selectedWarning.device,actual:vm.selectedWarning&&vm.selectedWarning.actual,target:vm.selectedWarning&&vm.selectedWarning.target}`)
  check('多台超标设备下拉切换', String(switchedWarning.id) === String(secondWarningId) && switchedWarning.device && switchedWarning.actual > switchedWarning.target, switchedWarning)

  // ---- 模板骨架大屏：不对称布局、双主线、绿电构成联动、日月年三层、动效分流 ----
  const skeleton = await read(`return (function(){
    var cols=document.querySelectorAll('.screen-column');
    var w=[].map.call(cols,function(c){return Math.round(c.getBoundingClientRect().width)});
    var L=document.querySelector('.left-column').innerText;
    var R=document.querySelector('.right-column').innerText;
    return {
      widths:w, asymmetric:w[1]>w[0]*1.5&&w[1]>w[2]*1.5,
      leftEnergy:/分类用能构成/.test(L)&&/分类用能趋势/.test(L)&&/能耗预警/.test(L)&&/折标系数/.test(L),
      leftNoGreen:!/绿电构成/.test(L)&&!/绿电产能/.test(L),
      rightGreen:/绿电构成/.test(R)&&/分类绿电产能/.test(R)&&/绿电设施明细/.test(R),
      rightNoEnergy:!/分类用能构成/.test(R)&&!/能耗预警/.test(R),
      rings:document.querySelectorAll('.green-ring-wrap').length,
      ringInRight:!!document.querySelector('.right-column .green-ring-wrap'),
      bars:document.querySelectorAll('.energy-bar-row').length,
      kpis:vm.kpis.length,
      overview:!!document.querySelector('.center-column .overview-panel'),
      mapTree:!!document.querySelector('.map-tree .screen-frames')
    };
  })()`)
  check('模板骨架：24/52/24 不对称与左右双主线聚合',
    skeleton.asymmetric && skeleton.leftEnergy && skeleton.leftNoGreen && skeleton.rightGreen &&
    skeleton.rightNoEnergy && skeleton.rings === 1 && skeleton.ringInRight && skeleton.bars === 4 &&
    skeleton.kpis === 4 && skeleton.overview && skeleton.mapTree, skeleton)

  const greenMix = await read(`return (function(){
    var c=vm.greenComposition;
    var t=c.reduce(function(a,x){return a+(Number(x.value)||0)},0);
    return {n:c.length, keys:c.map(function(x){return x.key}), total:Math.round(t*100)/100,
      supply:vm.greenSupply.total, self:vm.greenSupply.self, purchased:vm.greenSupply.purchased,
      basis:vm.greenSupply.basis, legend:document.querySelectorAll('.green-legend li').length,
      vis:vm.visibleComposition.length,
      sumRatio:Math.round(vm.visibleComposition.reduce(function(a,x){return a+x.displayRatio},0))};
  })()`)
  check('绿电构成：6 类含外购、供应总量自洽与口径注记',
    greenMix.n === 6 && greenMix.keys.indexOf('purchase') > -1 && Math.abs(greenMix.total - greenMix.supply) < 0.05 &&
    Math.abs(greenMix.self + greenMix.purchased - greenMix.supply) < 0.05 && /外购/.test(greenMix.basis) &&
    greenMix.legend === 6 && greenMix.vis === 6 && greenMix.sumRatio >= 99 && greenMix.sumRatio <= 101, greenMix)

  await ev(`(function(){document.querySelectorAll('.green-legend li')[0].click();return 1})()`); await sleep(260)
  const mixHidden = await read(`return {hidden:vm.hiddenKeys.length,vis:vm.visibleComposition.length,sum:Math.round(vm.visibleComposition.reduce(function(a,x){return a+x.displayRatio},0)),rows:document.querySelectorAll('.green-legend li.is-hidden').length}`)
  await ev(`(function(){var e=document.querySelector('.green-legend li.is-hidden');if(e)e.click();return 1})()`); await sleep(260)
  const mixRestored = await read(`return {hidden:vm.hiddenKeys.length,vis:vm.visibleComposition.length}`)
  check('绿电构成图例可点击筛选并按可见项重算占比',
    mixHidden.hidden === 1 && mixHidden.vis === 5 && mixHidden.sum >= 99 && mixHidden.sum <= 101 &&
    mixHidden.rows === 1 && mixRestored.hidden === 0 && mixRestored.vis === 6, { mixHidden, mixRestored })

  const periodLayers = await read(`return (function(){
    var h=document.querySelector('.facility-th');
    return {ptype:vm.ptype,axis:vm.axis.name,ePoints:vm.d.energyTrendByType.total.x.length,
      gPoints:vm.greenTrendByPeriod.pv.x.length,ovPoints:vm.overviewTrend.x.length,
      rows:document.querySelectorAll('.facility-tr').length,head:h?h.innerText.replace(/\\s+/g,''):''};
  })()`)
  await read(`delete window.__localApi.calls['upgrade/energy_screen'];vm.changePeriod('month');return 1`); await sleep(650)
  const monthLayer = await read(`return {ptype:vm.ptype,axis:vm.axis.name,points:vm.d.energyTrendByType.total.x.length,green:vm.greenTrendByPeriod.pv.x.length,call:window.__localApi.calls['upgrade/energy_screen'].params.ptype}`)
  await read(`delete window.__localApi.calls['upgrade/energy_screen'];vm.changePeriod('year');return 1`); await sleep(650)
  const yearLayer = await read(`return {ptype:vm.ptype,axis:vm.axis.name,points:vm.d.energyTrendByType.total.x.length,green:vm.greenTrendByPeriod.pv.x.length,call:window.__localApi.calls['upgrade/energy_screen'].params.ptype}`)
  check('日月年三层：X 轴粒度、四列同屏明细与全局周期联动',
    periodLayers.ptype === 'day' && periodLayers.ePoints === 24 && periodLayers.gPoints === 24 &&
    periodLayers.ovPoints === 24 && /日月年累计/.test(periodLayers.head) && periodLayers.rows === 7 &&
    monthLayer.call === 'month' && monthLayer.points > 20 && monthLayer.points < 32 && monthLayer.green === monthLayer.points &&
    yearLayer.call === 'year' && yearLayer.points === 12 && yearLayer.green === 12,
    { periodLayers, monthLayer, yearLayer })

  const motion = await read(`return (function(){
    return {heavy:vm.heavyMotion,step:vm.frameStep,video:!!document.querySelector('.screen-video'),
      frames:document.querySelectorAll('canvas.screen-frames').length,
      tree:!!document.querySelector('.map-tree canvas'),crystal:!!document.querySelector('.green-ring-art canvas')};
  })()`)
  check('动效分流：本地全量 / 线上轻量，素材与数据解耦',
    motion.tree && motion.crystal &&
    (motion.heavy ? (motion.video && motion.frames === 7 && motion.step === 1)
                  : (!motion.video && motion.frames === 3 && motion.step === 3)), motion)

  await read(`vm.goHome();return 1`); await waitFor(`location.hash==='#/summarySituation'&&!!document.querySelector('.energy-screen-btn')`)
  await ev(`(function(){document.querySelector('.energy-screen-btn').click();return 1})()`); await waitFor(`location.hash==='#/energyScreen'&&!!document.querySelector('.energy-screen')`)
  check('能源大屏返回首页与页头入口', await ev('location.hash') === '#/energyScreen')

  check('交互过程无脚本异常', errors.length === 0, errors.slice(0, 4))
  check('交互过程无网络失败', netFail.length === 0, netFail.slice(0, 4))
  console.log(`\n交互回归：${passed} 通过，${failed} 失败`)
  ws.close(); try { chrome.kill() } catch (e) {}
  setTimeout(() => process.exit(failed ? 1 : 0), 300)
}
main().catch((e) => { console.error('FAILED', e); process.exit(1) })
