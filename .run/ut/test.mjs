import assert from 'node:assert/strict'

const mem = {}
globalThis.window = { localStorage: { getItem: (k) => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v) }, removeItem: (k) => { delete mem[k] } } }
const { UPGRADE_HANDLERS: H, ORG } = await import('./upgrade.mjs')
const sum = (rows, key) => rows.reduce((a, r) => a + (Number(r[key]) || 0), 0)
const close = (a, b, tolerance = 0.2) => assert.ok(Math.abs(a - b) <= tolerance, `${a} 与 ${b} 不一致`)
const results = []
function pass (name) { results.push(name); console.log('PASS', name) }

// 日 / 月 / 年考核必须使用同周期目标和实际。
const assess = ['day', 'month', 'year'].map((ptype) => H['upgrade/energy_assess']({ ptype, kind: 'company', month: '2026-11' }))
assess.forEach((d) => { assert.ok(d.summary.rate > 50 && d.summary.rate < 150); assert.equal(d.summary.target > 0, true) })
assert.ok(assess[0].summary.target < assess[1].summary.target)
assert.ok(assess[2].summary.target > assess[1].summary.target * 8)
pass('用能考核日/月/年周期')

for (const type of ['elec', 'water', 'oil']) {
  const d = H['upgrade/energy_assess']({ ptype: 'month', kind: 'company', type, month: '2026-11' })
  assert.equal(d.type, type)
  assert.equal(d.unit, type === 'elec' ? '万kWh' : 't')
  assert.ok(d.summary.rate > 50 && d.summary.rate < 150)
}
const targetRows = H['upgrade/entry_target']({ month: '2026-11' }).list
targetRows[0].water = targetRows[0].water * 2
H['upgrade/entry_target_save']({ month: '2026-11', rows: targetRows })
close(H['upgrade/energy_assess']({ ptype: 'month', kind: 'company', type: 'water', month: '2026-11' }).rows[0].target, targetRows[0].water, 0.01)
pass('电/水/油目标录入与考核联动')

// 单位报表与公司报表共用活动水平。
for (const ptype of ['day', 'month', 'year']) {
  const company = H['upgrade/company_report']({ ptype }).list
  for (const type of ['elec', 'water', 'gas', 'oil']) {
    const unit = H['upgrade/unit_report']({ ptype, type })
    const field = type
    const companyTotal = sum(company, field)
    const unitTotal = type === 'elec' ? unit.total.cur / 10000 : unit.total.cur
    assert.ok(Math.abs(unitTotal - companyTotal) <= 0.03, `${ptype}/${type}: ${unitTotal} 与 ${companyTotal} 不一致`)
  }
}
pass('公司报表与单位报表总量勾稽')

// 用能考核与公司报表必须使用相同公司、相同周期的实际值。
for (const ptype of ['day', 'month', 'year']) {
  const company = H['upgrade/company_report']({ ptype }).list
  for (const type of ['elec', 'water', 'oil']) {
    const assessed = H['upgrade/energy_assess']({ ptype, kind: 'company', type, month: '2026-11' })
    const field = type === 'oil' ? 'oilTon' : type
    assessed.rows.forEach((row, i) => close(row.actual, company[i][field], 0.03))
    close(assessed.summary.actual, sum(company, field), 0.08)
  }
}
pass('用能考核与公司报表实际值同源')

// 公司报表的用电同比与单位报表同期值使用同一计算口径。
for (const ptype of ['day', 'month', 'year']) {
  const company = H['upgrade/company_report']({ ptype }).list
  const unit = H['upgrade/unit_report']({ ptype, type: 'elec' }).rows
  company.forEach((row, i) => close(row.yoy, unit[i].yoy, 0.01))
}
pass('公司报表同比与同期值勾稽')

