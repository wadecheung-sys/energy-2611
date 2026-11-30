/**
 * 本地菜单数据（对应后端接口 common/goMainPage 与 common/main_nav 的返回结构）
 * --------------------------------------------------------------
 * 原工程的 62 条路由全部为 hidden，左侧模块导航、页签菜单完全由后端菜单接口下发。
 * 此处按业务域把 pages/ 下的页面组织成 7 个模块（与 newSlider.vue 内置的 7 个模块图标一一对应），
 * 字段结构与 auth.js / newSlider.vue 消费的字段保持一致：
 *   模块：id, pid, name, path, component, redirect, icon, has_auth, order, meta, children
 *   页面：id, pid, name（取组件路径 slug，保证全局唯一，避免与静态路由中文名重名）, path, component, order, meta
 * 不纳入菜单的页面：demo/（原园区通用页面）、*_bak / *copy* / *_old 副本、详情页与打印页、login / bigScreen / index / 404；
 * 以及原工程未完成的占位页（空模板：能耗评估 / 权限配置；仅标题文字：能耗统计；仅空表单无取数逻辑：三维变电所 / 电梯管理 / 停车列表 / 停车监测）与只能作为子组件使用的文件（设备档案、光伏曲线明细）。
 */

function m (id, name, icon, path, redirect, children) {
  return {
    id: String(id), pid: '0', name, path, redirect,
    component: 'energy/energyIndex',
    icon, has_auth: true, display: '1', order: String(id - 1000),
    meta: { title: name, icon: '' },
    children: children.map((c, i) => ({
      id: String(id * 100 + i + 1), pid: String(id),
      name: c[2].replace(/\//g, '-'), path: c[1], component: c[2],
      index: c[2].split('/').pop(), order: String(i + 1),
      meta: { title: c[0], icon: '' }, children: []
    }))
  }
}

export const MODULES = [
  m(1001, '公司用能', 'gongsiyongneng', '/m-company', '/energyAnalysis', [
    ['能耗分析', '/energyAnalysis', 'energy/energyAnalysis'],
    ['能耗数据', '/energyData', 'energy/energyData'],
    ['能耗排名', '/energyRank', 'energy/energyRank'],
    ['能耗对比', '/energyComparison', 'energy/energyComparison'],
    ['能耗评价', '/energyEvaluation', 'energy/energyEvaluation'],
    ['能源平衡', '/energyBalance', 'energy/energyBalance'],
    ['能流图', '/energyFlowDiagram', 'energy/energyFlowDiagram'],
    ['需求分析', '/energyDemandAnalysis', 'energy/energyDemandAnalysis'],
    ['能耗详情', '/energyInfo', 'energy/energyInfo'],
    ['能耗现状', '/energycurrentPicture', 'energy/energycurrentPicture'],
    ['流程能耗', '/tsg_overall_trend', 'energy/tsg_overall_trend'],
    ['总体态势', '/situationSummary', 'situation/summarySituation'],
    ['全局态势', '/situationTotal', 'situation/totalSituation'],
    ['运营态势', '/situationOperation', 'situation/operationSituation'],
    ['管理态势', '/situationManage', 'situation/manageSituation'],
    ['综合能耗', '/colligationEnergy', 'colligation/colligationEnergy'],
    ['园区综合能耗', '/parkColligationEnergy', 'colligation/parkColligationEnergy']
  ]),
  m(1002, '用能考核', 'yongnengkaohe', '/m-assess', '/energyPb', [
    ['班组排班', '/energyPb', 'energy/energyPb'],
    ['班组考核', '/energyBz', 'energy/energyBz'],
    ['能耗考核', '/powerCheck', 'energy/powerCheck'],
    ['定额管理', '/energyQuota', 'energy/energyQuota'],
    ['定额设置', '/quotaConfig', 'energy/quotaConfig'],
    ['月报表', '/monthlyIndex', 'monthlyReport/monthlyIndex'],
    ['可比月报表', '/monthepkb', 'monthlyReport/monthepkb'],
    ['可比累计表', '/monthepkblj', 'monthlyReport/monthepkblj'],
    ['可比详情表', '/monthepkbxq', 'monthlyReport/monthepkbxq'],
    ['能源数据', '/monthepjsny', 'monthlyReport/monthepjsny'],
    ['国标数据', '/monthepjsgb', 'monthlyReport/monthepjsgb'],
    ['基础对国标', '/monthepjsjcgb', 'monthlyReport/monthepjsjcgb'],
    ['公司报表', '/monthepgsbb', 'monthlyReport/monthepgsbb'],
    ['国标对比表', '/monthepgsbbdgb', 'monthlyReport/monthepgsbbdgb'],
    ['集团累计报表', '/cumuLative', 'monthlyReport/cumuLative'],
    ['报表监测', '/reportMonitor', 'monthlyReport/monitor'],
    ['客户电报表', '/customerElectricityReport', 'customer/customerElectricityReport'],
    ['客户水报表', '/customerWaterReport', 'customer/customerWaterReport']
  ]),
  m(1003, '电力监控', 'dianlijiankong', '/m-electric', '/electricityMonitor', [
    ['电力监控', '/electricityMonitor', 'electric/electricityMonitor'],
    ['电力分析', '/electricityAnalysis', 'electric/electricityAnalysis'],
    ['电力监控基础', '/electricityMonitorBase', 'electric/electricityMonitorBase'],
    ['电力报表', '/electricityReport', 'electric/electricityReport'],
    ['电能质量评估', '/powerQualityAssessment', 'powerQualityAssessment'],
    ['仪表报表', '/instrumentReport', 'instrument/instrumentReport'],
    ['分表报表', '/ePReport', 'meter/EPReport'],
    ['光伏监测', '/photovoltaicMonitoring', 'photovoltaic/photovoltaicMonitoring'],
    ['光伏管理', '/photovoltaicManage', 'photovoltaic/photovoltaicManage'],
    ['光伏曲线', '/photovoltaicCurve', 'photovoltaic/photovoltaicCurve'],
    ['光伏告警', '/photovoltaicAlarm', 'photovoltaic/photovoltaicAlarm'],
    ['光伏出力', '/outleLoad', 'photovoltaic/outleLoad'],
    ['三维运维', '/threeOperator', 'three/threeOperator'],
    ['三维首页', '/threeIndex', 'three/threeIndex']
  ]),
  m(1004, '水利监测', 'shuilijiance', '/m-water', '/waterMonitoring', [
    ['水监测', '/waterMonitoring', 'water/waterMonitoring'],
    ['水分析', '/waterAnalysis', 'water/waterAnalysis'],
    ['水报表', '/waterReport', 'water/waterReport'],
    ['生活用水', '/lifeWater', 'water/lifeWater'],
    ['供水监测', '/waterSupply', 'infrastructureMonitoring/waterSupply'],
    ['水箱', '/waterTank', 'coldSource/waterTank']
  ]),
  m(1005, '加油车监测', 'jiayouchejiance', '/m-oil', '/oilIndex', [
    ['加油车监测', '/oilIndex', 'oil/oilIndex'],
    ['加油车监控', '/oilcarMonitoring', 'oil/oilcarMonitoring1'],
    ['油分析', '/oilAnalysis', 'oil/oilAnalysis'],
    ['加油车报表', '/oilcarReport', 'oil/oilcarReport'],
    ['油报表', '/oilReport', 'oil/oilReport'],
    ['气体监测', '/gasMonitoring', 'gas/gasMonitoring'],
    ['气体分析', '/gasAnalysis', 'gas/gasAnalysis'],
    ['气体报表', '/gasReport', 'gas/gasReport'],
    ['冷源监测', '/coldSource', 'coldSource/coldSource'],
    ['冷源图表', '/coldSourceChart', 'coldSource/coldSourceChart'],
    ['冷源三维', '/coldSource3D', 'coldSource/3Dmonitor'],
    ['冷却塔', '/coolingTower', 'coldSource/coolingTower'],
    ['热泵', '/hotSource', 'coldSource/hotSource'],
    ['冷源运行报告', '/coldSourceRunningReport', 'coldSource/coldSourceRunningReport'],
    ['热源建筑', '/hotBuilding', 'hotSource/hotBuilding'],
    ['新风机组', '/freshAir', 'freshAir/freshAir'],
    ['照明监测', '/lightingMonitoring', 'light/lightingMonitoring'],
    ['照明配置', '/lightingConfig', 'light/lightingConfig'],
    ['空调监测', '/airConditionMonitoring', 'airCondition/airConditionMonitoring'],
    ['空调配置', '/airConditionConfig', 'airCondition/airConditionConfig']
  ]),
  m(1006, '数据补录', 'shujubulu', '/m-data', '/oliData', [
    ['油数据', '/oliData', 'dataRepair/oliData'],
    ['气数据', '/fuelGasData', 'dataRepair/fuelGasData'],
    ['电数据', '/elecData', 'dataRepair/elecData'],
    ['水数据', '/waterData', 'dataRepair/waterData'],
    ['协力单位能源', '/xieliData', 'dataRepair/xieliData'],
    ['无人平板车', '/wurenData', 'dataRepair/wurenData'],
    ['加油机', '/jiayoujiData', 'dataRepair/jiayoujiData'],
    ['目标值', '/mubiaoData', 'dataRepair/mubiaoData'],
    ['吞吐量数据', '/handlingCapacityData', 'dataRepair/handlingCapacityData'],
    ['干散货数据', '/gansanhuoData', 'dataRepair/gansanhuoData'],
    ['预算指标', '/budgetData', 'dataRepair/budgetData'],
    ['艘次数据', '/shouciData', 'dataRepair/shouciData'],
    ['营业额数据', '/yingyeData', 'dataRepair/yingyeData'],
    ['公司系数', '/coefficientData', 'dataRepair/coefficientData'],
    ['班组管理', '/groupData', 'dataRepair/groupData'],
    ['数据管理', '/dataManage', 'dataManage/dataManage']
  ]),
  m(1007, '系统管理', 'xitongguanli', '/m-system', '/alermManage', [
    ['报警管理', '/alermManage', 'alarm/alermManage'],
    ['报警配置', '/alermConfigure', 'alarm/alermConfigure'],
    ['通讯报警', '/communicationAlarm', 'alarm/communicationAlarm'],
    ['消息管理', '/msgManagement', 'msgManagement/msgManagement'],
    ['消息配置', '/msgConfigure', 'msgManagement/msgConfigure'],
    ['消息查看', '/msgCheck', 'msgManagement/msgCheck'],
    ['权限管理', '/customerData', 'dataRepair/customerData'],
    ['操作记录', '/adminLogs', 'logs/adminLogs'],
    ['运行日志', '/operaterLogs', 'logs/operaterLogs'],
    ['登入登出记录', '/userLogs', 'logs/userLogs'],
    ['设备管理', '/deviceManagement', 'deviceManagement/deviceManagement'],
    ['设备台账', '/deviceLedger', 'device/deviceMonitor/deviceLedger'],
    ['设备台账管理', '/deviceLedgerManage', 'device/deviceMonitor/deviceLedgerManage'],
    ['设备报废', '/deviceDiscard', 'device/deviceMonitor/deviceDiscard'],
    ['设备基础信息', '/basicInformation', 'device/basicInformation'],
    ['维保计划', '/maintainPlan', 'device/maintainManage/maintainPlan'],
    ['处理维保计划', '/handleMaintainPlan', 'device/maintainManage/handleMaintainPlan'],
    ['维保工单', '/maintainWorkorder', 'device/maintainManage/maintainWorkorder'],
    ['我的维保工单', '/myMaintainWorkorder', 'device/maintainManage/myMaintainWorkorder'],
    ['报修管理', '/malfunctionRepair', 'device/repairManage/malfunctionRepair'],
    ['维修工单', '/protectWorkorder', 'device/analysis/protectWorkorder'],
    ['我的维修工单', '/myProtectWorkorder', 'device/analysis/myProtectWorkorder'],
    ['故障分析', '/faultAnalysis', 'device/analysis/faultAnalysis'],
    ['备件管理', '/spareParts', 'device/spareParts/spareParts'],
    ['备件入库', '/sparePartsIn', 'device/spareParts/sparePartsIn'],
    ['备件出库', '/sparePartsOut', 'device/spareParts/sparePartsOut'],
    ['备件出库申请', '/sparePartsOutApply', 'device/spareParts/sparePartsOutApply'],
    ['待审批', '/pendingApproval', 'device/approval/pendingApproval'],
    ['已审批', '/approved', 'device/approval/approved'],
    ['审批', '/approval', 'device/approval/approval'],
    ['领用申请', '/applyForPart', 'device/applyForPart'],
    ['投资管理', '/investManagement', 'invest/investManagement'],
    ['投资列表', '/investList', 'invest/investList'],
    ['投资日志', '/investLogList', 'invest/investLogList'],
    ['三维园区', '/modelPark', 'models/park'],
    ['配电房', '/bigRoom', 'models/bigRoom'],
    ['小房间', '/smallRoom', 'models/smallRoom'],
    ['三维首页', '/modelParkIndex', 'models/modelWrap'],
    ['视频监控', '/videoManage', 'videoManage'],
    ['消防监控', '/fireMonitoring', 'fireMonitoring'],
    ['周界分析', '/carAnalysis', 'car/carAnalysis'],
    ['停车场', '/parkingIndex', 'parking/parkingIndex'],
    ['停车地图', '/parkingMap', 'parking/parkingMap'],
    ['电梯监测', '/elevatorMonitorList', 'elevator/elevatorMonitorList'],
    ['电梯清单', '/elevatorInfoList', 'elevator/elevatorInfoList'],
    ['门禁记录', '/accessControlRecords', 'infrastructureMonitoring/accessControlRecords'],
    ['ATS 监测', '/atsMonitoring', 'infrastructureMonitoring/atsMonitoring'],
    ['配电柜监测', '/headerCabinetMonitoring', 'infrastructureMonitoring/headerCabinetMonitoring'],
    ['气体监测', '/oGasMonitoring', 'infrastructureMonitoring/oGasMonitoring'],
    ['PUE', '/pue', 'infrastructureMonitoring/PUE'],
    ['UPS 监测', '/UPSMonitoring', 'infrastructureMonitoring/UPSMonitoring'],
    ['会议室', '/meeting', 'infrastructureMonitoring/meeting'],
    ['建筑', '/buildingIndex', 'building/buildingIndex'],
    ['经营状态', '/businessState', 'projectCase/businessState'],
    ['整体项目', '/overAllProject', 'projectCase/overAllProject'],
    ['系统案例', '/systemCases', 'projectCase/systemCases'],
    ['成功案例', '/cases', 'cases/cases'],
    ['租费管理', '/sjfIndex', 'sjf/sjfIndex'],
    ['电表管理', '/elecMeterManagement', 'sjf/elecMeterManagement'],
    ['费率设置', '/rateSetting', 'sjf/rateSetting'],
    ['费率记录', '/rateRecord', 'sjf/rateRecord'],
    ['房源清单', '/houseList', 'sjf/house/list'],
    ['电费报表', '/sjfElecChargeReport', 'sjf/report/sjfElecChargeReport'],
    ['电报表', '/sjfElecReport', 'sjf/report/sjfElecReport'],
    ['财务报表', '/sjfFinancialReport', 'sjf/report/sjfFinancialReport']
  ])
]

const byId = {}
MODULES.forEach((mod) => { byId[mod.id] = mod })

/** 深拷贝：permission.js 的 filterAsyncRouter 会就地改写 component（字符串→加载函数），必须每次返回全新对象 */
function clone (mod) {
  return JSON.parse(JSON.stringify(mod))
}

/** 首页模块列表：common/goMainPage */
export function modules () {
  return MODULES.map(clone)
}

/** 模块菜单树：common/main_nav —— 请求的模块置首（newSlider.vue 取 res[0] 作为落地模块） */
export function menuTree (parentId) {
  const list = MODULES.slice()
  const idx = list.findIndex((mod) => mod.id === String(parentId))
  if (idx > 0) list.unshift(list.splice(idx, 1)[0])
  return list.map(clone)
}

export function findModule (id) {
  return byId[String(id)] || null
}
