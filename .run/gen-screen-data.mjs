// 从现有能源数据层导出三周期真实口径，供独立模板大屏使用
import { UPGRADE_HANDLERS as H } from '../.run/ut/upgrade.mjs'
import fs from 'fs'
import path from 'path'

const root = path.resolve('E:/otherProject/energy_2612_v4')
const periods = {}
for (const p of ['day', 'month', 'year']) {
  periods[p] = H['upgrade/energy_screen']({ ptype: p })
}

const y = periods.year
const warns = y.warningDevices || []

// 地图标记点：沿用模板「气泡标题条 + 倒三角定位针」形式，换成能源设施。
// lon/lat 为唐山市 GeoJSON 底图（gisBaseMap.svg）上的真实地理位置，
// 前端 item8 用 gisProj.js 投影换算为容器百分比。
const MAP_MARKERS = [
  { title: '京唐港区能源站', type: 'normal', level: '运行正常', category: '综合供能', lon: 118.85, lat: 39.45,
    desc: '承担京唐港区供电、供水与供热统一计量，实时采集 24 类表计数据' },
  { title: '曹妃甸光伏电站', type: 'normal', level: '发电中', category: '光伏发电', lon: 118.50, lat: 39.24,
    desc: '装机 4,200 kW，日/月/年发电量按周期同步接入绿电产能口径' },
  { title: '丰南风电场', type: 'normal', level: '并网稳定', category: '风力发电', lon: 117.85, lat: 39.20,
    desc: '风机组并网运行，出力随风速波动，计入绿电供应构成' },
  { title: '门机 MQ037', type: 'warning', level: '超标预警', category: '重点设备', lon: 118.42, lat: 39.02,
    desc: '单位能耗超指标 35.6%，建议核查作业计划与空载时长' },
  { title: '岸电示范覆盖区', type: 'normal', level: '稳定', category: '岸电应用', lon: 119.08, lat: 39.24,
    desc: '靠港船舶岸电覆盖率统计，替代辅机燃油消耗' },
  { title: '储能充电桩集群', type: 'warning', level: '负荷偏高', category: '储能充电', lon: 117.97, lat: 40.19,
    desc: '储能充放电与充电桩负荷协同，尖峰时段负荷偏高需关注' }
]

// 港口地名小标签（GIS 底图上的港口作业区标注；区县名由底图 SVG 自带）
const MAP_PLACES = [
  { name: '京唐港', lon: 119.28, lat: 39.02 },
  { name: '曹妃甸港区', lon: 118.72, lat: 38.96 },
  { name: '矿石码头', lon: 118.12, lat: 39.12 },
  { name: '集装箱泊位', lon: 119.02, lat: 39.08 }
]

const ALERT_EVENTS = [
  { level: '【超标预警】', content: '门机-MQ037 单位能耗超指标 35.6%，建议核查作业计划', date: '21:47', levelType: '超标预警' },
  { level: '【设备异常】', content: '2# 皮带机空载运行时长偏长，建议优化启停时序', date: '20:32', levelType: '设备异常' },
  { level: '【用能异常】', content: '夜间照明回路功率因数低于考核阈值', date: '19:05', levelType: '用能异常' },
  { level: '【发电异常】', content: '曹妃甸光伏 3# 组串发电效率环比下降 4.2%', date: '17:26', levelType: '发电异常' },
  { level: '【能耗波动】', content: '生活用水管网瞬时流量异常，建议排查漏损', date: '15:48', levelType: '能耗波动' },
  { level: '【指标提醒】', content: '本月综合能耗接近目标值，需关注后段作业量', date: '14:10', levelType: '指标提醒' }
]

const TODO_TASKS = [
  { level: '【整改任务】', content: '门机 MQ037 单位能耗超标复核与作业优化', date: '09:12', state: '紧急' },
  { level: '【巡检任务】', content: '光伏组串效率下降现场核查与清洗排期', date: '08:45', state: '进行中' },
  { level: '【补录任务】', content: '分区电/水/气表计数据人工补录与校验', date: '07:30', state: '待处理' },
  { level: '【审核任务】', content: '月度用能考核指标与目标值确认', date: '昨日', state: '已排期' },
  { level: '【维护任务】', content: '储能系统充放电策略优化与负荷错峰', date: '昨日', state: '进行中' },
  { level: '【归档任务】', content: '节能分析报告自动生成与归档检查', date: '昨日', state: '待处理' }
]

// 重点设备能耗明细：取自真实超标设备，不足补齐
const DEVICE_TABLE = warns.slice(0, 8).map((w, i) => ({
  device: w.device,
  energy: Math.round(w.actual * (12 + i * 1.7) * 10) / 10,
  ratio: (100 / Math.max(8, warns.length) - i * 1.3).toFixed(1) + '%',
  unit: w.actual.toFixed(2),
  target: w.target.toFixed(2),
  exceed: '+' + w.exceed.toFixed(1) + '%',
  status: w.exceed > 25 ? '预警' : w.exceed > 12 ? '关注' : '正常'
}))
while (DEVICE_TABLE.length < 6) {
  DEVICE_TABLE.push({ device: '设备-' + (DEVICE_TABLE.length + 1), energy: 120.5, ratio: '8.2%', unit: '0.88', target: '0.90', exceed: '-2.2%', status: '正常' })
}

const RADAR = {
  indicators: [
    { name: '电力', max: 100 }, { name: '水耗', max: 100 }, { name: '油料', max: 100 },
    { name: '燃气', max: 100 }, { name: '吞吐量', max: 100 }, { name: '碳排', max: 100 }
  ],
  current: [92.4, 88.1, 95.6, 90.3, 86.7, 93.2],
  previous: [84.2, 82.6, 88.9, 85.1, 79.4, 86.5]
}

const STATIC = { MAP_MARKERS, MAP_PLACES, ALERT_EVENTS, TODO_TASKS, DEVICE_TABLE, RADAR }

const body =
  "import { reactive } from 'vue'\n\n" +
  'export const PERIOD_DATA = ' + JSON.stringify(periods, null, 2) + '\n\n' +
  'export const STATIC = ' + JSON.stringify(STATIC, null, 2) + '\n\n' +
  "export const screenState = reactive({ period: 'year' })\n" +
  'export function setPeriod (p) { if (PERIOD_DATA[p]) screenState.period = p }\n' +
  'export function current () { return PERIOD_DATA[screenState.period] }\n' +
  'export const PERIOD_LABELS = [\n' +
  "  { label: '日', value: 'day', name: '24 小时' },\n" +
  "  { label: '月', value: 'month', name: '当月每日' },\n" +
  "  { label: '年', value: 'year', name: '全年每月' }\n" +
  ']\n'

const outDir = path.join(root, 'screen-template/src/data')
fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(path.join(outDir, 'energy.js'), body, 'utf8')
console.log('written', path.join(outDir, 'energy.js'), body.length, 'bytes')
console.log('periods:', Object.keys(periods), 'markers:', MAP_MARKERS.length, 'devices:', DEVICE_TABLE.length)