// 碳范围、时间拆分、公司拆分均与核算总量一致。
for (const ptype of ['day', 'month', 'year']) {
  const carbon = H['upgrade/carbon_summary']({ ptype })
  close(carbon.scope.s1 + carbon.scope.s2, carbon.total, 0.05)
  const byCompany = H['upgrade/carbon_decompose']({ ptype, dim: 'company' })
  close(byCompany.total, carbon.total, 0.05)
  const byTime = H['upgrade/carbon_decompose']({ ptype, dim: 'time' })
  close(byTime.total, carbon.total, 0.35)
  assert.equal(carbon.series.cur.length, carbon.series.x.length)
}
pass('碳范围、趋势及拆分总量勾稽')

// 重点设备报表与排名共用单耗。
for (const ptype of ['day', 'month', 'year']) {
  const devices = H['upgrade/device_report']({ ptype }).list
  const ranks = H['upgrade/rank']({ ptype }).list
  devices.forEach((d) => { const r = ranks.find((x) => x.type === d.type); assert.equal(d.perTon, r.perTon); assert.equal(d.gap, r.gap) })
}
pass('设备报表与能耗排名单耗一致')

// 绿电周期与减排边界。
const greenDay = H['upgrade/green_report']({ ptype: 'day' })
const greenMonth = H['upgrade/green_report']({ ptype: 'month' })
const greenYear = H['upgrade/green_report']({ ptype: 'year' })
assert.ok(greenYear.total > greenMonth.total && greenMonth.total > greenDay.total)
greenYear.rows.forEach((r) => { if (r.key === 'pv' || r.key === 'wind') assert.ok(r.carbon > 0); else assert.equal(r.carbon, 0) })
const monitor = H['upgrade/green_monitor']({})
assert.equal(monitor.rows.find((r) => r.key === 'storage').output > 100, true)
pass('绿电周期、功率单位及减排边界')

// 吞吐量录入联动分析、公司报表、节能报告和碳强度。
const entry = H['upgrade/entry_handling']({ month: '2026-11' }).list
const beforeThroughput = sum(entry, 'total')
const beforeIntensity = H['upgrade/carbon_summary']({ ptype: 'month' }).intensity
const changed = entry.map((r, i) => Object.assign({}, r, i === 0 ? { foreign: r.foreign + 1200 } : {}))
H['upgrade/entry_handling_save']({ month: '2026-11', rows: changed })
const afterThroughput = sum(H['upgrade/handling_report']({ month: '2026-11' }).list, 'total')
close(afterThroughput, beforeThroughput + 1200, 0.01)
close(H['upgrade/energy_analysis']({ ptype: 'month', dim: 'company' }).summary.throughput, afterThroughput, 0.1)
close(sum(H['upgrade/company_report']({ ptype: 'month' }).list, 'throughput'), afterThroughput, 0.1)
close(H['upgrade/saving_report']({ cycle: 'month' }).summary.throughput, afterThroughput, 0.1)
assert.ok(H['upgrade/carbon_summary']({ ptype: 'month' }).intensity < beforeIntensity)
pass('吞吐量录入跨页面联动')

// 综合分析的趋势、汇总与目标共用周期内核和人工补录目标。
for (const ptype of ['day', 'month', 'year']) {
  const analysis = H['upgrade/energy_analysis']({ ptype, dim: 'company' })
  close(analysis.series.cur.reduce((a, b) => a + b, 0) / 10000, analysis.summary.elec, 0.08)
  const assessed = H['upgrade/energy_assess']({ ptype, kind: 'company', type: 'elec', month: '2026-11' })
  close(analysis.summary.target, assessed.summary.target, 0.04)
}
const analysisTargetBefore = H['upgrade/energy_analysis']({ ptype: 'month', dim: 'company' }).summary.target
const analysisTargetRows = H['upgrade/entry_target']({ month: '2026-11' }).list
const originalElecTarget = analysisTargetRows[0].elec
analysisTargetRows[0].elec = originalElecTarget * 2
H['upgrade/entry_target_save']({ month: '2026-11', rows: analysisTargetRows })
const analysisTargetAfter = H['upgrade/energy_analysis']({ ptype: 'month', dim: 'company' }).summary.target
close(analysisTargetAfter - analysisTargetBefore, originalElecTarget, 0.03)
pass('综合分析趋势、汇总与补录目标联动')

// 节能报告趋势及季度边界。
const quarter = H['upgrade/saving_report']({ cycle: 'quarter' })
assert.deepEqual(quarter.trend.labels, ['10月', '11月', '12月'])
assert.equal(quarter.trend.cur.length, 3)
pass('节能报告季度与趋势')

// 报告归档只初始化一次，再次读取保留同一归档时间。
const monthlyArchive = H['upgrade/saving_report']({ cycle: 'month' })
const monthlyArchiveAgain = H['upgrade/saving_report']({ cycle: 'month' })
assert.ok(monthlyArchive.archive.some((a) => a.key === 'month|2026-11'))
assert.equal(monthlyArchive.generated, monthlyArchiveAgain.generated)
assert.ok(monthlyArchiveAgain.archive.some((a) => a.key === 'quarter|2026-Q4'))
pass('节能报告周期归档与持久化')

// 预警配置重算、确认及刷新后的持久化。
const warning = H['upgrade/energy_warnings']({}).list[0]
const configured = H['upgrade/energy_warning_config']({ level: warning.level, name: warning.name, limit: warning.value * 0.5 })
const configuredRow = configured.list.find((w) => w.id === warning.id)
assert.equal(configuredRow.status, '超限')
const acknowledged = H['upgrade/energy_warning_ack']({ id: warning.id })
assert.ok(acknowledged.list.find((w) => w.id === warning.id).ackTime)
assert.ok(H['upgrade/energy_warnings']({}).list.find((w) => w.id === warning.id).ackTime)
pass('预警阈值、确认与持久化')

// 绿电专用因子必须同时驱动绿电报表和首页 / 碳核算节碳量。
const greenCarbonBefore = H['upgrade/green_report']({ ptype: 'month' }).carbon
H['upgrade/carbon_factor_save']({ id: 7, factor: -0.4 })
const greenCarbonAfter = H['upgrade/green_report']({ ptype: 'month' }).carbon
assert.ok(greenCarbonAfter < greenCarbonBefore)
close(H['upgrade/carbon_summary']({ ptype: 'month' }).greenCarbon, greenCarbonAfter, 0.03)
H['upgrade/carbon_factor_reset']({})
pass('绿电因子维护与节碳量联动')

// 因子修改影响核算，历史真实记录，重置恢复默认值。
const carbonBefore = H['upgrade/carbon_summary']({ ptype: 'month' }).total
const savedFactor = H['upgrade/carbon_factor_save']({ id: 1, factor: 0.6 })
assert.equal(savedFactor.history[1][0].from, '0.5568')
assert.equal(savedFactor.history[1][0].to, '0.6')
assert.ok(H['upgrade/carbon_summary']({ ptype: 'month' }).total > carbonBefore)
assert.equal(H['upgrade/carbon_factors']({}).history[1].length, 1)
const resetFactor = H['upgrade/carbon_factor_reset']({})
assert.equal(resetFactor.list.find((f) => f.id === 1).factor, 0.5568)
assert.deepEqual(resetFactor.history, {})
pass('碳因子生效、历史及持久化')

// 维护工单新增、处理、验收与汇总。
const ordersBefore = H['upgrade/meter_orders']({})
const added = H['upgrade/meter_order_add']({ meter: ordersBefore.meterOptions[0], alarm: '通讯中断', owner: '王磊', remark: '现场检查' })
assert.equal(added.summary.month, ordersBefore.summary.month + 1)
const orderId = added.list[0].id
const processing = H['upgrade/meter_order_update']({ id: orderId })
assert.equal(processing.list.find((o) => o.id === orderId).status, '处理中')
const completed = H['upgrade/meter_order_update']({ id: orderId })
const completedOrder = completed.list.find((o) => o.id === orderId)
assert.equal(completedOrder.status, '已完成')
assert.match(completedOrder.fixTime, /^\d{4}-\d{2}-\d{2} (?:[01]\d|2[0-3]):[0-5]\d$/)
assert.ok(completed.summary.done > ordersBefore.summary.done)
assert.equal(H['upgrade/meter_orders']({}).list.find((o) => o.id === orderId).status, '已完成')
pass('维护工单全流程与持久化')

// 手动推送更新日志和汇总，时间合法。
const logsBefore = H['upgrade/push_logs']({})
const logsAfter = H['upgrade/push_log_manual']({})
assert.equal(logsAfter.summary.today, logsBefore.summary.today + 1)
assert.equal(logsAfter.summary.success, logsBefore.summary.success + 1)
assert.equal(logsAfter.list.length, logsBefore.list.length + 1)
logsAfter.list.forEach((x) => assert.match(x.time, /^\d{4}-\d{2}-\d{2} (?:[01]\d|2[0-3]):[0-5]\d$/))
pass('推送日志、汇总与时间')

// 五类定制报表共用正式页面数据，模板可保存、更新、复用和删除。
for (const source of ['company', 'device', 'loss', 'handling', 'green']) {
  const report = H['upgrade/custom_report']({ source, ptype: 'month' })
  assert.ok(report.rows.length > 0)
  assert.ok(report.config.metrics.length > 0)
  assert.equal(report.source, source)
}
const savedTemplate = H['upgrade/custom_report_template_save']({ name: '公司月度能效', source: 'company', ptype: 'month', metrics: ['elec', 'tce', 'throughput'] })
assert.equal(savedTemplate.list.length, 1)
assert.equal(savedTemplate.item.metrics.length, 3)
const updatedTemplate = H['upgrade/custom_report_template_save']({ id: savedTemplate.item.id, name: '公司月度能效复用', source: 'company', ptype: 'month', metrics: ['elec', 'tce'] })
assert.equal(updatedTemplate.list.length, 1)
assert.equal(updatedTemplate.item.name, '公司月度能效复用')
assert.equal(H['upgrade/custom_report']({ source: 'company', ptype: 'month' }).templates[0].name, '公司月度能效复用')
assert.equal(H['upgrade/custom_report_template_delete']({ id: savedTemplate.item.id }).list.length, 0)
pass('定制报表数据源与模板全流程')

// 实时采集的当日量与小时曲线积分一致。
for (const type of ['elec', 'water', 'oil', 'gas']) {
  const d = H['upgrade/collect']({ type })
  const raw = d.hours.reduce((a, b) => a + b, 0)
  const expected = type === 'elec' ? raw / 10 : type === 'oil' ? raw * 60 : raw
  close(d.summary.today, expected, 0.2)
  assert.equal(d.summary.peak, Math.max(...d.hours))
}
pass('实时采集曲线、峰值与当日量')

// 权限配置保存后重新读取。
const roles = H['upgrade/roles']({}).list.slice()
roles.push({ id: 999, name: '临时核查角色', code: 'ROLE_CHECK', users: 0, menus: '首页' })
H['upgrade/permission_save']({ kind: 'roles', list: roles })
assert.ok(H['upgrade/roles']({}).list.some((r) => r.id === 999))
pass('权限配置持久化')

// 组织与排班基础规则。
assert.equal(ORG.length, 119)
assert.equal(ORG.filter((o) => o.letter).length, 88)
const schedule = H['upgrade/team/schedule']({ deptId: 11, start: '2026-11-01', days: 4 })
assert.deepEqual(schedule.cols.map((c) => c.day), ['A', 'C', 'D', 'B'])
assert.deepEqual(schedule.cols.map((c) => c.night), ['B', 'A', 'C', 'D'])
pass('四级组织与四组两班倒')

// 独立大屏复用首页、综合分析、设备和绿电数据，不另起统计口径。
const screen = H['upgrade/energy_screen']({ ptype: 'year' })
const screenHome = H['upgrade/home_energy']({ ptype: 'year' })
const screenAnalysis = H['upgrade/energy_analysis']({ ptype: 'year', dim: 'company' })
assert.equal(screen.summary.tce, screenHome.totalTce)
assert.equal(screen.summary.carbon, screenHome.carbon.total)
assert.equal(screen.summary.elec, screenAnalysis.summary.elec)
assert.equal(screen.summary.target, screenAnalysis.summary.target)
assert.equal(screen.devices.total, 228)
assert.equal(screen.devices.list.length, 6)
assert.equal(screen.green.generation.length, 12)
assert.equal(screen.green.carbon.length, 12)
assert.ok(screen.green.generation.reduce((a, b) => a + b, 0) > 0 && screen.green.carbon.reduce((a, b) => a + b, 0) > 0)
const screenDay = H['upgrade/energy_screen']({ ptype: 'day' })
assert.equal(screenDay.summary.tce, H['upgrade/home_energy']({ ptype: 'day' }).totalTce)
assert.equal(screenDay.energyTrend.x.length, 24)
pass('能源大屏跨页面同源与周期联动')

// 新版驾驶舱：考核卡片、等效植树单位、负面能耗预警与多个超标设备。
assert.equal(screen.assessment.length, 4)
assert.equal(screen.greenOverview.treesUnit, '颗')
assert.equal(screen.mapAssets.length, 4)
assert.equal(screen.greenOverview.facilities.length, 5)
assert.ok(screen.forecast.actual.some((v) => v === null))
assert.ok(screen.greenTrendByType.pv.generation.length === 12)
assert.ok(screen.warningDevices.length > 1)
assert.ok(screen.warningDevices.every((w) => w.actual > w.target && w.exceed > 0 && w.advice))
assert.equal(screen.devices.warnings, screen.warningDevices.length)
pass('能源大屏视觉字段与超标设备预警')

// 模板骨架版大屏：唯一环形（绿电构成含外购）、用能横柱折标透明、双主线周期粒度。
assert.equal(screen.greenComposition.length, 6)
assert.equal(screen.greenComposition[5].key, 'purchase')
assert.equal(screen.greenComposition[5].self, false)
assert.ok(screen.greenComposition.every((g) => g.value > 0 && g.ratio > 0 && g.basis))
assert.ok(Math.abs(screen.greenComposition.reduce((a, b) => a + b.ratio, 0) - 100) < 0.5)
assert.equal(screen.greenSupply.purchased, screen.greenComposition[5].value)
assert.ok(screen.greenSupply.self + screen.greenSupply.purchased === screen.greenSupply.total ||
  Math.abs(screen.greenSupply.self + screen.greenSupply.purchased - screen.greenSupply.total) < 1)
assert.equal(screen.energyBars.length, 4)
assert.ok(screen.energyBars.every((b) => b.factorLabel && b.tce > 0 && b.ratio > 0 && b.caption))
assert.equal(screen.kpis.length, 4)
assert.equal(screen.kpis[3].unit, '颗')
assert.equal(screen.axis.type, 'year')
assert.equal(screen.overviewTrend.x.length, 12)
assert.equal(screen.overviewTrend.energy.cur.length, 12)
assert.equal(screen.overviewTrend.green.cur.length, 12)
assert.equal(screen.greenFacilities.length, 6)
assert.equal(screen.greenFacilities[5].key, 'purchase')
assert.ok(screen.greenFacilities.every((f) => f.day >= 0 && f.month >= 0 && f.year >= 0 && f.cumulative > 0))
const screenMonth = H['upgrade/energy_screen']({ ptype: 'month' })
assert.equal(screenMonth.axis.type, 'month')
assert.equal(screenMonth.axis.x.length, 30)
assert.equal(screenMonth.greenTrendByPeriod.pv.x.length, 30)
assert.equal(screenDay.greenTrendByPeriod.pv.x.length, 24)
assert.equal(screenDay.overviewTrend.x.length, 24)
assert.equal(Object.keys(screen.greenTrendByPeriod).length, 6)
pass('模板骨架大屏：绿电含外购、折标透明与日月年双主线')

console.log(`\n${results.length} 项业务检查全部通过`)
