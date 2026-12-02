/**
 * 升级 / 新增模块的本地数据（依据《能源综合管控平台与河港集团数据中台对接技术规格书》
 * 与《唐山港能源系统功能及报价》的必要内容）
 *   双碳管理：碳排放核算 / 碳排放因子 / 碳分解核算 / 碳效码
 *   计量表计：水电表数据（变电所、单位、进出线占比、中台同步）/ 水电表维护（完好率、报警、修复时间）
 *   数据对接：门机单机计量（5 台）/ 河港集团数据中台推送（228 台港机）/ 推送日志
 *   节能分析：综合能耗分析 / 能耗预警 / 能效考核 / 空载损耗 / 异常诊断 / 节能评估报告
 *   报表优化：重点设备能耗报表 / 线损率报表 / 作业量报表 / 绿电报表
 *   权限管理：组织机构 / 角色 / 用户
 * 口径：年用电 5424.70 万 kWh、年用水 76.0 万 t、年用气 46.3 万 m³、柴油 232262 L、汽油 96310 L；
 *       碳排放 = 活动水平 × 因子（因子表可维护，默认值见 CARBON_FACTORS）。
 */

// ---------------------------------------------------------------- 基础维度
import { GROUP, COMPANIES as ORG_COMPANIES, DEPARTMENTS as ORG_DEPTS, TEAMS as ORG_TEAMS, COMPANY_NAMES, DEPARTMENT_NAMES, TEAM_NAMES, SHIFT_CYCLE, SHIFT_INFO, scheduleGrid, departmentsOf, teamsOf } from './org.mjs'
import { store } from './store.mjs'

const COMPANIES = COMPANY_NAMES
const COMPANY_W = [0.24, 0.17, 0.26, 0.19, 0.08, 0.06] // 各公司用电占比
const BERTHS = [
  { name: '3#泊位', company: '第一港埠公司' }, { name: '5#泊位', company: '第一港埠公司' },
  { name: '9#泊位', company: '第二港埠公司' }, { name: '12#泊位', company: '第二港埠公司' },
  { name: '20#泊位', company: '集装箱码头公司' }, { name: '26#泊位', company: '集装箱码头公司' },
  { name: '31#泊位', company: '矿石码头公司' }, { name: '36#泊位', company: '液体化工码头公司' }
]
const DEPARTMENTS = DEPARTMENT_NAMES
const TEAMS = TEAM_NAMES
const SUBSTATIONS = [
  { id: 'BD1', name: '1#变电所', company: '第一港埠公司', inName: '1#进线', loops: 8 },
  { id: 'BD2', name: '2#变电所', company: '第一港埠公司', inName: '2#进线', loops: 6 },
  { id: 'BD3', name: '5#变电所', company: '第二港埠公司', inName: '5#进线', loops: 8 },
  { id: 'BD4', name: '7#变电所', company: '第二港埠公司', inName: '7#进线', loops: 6 },
  { id: 'BD5', name: '集装箱变电所', company: '集装箱码头公司', inName: '集箱进线', loops: 10 },
  { id: 'BD6', name: '矿石变电所', company: '矿石码头公司', inName: '矿石进线', loops: 8 },
  { id: 'BD7', name: '化工变电所', company: '液体化工码头公司', inName: '化工进线', loops: 4 },
  { id: 'BD8', name: '丰南变电所', company: '丰南港区', inName: '丰南进线', loops: 6 }
]
const DEVICE_TYPES = [
  { type: '门机', prefix: 'MQ', count: 48, berth: true, perTon: 0.82, gb: 0.90 },
  { type: '卸船机', prefix: 'XS', count: 12, berth: true, perTon: 0.36, gb: 0.40 },
  { type: '装船机', prefix: 'ZC', count: 8, berth: true, perTon: 0.28, gb: 0.32 },
  { type: '皮带机', prefix: 'PD', count: 60, berth: false, perTon: 0.19, gb: 0.22 },
  { type: '岸桥', prefix: 'QC', count: 30, berth: true, perTon: 2.10, gb: 2.40 },
  { type: '场桥', prefix: 'RTG', count: 70, berth: false, perTon: 1.55, gb: 1.80 }
]
const ROOMS = ['1#配电室', '2#配电室', '3#配电室', '5#配电室', '7#配电室', '集装箱配电室', '矿石配电室', '化工配电室', '流机配电室', '皮带机配电室', '岸桥配电室', '丰南配电室']

// ---------------------------------------------------------------- 年度总量与月度分布
const MONTH_W = [0.076, 0.068, 0.080, 0.079, 0.084, 0.088, 0.093, 0.094, 0.086, 0.083, 0.084, 0.085]
const PREV_K = [0.97, 1.04, 0.95, 1.02, 0.96, 1.05, 0.98, 1.03, 0.94, 1.01, 0.99, 1.02] // 同期 / 上年
const ANNUAL = {
  elec: 54247000, // kWh
  water: 760000, // t
  gas: 463000, // m³
  diesel: 232262, // L
  gasoline: 96310 // L
}
const THROUGHPUT = 512400 // TEU（与首页一致，年吞吐量）
const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
const THIS_YEAR = 2026

// ---------------------------------------------------------------- 碳排放因子（可维护）
let CARBON_FACTORS = [
  { id: 1, category: '电力', name: '电网电力（全国平均）', activity: '电量', unit: 'MWh', factor: 0.5568, source: '国家生态环境部公示（2021 年度全国电力平均排放因子）', updated: '2026-01-10', builtin: true },
  { id: 2, category: '电力', name: '华北区域电网', activity: '电量', unit: 'MWh', factor: 0.7374, source: '国家生态环境部公示（区域电网排放因子）', updated: '2026-01-10', builtin: true },
  { id: 3, category: '油品', name: '柴油', activity: '消耗量', unit: 't', factor: 3.0959, source: '国家温室气体清单指南（缺省值）', updated: '2026-01-10', builtin: true },
  { id: 4, category: '油品', name: '汽油', activity: '消耗量', unit: 't', factor: 2.9254, source: '国家温室气体清单指南（缺省值）', updated: '2026-01-10', builtin: true },
  { id: 5, category: '气体', name: '天然气', activity: '消耗量', unit: '万m³', factor: 21.622, source: '国家温室气体清单指南（缺省值）', updated: '2026-01-10', builtin: true },
  { id: 6, category: '水', name: '自来水', activity: '消耗量', unit: '万t', factor: 9.1, source: '地方温室气体核算指南（缺省值）', updated: '2026-01-10', builtin: true },
  { id: 7, category: '绿电', name: '绿电（光伏/风电）减排折算', activity: '发电量', unit: 'MWh', factor: -0.5568, source: '按电网电力排放因子等量扣减', updated: '2026-01-10', builtin: true },
  { id: 8, category: '港口行业', name: '港口机械用柴油（交通运输部）', activity: '消耗量', unit: 't', factor: 3.0959, source: '交通运输部港口行业温室气体排放核算指南', updated: '2026-01-10', builtin: true },
  { id: 9, category: '港口行业', name: '岸电替代船用燃油', activity: '替代油量', unit: 't', factor: 3.114, source: '交通运输部港口行业温室气体排放核算指南', updated: '2026-01-10', builtin: true },
  { id: 10, category: '港口行业', name: '装卸生产单位吞吐量基准', activity: '吞吐量', unit: '万TEU', factor: 2.6, source: '交通运输部港口行业温室气体排放核算指南', updated: '2026-01-10', builtin: true }
]
const DEFAULT_CARBON_FACTORS = CARBON_FACTORS.map((f) => Object.assign({}, f))
CARBON_FACTORS = store.get('carbon_factors', DEFAULT_CARBON_FACTORS).map((f) => Object.assign({}, f))

// ---------------------------------------------------------------- 绿电
const GREEN = {
  pv: { name: '光伏', cap: 4.2, power: 4.2, capUnit: 'MWp', year: 4860000, unit: 'kWh', count: 6 },
  wind: { name: '风电', cap: 2.4, power: 2.4, capUnit: 'MW', year: 5120000, unit: 'kWh', count: 4 },
  storage: { name: '储能', cap: 2.0, power: 1.0, capUnit: 'MWh', year: 1280000, unit: 'kWh', count: 2 },
  shore: { name: '岸电', cap: 0.8, power: 0.8, capUnit: 'MVA', year: 1860000, unit: 'kWh', count: 8 },
  charger: { name: '充电桩', cap: 3.6, power: 3.6, capUnit: 'MW', year: 540000, unit: 'kWh', count: 36 }
}

// ---------------------------------------------------------------- 工具
function rng (seed) {
  let s = seed >>> 0
  return function () {
    s = (s + 0x6D2B79F5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const r2 = (v) => Math.round(v * 100) / 100
const sum = (arr) => arr.reduce((a, b) => a + b, 0)
const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

/** 当前时间（固定在 2026-11-30，保证日月年口径稳定） */
function now () { return new Date(2026, 10, 30, 16, 0, 0) }
const pad2 = (v) => String(v).padStart(2, '0')
function formatTime (d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes())
}

/** 月序列（12 个月），total 为年总量；curMonth 之后月份为 0 */
function monthly (total, key, prev) {
  const k = prev ? PREV_K : null
  return MONTH_W.map((w, i) => {
    const jitter = 0.92 + rng(String(key).length * 97 + i * 13)() * 0.16
    return total * w * jitter * (k ? k[i] : 1)
  })
}
/** 按周期（日/月/年）给出当前期间值与同比 */
function periodValue (total, key, ptype) {
  const m = monthly(total, key, false)
  const pm = monthly(total, key, true)
  const cur = now()
  const mi = cur.getMonth()
  let curV, prevV, label
  if (ptype === 'day') {
    const dayW = 1 / DAYS_IN[mi]
    curV = m[mi] * dayW * (0.85 + rng(String(key).length * 31 + cur.getDate())() * 0.3)
    prevV = pm[mi] * dayW
    label = '2026-11-30'
  } else if (ptype === 'month') {
    curV = m[mi]; prevV = pm[mi]; label = '2026年11月'
  } else {
    curV = sum(m); prevV = sum(pm); label = '2026年'
  }
  return { value: curV, prev: prevV, yoy: prevV ? (curV - prevV) / prevV * 100 : 0, label }
}
/** 期间内序列（日→24h，月→30d，年→12 月）；序列合计始终归一到同周期汇总值 */
function periodSeries (total, key, ptype) {
  const m = monthly(total, key, false)
  const pm = monthly(total, key, true)
  let x, cur, prev
  if (ptype === 'year') {
    x = MONTH_LABELS; cur = m; prev = pm
  } else if (ptype === 'month') {
    const mi = now().getMonth()
    const r = rng(String(key).length * 7 + mi)
    x = Array.from({ length: DAYS_IN[mi] }, (_, i) => (i + 1) + '日')
    cur = x.map(() => m[mi] / DAYS_IN[mi] * (0.8 + r() * 0.4))
    prev = x.map(() => pm[mi] / DAYS_IN[mi] * (0.8 + r() * 0.4))
  } else {
    const mi = now().getMonth()
    const r = rng(String(key).length * 11 + 30)
    x = Array.from({ length: 24 }, (_, i) => i + ':00')
    const shape = [0.55, 0.5, 0.48, 0.5, 0.55, 0.65, 0.8, 0.95, 1.05, 1.1, 1.12, 1.05, 0.95, 1.0, 1.1, 1.15, 1.1, 1.0, 0.9, 0.85, 0.8, 0.75, 0.68, 0.6]
    cur = x.map((_, i) => m[mi] / DAYS_IN[mi] / 24 * shape[i] * (0.9 + r() * 0.2))
    prev = x.map((_, i) => pm[mi] / DAYS_IN[mi] / 24 * shape[i] * (0.9 + r() * 0.2))
  }
  const target = periodValue(total, key, ptype)
  const curBase = Math.max(0.000001, sum(cur)); const prevBase = Math.max(0.000001, sum(prev))
  return { x, cur: cur.map((v) => r2(v * target.value / curBase)), prev: prev.map((v) => r2(v * target.prev / prevBase)) }
}
/** 上一顺序周期（昨日、上月、上年），供环比计算使用 */
function sequentialPeriodValue (total, key, ptype) {
  const m = monthly(total, key, false)
  const mi = now().getMonth()
  if (ptype === 'month') return m[Math.max(0, mi - 1)]
  if (ptype === 'year') return sum(monthly(total, key, true))
  const date = now().getDate()
  const day = Math.max(1, date - 1)
  return m[mi] / DAYS_IN[mi] * (0.85 + rng(String(key).length * 31 + day)() * 0.3)
}
const PT_LABEL = { day: '日', month: '月', year: '年' }

// ---------------------------------------------------------------- 碳排放
const factorOf = (name) => CARBON_FACTORS.find((f) => f.name === name) || CARBON_FACTORS[0]
function carbonBreakdown (v) {
  const fe = factorOf('电网电力（全国平均）').factor
  const fd = factorOf('柴油').factor
  const fg = factorOf('汽油').factor
  const fn = factorOf('天然气').factor
  const fw = factorOf('自来水').factor
  return [
    { key: 'elec', name: '电力', value: v.elec / 1000 * fe },
    { key: 'oil', name: '油品', value: v.diesel * 0.84 / 1000 * fd + v.gasoline * 0.73 / 1000 * fg },
    { key: 'gas', name: '天然气', value: v.gas / 10000 * fn },
    { key: 'water', name: '自来水', value: v.water / 10000 * fw }
  ]
}
function energyOf (ptype, w) {
  const wv = w || 1
  // 所有页面共用同一期间活动水平，避免同周期总量因各接口独立扰动而无法勾稽
  return {
    elec: periodValue(ANNUAL.elec, 'elec', ptype).value * wv,
    water: periodValue(ANNUAL.water, 'water', ptype).value * wv,
    gas: periodValue(ANNUAL.gas, 'gas', ptype).value * wv,
    diesel: periodValue(ANNUAL.diesel, 'diesel', ptype).value * wv,
    gasoline: periodValue(ANNUAL.gasoline, 'gasoline', ptype).value * wv
  }
}
function previousEnergyOf (ptype, w) {
  const wv = w || 1
  return {
    elec: periodValue(ANNUAL.elec, 'elec', ptype).prev * wv,
    water: periodValue(ANNUAL.water, 'water', ptype).prev * wv,
    gas: periodValue(ANNUAL.gas, 'gas', ptype).prev * wv,
    diesel: periodValue(ANNUAL.diesel, 'diesel', ptype).prev * wv,
    gasoline: periodValue(ANNUAL.gasoline, 'gasoline', ptype).prev * wv
  }
}
/** 同一期间的吞吐量；人工录入后，分析、报表与碳强度共同采用 */
function throughputOfPeriod (ptype, mk) {
  const key = mk || '2026-11'
  if (ptype === 'year') {
    return sum(MONTH_W.map((_, i) => sum(handlingOfMonth('2026-' + String(i + 1).padStart(2, '0')).map((x) => x.total))))
  }
  const value = sum(handlingOfMonth(key).map((x) => x.total))
  return ptype === 'day' ? value / DAYS_IN[monthIdx(key)] : value
}
/** 碳趋势按各能源活动水平与当期因子逐点核算，单位始终为 tCO₂ */
function carbonSeries (ptype) {
  const keys = ['elec', 'water', 'gas', 'diesel', 'gasoline']
  const totals = { elec: ANNUAL.elec, water: ANNUAL.water, gas: ANNUAL.gas, diesel: ANNUAL.diesel, gasoline: ANNUAL.gasoline }
  const series = keys.map((k) => periodSeries(totals[k], k, ptype))
  const x = series[0].x
  const values = x.map((_, i) => {
    const cur = {}; const prev = {}
    keys.forEach((k, ki) => { cur[k] = series[ki].cur[i]; prev[k] = series[ki].prev[i] })
    return { cur: sum(carbonBreakdown(cur).map((p) => p.value)), prev: sum(carbonBreakdown(prev).map((p) => p.value)) }
  })
  const curTarget = sum(carbonBreakdown(energyOf(ptype)).map((p) => p.value))
  const prevTarget = sum(carbonBreakdown(previousEnergyOf(ptype)).map((p) => p.value))
  const curBase = Math.max(0.000001, sum(values.map((v) => v.cur)))
  const prevBase = Math.max(0.000001, sum(values.map((v) => v.prev)))
  return { x, cur: values.map((v) => r2(v.cur * curTarget / curBase)), prev: values.map((v) => r2(v.prev * prevTarget / prevBase)) }
}
/** 折标煤系数（tce） */
const TCE = { elec: 0.1229 / 1000, water: 0.2571 / 1000, gas: 1.2143 / 1000, diesel: 1.4571 / 1000, gasoline: 1.4714 / 1000 }
function toTce (v) {
  return v.elec * TCE.elec + v.water * TCE.water + v.gas * TCE.gas + v.diesel * TCE.diesel + v.gasoline * TCE.gasoline
}

// ---------------------------------------------------------------- 设备（228 台港机）
function buildDevices () {
  const r = rng(20261130)
  const list = []
  let n = 0
  DEVICE_TYPES.forEach((t) => {
    for (let i = 1; i <= t.count; i++) {
      n++
      const berth = BERTHS[Math.floor(r() * BERTHS.length)]
      const company = berth.company
      const offline = r() < 0.04
      list.push({
        id: n,
        name: t.type + '-' + t.prefix + String(i).padStart(3, '0'),
        type: t.type,
        asset: 'TG' + (2019 + (n % 6)) + String(10000 + n * 7),
        meter: 'DTZ' + String(2026000 + n * 3),
        ratio: [20, 40, 60][n % 3],
        company,
        berth: t.berth ? berth.name : '堆场',
        power: offline ? 0 : Math.round(t.perTon * 260 * (0.5 + r() * 0.8)),
        dayKwh: offline ? Math.round(t.perTon * 420 * r()) : Math.round(t.perTon * 420 * (0.6 + r() * 0.8)),
        status: offline ? '离线' : '在线',
        push: offline ? (r() < 0.5 ? '待推送' : '失败') : '成功',
        lastPush: offline ? '2026-11-30 ' + (10 + Math.floor(r() * 5)) + ':12' : '2026-11-30 15:5' + Math.floor(r() * 9)
      })
    }
  })
  return list
}
let DEVICES = null
function devices () { if (!DEVICES) DEVICES = buildDevices(); return DEVICES }

// ---------------------------------------------------------------- 水电表台账
function buildMeters () {
  const r = rng(515151)
  const list = []
  let n = 0
  SUBSTATIONS.forEach((s) => {
    // 进线表
    n++
    list.push({ id: n, code: 'PJ' + String(3000 + n), name: s.inName + '表', type: '电', kind: '进线', sub: s.name, company: s.company, berth: '', reading: Math.round(18000000 + r() * 9000000), ratio: 100, status: r() < 0.95 ? '在线' : '离线', sync: '2026-11-30 15:58:12' })
    for (let i = 1; i <= s.loops; i++) {
      n++
      const b = BERTHS[Math.floor(r() * BERTHS.length)]
      list.push({
        id: n, code: 'PS' + String(3000 + n), name: s.name + ' ' + i + '#出线回路', type: '电', kind: '出线', sub: s.name, company: s.company,
        berth: r() < 0.5 ? b.name : '', reading: Math.round(600000 + r() * 2400000), ratio: [20, 40, 60][n % 3],
        status: r() < 0.93 ? '在线' : (r() < 0.5 ? '离线' : '故障'), sync: '2026-11-30 15:58:12'
      })
    }
  })
  // 水表
  COMPANIES.forEach((c, ci) => {
    for (let i = 1; i <= 6; i++) {
      n++
      list.push({ id: n, code: 'WS' + String(3000 + n), name: c + ' ' + i + '#水表', type: '水', kind: '进线', sub: c + '供水节点', company: c, berth: '', reading: Math.round(12000 + r() * 90000), ratio: 1, status: r() < 0.9 ? '在线' : '离线', sync: '2026-11-30 15:58:12' })
    }
  })
  return list
}
let METERS = null
function meters () { if (!METERS) METERS = buildMeters(); return METERS }

const METER_ALARM_TYPES = ['通讯中断', '数据异常', '表计故障', '电池欠压']
function meterWorkorders () {
  const saved = store.get('meter_workorders', null)
  if (Array.isArray(saved)) return saved
  const r = rng(868686)
  const list = []
  for (let i = 0; i < 14; i++) {
    const m = meters()[Math.floor(r() * meters().length)]
    const t = METER_ALARM_TYPES[Math.floor(r() * METER_ALARM_TYPES.length)]
    const day = 16 + Math.floor(r() * 14)
    const h = 8 + Math.floor(r() * 10)
    const minute = 10 + Math.floor(r() * 50)
    const alarmTime = new Date(2026, 10, day, h, minute)
    const status = day > 27 && r() < 0.6 ? (r() < 0.5 ? '待处理' : '处理中') : '已完成'
    const hours = status === '已完成' ? r2(1 + r() * 30) : null
    const fixTime = hours === null ? '' : formatTime(new Date(alarmTime.getTime() + hours * 3600000))
    list.push({
      id: i + 1, order: 'GD202611' + String(120 + i), meter: m.name, code: m.code, type: m.type, company: m.company, sub: m.sub,
      alarm: t, level: t === '表计故障' ? '高' : (t === '通讯中断' ? '中' : '低'),
      time: formatTime(alarmTime), fixTime, hours,
      status, owner: ['王磊', '李海涛', '赵建波', '张明'][Math.floor(r() * 4)],
      flow: status === '已完成' ? '派单 → 处理 → 验收' : (status === '处理中' ? '派单 → 处理中' : '已派单')
    })
  }
  return list.sort((a, b) => (a.time < b.time ? 1 : -1))
}
function meterOrdersData () {
  const list = meterWorkorders()
  const byCompany = COMPANIES.map((c) => {
    const ms = meters().filter((m) => m.company === c)
    const on = ms.filter((m) => m.status === '在线').length
    const done = list.filter((o) => o.company === c && o.hours !== null && o.hours !== undefined)
    return { name: c, total: ms.length, intact: on, rate: r2(on / Math.max(1, ms.length) * 100), alarms: list.filter((o) => o.company === c).length, avgHours: r2(sum(done.map((o) => o.hours)) / Math.max(1, done.length)) }
  })
  const done = list.filter((o) => o.hours !== null && o.hours !== undefined)
  return {
    list, byCompany, meterOptions: meters().map((m) => m.name),
    summary: { intact: r2(meters().filter((m) => m.status === '在线').length / meters().length * 100), month: list.length, done: list.filter((o) => o.status === '已完成').length, doing: list.filter((o) => o.status !== '已完成').length, avgHours: r2(sum(done.map((o) => o.hours)) / Math.max(1, done.length)), byType: METER_ALARM_TYPES.map((t) => ({ name: t, value: list.filter((o) => o.alarm === t).length })) }
  }
}

// ---------------------------------------------------------------- 门机单机计量（5 台共用表门机）
const GATE_CRANES = [
  { id: 1, name: '门机 MQ-011', oldMeter: 'DTZ2026033（5 台共用）', newMeter: 'DTZ2026901', asset: 'TG202100707', berth: '3#泊位', company: '第一港埠公司', ratio: 40, install: '已完成', commission: '已投运', power: 186, day: 2140, status: '在线', push: '成功' },
  { id: 2, name: '门机 MQ-012', oldMeter: 'DTZ2026033（5 台共用）', newMeter: 'DTZ2026902', asset: 'TG202100714', berth: '3#泊位', company: '第一港埠公司', ratio: 40, install: '已完成', commission: '已投运', power: 132, day: 1876, status: '在线', push: '成功' },
  { id: 3, name: '门机 MQ-013', oldMeter: 'DTZ2026033（5 台共用）', newMeter: 'DTZ2026903', asset: 'TG202100721', berth: '5#泊位', company: '第一港埠公司', ratio: 40, install: '已完成', commission: '已投运', power: 0, day: 1622, status: '在线', push: '待推送' },
  { id: 4, name: '门机 MQ-014', oldMeter: 'DTZ2026033（5 台共用）', newMeter: 'DTZ2026904', asset: 'TG202100728', berth: '5#泊位', company: '第一港埠公司', ratio: 40, install: '已完成', commission: '调试中', power: 98, day: 1204, status: '在线', push: '待推送' },
  { id: 5, name: '门机 MQ-015', oldMeter: 'DTZ2026033（5 台共用）', newMeter: 'DTZ2026905', asset: 'TG202100735', berth: '9#泊位', company: '第二港埠公司', ratio: 40, install: '施工中', commission: '未投运', power: 0, day: 0, status: '离线', push: '失败' }
]

function pushLogs () {
  const r = rng(31337)
  const list = []
  for (let i = 0; i < 40; i++) {
    const total = 228
    const fail = r() < 0.25 ? Math.floor(r() * 4) : 0
    const minutes = 1439 - i * 15
    list.push({
      id: i + 1, batch: 'PS20261130' + String(minutes).padStart(4, '0'),
      time: '2026-11-30 ' + pad2(Math.floor(minutes / 60)) + ':' + pad2(minutes % 60),
      target: '河港集团数据中台', total, success: total - fail, fail, cost: Math.round(180 + r() * 400) + ' ms', status: fail ? '部分失败' : '成功'
    })
  }
  return store.get('push_manual_logs', []).concat(list)
}
function pushLogData () {
  const manual = store.get('push_manual_logs', [])
  return {
    list: pushLogs(),
    summary: { today: 96 + manual.length, success: 93 + manual.filter((x) => x.status === '成功').length, fail: 3 + manual.filter((x) => x.status !== '成功').length, avgCost: '312 ms', retry: 3 }
  }
}

// ---------------------------------------------------------------- 节能分析
function targetsOfPeriod (ptype, mk) {
  const key = mk || '2026-11'
  const monthTargets = targetsOfMonth(key)
  if (ptype === 'year') {
    return COMPANIES.map((c) => {
      const row = { company: c, source: monthTargets.find((t) => t.company === c).source }
      ;['elec', 'water', 'oil'].forEach((field) => {
        row[field] = sum(MONTH_W.map((_, i) => targetsOfMonth('2026-' + String(i + 1).padStart(2, '0')).find((t) => t.company === c)[field]))
      })
      return row
    })
  }
  const scale = ptype === 'day' ? 1 / DAYS_IN[monthIdx(key)] : 1
  return monthTargets.map((t) => Object.assign({}, t, { elec: t.elec * scale, water: t.water * scale, oil: t.oil * scale }))
}
function energyMetric (v, type) {
  if (type === 'elec') return v.elec / 10000
  if (type === 'water') return v.water
  return (v.diesel * 0.84 + v.gasoline * 0.73) / 1000
}
function analysisByDim (dim, ptype) {
  const r = rng(dim.length * 131 + ptype.length)
  const base = energyOf(ptype).elec
  const prevBase = previousEnergyOf(ptype).elec
  const sequentialBase = sequentialPeriodValue(ANNUAL.elec, 'elec', ptype)
  const labels = dim === 'company' ? COMPANIES : dim === 'berth' ? BERTHS.map((b) => b.name) : dim === 'team' ? TEAMS : dim === 'device' ? DEVICE_TYPES.map((d) => d.type) : ['综合']
  const weights = dim === 'company' ? COMPANY_W : labels.map(() => r())
  const tw = sum(weights)
  const targetRows = targetsOfPeriod(ptype)
  const targetTotal = sum(targetRows.map((t) => t.elec)) * 10000
  return labels.map((l, i) => {
    const w = weights[i] / tw
    const elec = base * w
    const prev = prevBase * w
    const sequential = sequentialBase * w
    const throughput = throughputOfPeriod(ptype) * w
    const perTon = elec / throughput
    const target = dim === 'company' ? targetRows[i].elec * 10000 : targetTotal * w
    return {
      name: l, elec: r2(elec / 10000), tce: r2(elec * TCE.elec), throughput: r2(throughput),
      perTon: r2(perTon), gb: r2(perTon * 1.1), target: r2(target / 10000), rate: r2(elec / Math.max(0.01, target) * 100),
      yoy: r2((elec - prev) / Math.max(0.01, prev) * 100), mom: r2((elec - sequential) / Math.max(0.01, sequential) * 100)
    }
  })
}
function warnings () {
  const r = rng(777)
  const list = []
  const configured = store.get('warning_limits', {})
  const acknowledged = store.get('warning_acks', {})
  const levels = [['分公司', COMPANIES], ['泊位', BERTHS.map((b) => b.name)], ['部门', DEPARTMENTS], ['班组', TEAMS], ['设备', devices().filter((d) => d.type === '门机').slice(0, 10).map((d) => d.name)]]
  levels.forEach(([lvl, names]) => {
    names.forEach((nm) => {
      const baseRatio = 0.82 + r() * 0.32
      const baseLimit = r2(1000 + r() * 4000)
      const value = r2(baseLimit * baseRatio)
      const id = lvl + '|' + nm
      const limit = Number(configured[id]) > 0 ? Number(configured[id]) : baseLimit
      const ratio = value / Math.max(0.01, limit)
      const ack = acknowledged[id]
      list.push({
        id, level: lvl, name: nm, energy: r() < 0.5 ? '电' : '油', limit, value,
        ratio: r2(ratio), status: ratio > 1 ? '超限' : (ratio > 0.9 ? '接近预警' : '正常'),
        time: ratio > 0.9 ? '2026-11-' + (20 + Math.floor(r() * 10)) : '',
        ackTime: ack && ack.time, ackBy: ack && ack.by
      })
    })
  })
  return list
}
function warningData () {
  const list = warnings()
  const alarms = list.filter((w) => w.status !== '正常')
  return {
    list,
    summary: { total: list.length, over: list.filter((w) => w.status === '超限').length, near: list.filter((w) => w.status === '接近预警').length, normal: list.filter((w) => w.status === '正常').length, acked: alarms.filter((w) => w.ackTime).length },
    byLevel: ['分公司', '泊位', '部门', '班组', '设备'].map((l) => ({ name: l, value: list.filter((w) => w.level === l && w.status !== '正常').length }))
  }
}
function assessments () {
  const r = rng(4242)
  const rows = []
  const push = (kind, names) => names.forEach((nm) => {
    const quota = 80 + r() * 60
    const actual = quota * (0.85 + r() * 0.3)
    const score = Math.max(40, Math.min(100, Math.round(100 - (actual / quota - 0.9) * 250)))
    rows.push({ kind, name: nm, quota: r2(quota), actual: r2(actual), rate: r2(actual / quota * 100), score, grade: score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D' })
  })
  push('重点设备', DEVICE_TYPES.map((d) => d.type))
  push('班组', TEAMS)
  push('部门', DEPARTMENTS)
  return rows
}
function idleAnalysis () {
  const r = rng(9090)
  return DEVICE_TYPES.map((t) => {
    const runH = Math.round(320 + r() * 220)
    const idleH = Math.round(runH * (0.18 + r() * 0.2))
    const kwh = Math.round(t.perTon * 420 * t.count * 30)
    const idleKwh = Math.round(kwh * (idleH / runH) * 0.42)
    return { type: t.type, count: t.count, runH, idleH, idleRatio: r2(idleH / runH * 100), kwh, idleKwh, idleEnergyRatio: r2(idleKwh / kwh * 100), wasteTce: r2(idleKwh * TCE.elec), saveKwh: Math.round(idleKwh * 0.35) }
  })
}
function diagnoses () {
  const r = rng(6060)
  const ds = devices().filter((d) => d.status === '在线')
  const list = []
  for (let i = 0; i < 18; i++) {
    const d = ds[Math.floor(r() * ds.length)]
    const t = DEVICE_TYPES.find((x) => x.type === d.type)
    const base = t.perTon * 420 * (0.6 + r() * 0.4)
    const actual = base * (1.12 + r() * 0.45)
    const perTon = t.perTon * (1 + r() * 0.5)
    const kind = i % 2 === 0 ? '能耗偏离基准' : '单位吞吐量能耗预警'
    list.push({
      id: i + 1, device: d.name, type: d.type, company: d.company, kind,
      base: r2(base), actual: r2(kind === '能耗偏离基准' ? actual : base * 1.02),
      dev: r2((actual / base - 1) * 100), perTon: r2(perTon), threshold: r2(t.gb),
      level: perTon > t.gb * 1.3 || actual / base > 1.4 ? '高' : '中',
      cause: kind === '能耗偏离基准' ? ['空载运行时间偏长', '传动机构负载异常', '作业工况变化'][Math.floor(r() * 3)] : '作业量下降导致单耗上升',
      advice: kind === '能耗偏离基准' ? '安排点检并优化待机策略' : '结合吞吐量复核后调整作业计划',
      time: '2026-11-' + (18 + Math.floor(r() * 12)) + ' ' + (8 + Math.floor(r() * 10)) + ':' + (10 + Math.floor(r() * 50))
    })
  }
  return list
}
function savingReport (cycle) {
  const label = cycle === 'month' ? '2026 年 11 月' : cycle === 'quarter' ? '2026 年第四季度' : '2026 年度'
  const idx = cycle === 'month' ? [10] : cycle === 'quarter' ? [9, 10, 11] : MONTH_W.map((_, i) => i)
  const elec = sum(idx.map((i) => monthly(ANNUAL.elec, 'elec', false)[i]))
  const prevElec = sum(idx.map((i) => monthly(ANNUAL.elec, 'elec', true)[i]))
  const throughput = sum(idx.map((i) => sum(handlingOfMonth('2026-' + String(i + 1).padStart(2, '0')).map((x) => x.total))))
  const prevThroughput = throughput * 0.96
  const perTon = elec / throughput
  const prevPerTon = prevElec / prevThroughput
  const idle = idleAnalysis()
  const report = {
    title: '节能评估报告（' + label + '）', period: label, generated: formatTime(now()),
    summary: {
      elec: r2(elec / 10000), elecYoy: r2((elec - prevElec) / prevElec * 100),
      tce: r2(elec * TCE.elec), throughput: r2(throughput), perTon: r2(perTon), perTonChange: r2((perTon - prevPerTon) / prevPerTon * 100),
      savedKwh: Math.round((prevPerTon - perTon) * throughput), savedTce: r2((prevPerTon - perTon) * throughput * TCE.elec)
    },
    trend: {
      labels: idx.map((i) => MONTH_LABELS[i]),
      cur: idx.map((i) => r2(monthly(ANNUAL.elec, 'elec', false)[i] / 10000)),
      prev: idx.map((i) => r2(monthly(ANNUAL.elec, 'elec', true)[i] / 10000))
    },
    idle: { idleKwh: sum(idle.map((d) => d.idleKwh)), ratio: r2(sum(idle.map((d) => d.idleKwh)) / sum(idle.map((d) => d.kwh)) * 100), top: idle.slice().sort((a, b) => b.idleEnergyRatio - a.idleEnergyRatio)[0].type },
    over: warnings().filter((w) => w.status === '超限').length,
    problems: [
      { name: idle.slice().sort((a, b) => b.idleEnergyRatio - a.idleEnergyRatio)[0].type + '空载损耗偏高', detail: '空载时间占比高于同类设备均值，待机期间仍有较大辅助用电。' },
      { name: '部分泊位夜间单吨能耗上升', detail: '夜间作业量偏低时段单吨能耗较日间高约 18%。' },
      { name: warnings().filter((w) => w.status === '超限').length + ' 项能耗超预警值', detail: '集中在少数班组与门机单机，需核查作业工况。' }
    ],
    advices: [
      '对空载时间占比高的设备推行“作业结束即停机”与待机自动降功率策略。',
      '按泊位作业计划优化设备调度，减少空驶与空载等待。',
      '将单吨能耗纳入班组月度考核，设置阶梯预警值。',
      '结合光伏与岸电替代，进一步降低化石能源消耗。'
    ]
  }
  const periodKey = cycle === 'month' ? '2026-11' : cycle === 'quarter' ? '2026-Q4' : '2026'
  const archives = store.get('saving_report_archive', {})
  const key = cycle + '|' + periodKey
  if (!archives[key]) archives[key] = { key, cycle, periodKey, title: report.title, generated: report.generated }
  store.set('saving_report_archive', archives)
  report.generated = archives[key].generated
  report.archive = Object.keys(archives).map((k) => archives[k])
  return report
}

// ---------------------------------------------------------------- 报表
function companyReport (ptype) {
  return COMPANIES.map((c, ci) => {
    const w = COMPANY_W[ci]
    const v = energyOf(ptype, w)
    const elec = v.elec; const water = v.water; const gas = v.gas
    const oil = v.diesel + v.gasoline
    const tce = toTce(v)
    const prevElec = previousEnergyOf(ptype, w).elec
    const throughput = throughputOfPeriod(ptype) * w
    return {
      company: c, elec: r2(elec / 10000), water: r2(water), gas: r2(gas), oil: r2(oil), oilTon: r2((v.diesel * 0.84 + v.gasoline * 0.73) / 1000), tce: r2(tce),
      elecCost: r2(elec * 0.62 / 10000), waterCost: r2(water * 4.1 / 10000), gasCost: r2(gas * 3.6 / 10000), oilCost: r2(oil * 7.3 / 10000),
      cost: r2((elec * 0.62 + water * 4.1 + gas * 3.6 + oil * 7.3) / 10000),
      throughput: r2(throughput), tcePerTon: r2(tce / Math.max(1, throughput) * 10000), yoy: r2((elec - prevElec) / Math.max(0.01, prevElec) * 100)
    }
  })
}
function deviceReport (ptype) {
  const r = rng(5151)
  const intensityR = rng(3131)
  const days = ptype === 'day' ? 1 : ptype === 'year' ? sum(DAYS_IN) : DAYS_IN[10]
  return DEVICE_TYPES.map((t) => {
    // 与能耗排名共用同一强度，避免一个页面全部达标、另一个页面却超标
    const perTon = r2(t.perTon * (0.95 + intensityR() * 0.1))
    const kwh = Math.round(t.perTon * 420 * t.count * days)
    const throughput = kwh / perTon
    const runH = Math.round((320 + r() * 220) * days / DAYS_IN[10])
    return {
      type: t.type, count: t.count, runH, kwh, kwhPerHour: r2(kwh / Math.max(1, runH) / t.count),
      throughput: r2(throughput), perTon, gb: t.gb, gap: r2((perTon - t.gb) / t.gb * 100), tce: r2(kwh * TCE.elec), yoy: r2(-7 + r() * 14)
    }
  })
}
function lossReport (ptype) {
  const r = rng(8080)
  const total = periodValue(ANNUAL.elec, 'elec', ptype).value
  const weights = ROOMS.map(() => 0.6 + r() * 0.8)
  const tw = sum(weights)
  return ROOMS.map((room, i) => {
    const inbound = total * weights[i] / tw
    const rate = 1.4 + r() * 3.4
    const loss = inbound * rate / 100
    return { room, inbound: r2(inbound), outbound: r2(inbound - loss), loss: r2(loss), rate: r2(rate), target: 3.0, prevRate: r2(rate * (0.9 + r() * 0.2)), status: rate > 3 ? '超限' : '正常' }
  })
}
function defaultHandling (m) {
  const r = rng(1212 + m)
  return COMPANIES.map((c, ci) => {
    const w = (COMPANY_W[ci] + 0.02) / 1.12
    const total = THROUGHPUT * MONTH_W[m] * w
    const foreign = total * (0.4 + r() * 0.3)
    return { company: c, total: r2(total), foreign: r2(foreign), domestic: r2(total - foreign), source: '自动对接' }
  })
}
const HANDLING_STORE = 'handling'
const TARGET_STORE = 'targets'
const monthKey = (p) => (p && /^\d{4}-\d{2}$/.test(String(p.month))) ? String(p.month) : '2026-11'
const monthIdx = (mk) => Math.max(0, Math.min(11, Number(String(mk).split('-')[1]) - 1))
function handlingOfMonth (mk) {
  const m = monthIdx(mk)
  const def = defaultHandling(m)
  const saved = store.get(HANDLING_STORE, {})[mk]
  if (!saved || !Object.keys(saved).length) return def
  return def.map((d, ci) => {
    const e = saved[d.company]
    if (!e || e.foreign === '' || e.foreign === undefined) return d
    const foreign = Number(e.foreign) || 0; const domestic = Number(e.domestic) || 0
    return { company: d.company, total: r2(foreign + domestic), foreign: r2(foreign), domestic: r2(domestic), source: '人工录入', time: e.time || '—' }
  })
}
function handlingReport (p) {
  const mk = monthKey(p)
  const year = mk.slice(0, 4)
  const rows = handlingOfMonth(mk)
  const yearRows = rows.map((r) => {
    const months = MONTH_W.map((_, m) => handlingOfMonth(year + '-' + String(m + 1).padStart(2, '0')).find((x) => x.company === r.company).total)
    const voyages = Math.round(r.total / 1850); const trucks = Math.round(r.total * 0.78)
    return Object.assign({}, r, { months, voyages, trucks, yearTotal: r2(sum(months)), yoy: r2(-5 + rng(r.company.length * 31)() * 12) })
  })
  return { month: mk, list: yearRows, entered: !!Object.keys(store.get(HANDLING_STORE, {})[mk] || {}).length }
}
function defaultTargets (m) {
  return COMPANIES.map((c, ci) => {
    const w = (COMPANY_W[ci] + 0.02) / 1.12
    // 目标值默认略高于实际用量（约 100%～114%），使用能考核有达标也有超标
    const k = 1.0 + rng(ci * 19 + m * 7)() * 0.14
    return {
      company: c,
      elec: r2(ANNUAL.elec * MONTH_W[m] * w * k / 10000), water: r2(ANNUAL.water * MONTH_W[m] * w * k),
      oil: r2((ANNUAL.diesel + ANNUAL.gasoline) * MONTH_W[m] * w * k / 1240), source: '自动对接'
    }
  })
}
function targetsOfMonth (mk) {
  const def = defaultTargets(monthIdx(mk))
  const saved = store.get(TARGET_STORE, {})[mk]
  if (!saved || !Object.keys(saved).length) return def
  return def.map((d) => { const e = saved[d.company]; return (e && e.elec !== '' && e.elec !== undefined) ? { company: d.company, elec: Number(e.elec) || 0, water: Number(e.water) || 0, oil: Number(e.oil) || 0, source: '人工录入', time: e.time || '—' } : d })
}
function greenReport (ptype) {
  const keys = Object.keys(GREEN)
  const factor = factorOf('绿电（光伏/风电）减排折算').factor
  const rows = keys.map((k) => {
    const period = periodValue(GREEN[k].year, k, ptype)
    const gen = period.value
    const discharge = k === 'storage' ? gen * 0.92 : gen
    const hours = period.value / Math.max(0.01, GREEN[k].power * 1000)
    const offsets = k === 'pv' || k === 'wind'
    return {
      key: k, name: GREEN[k].name, cap: GREEN[k].cap, capUnit: GREEN[k].capUnit, count: GREEN[k].count,
      gen: r2(gen), discharge: r2(discharge), hours: k === 'storage' ? 0 : Math.round(hours),
      carbon: offsets ? r2(discharge / 1000 * Math.abs(factor)) : 0,
      carbonBasis: offsets ? '按绿电减排折算因子计算' : k === 'storage' ? '储能不重复折算减排' : '作为用能设施单列，不折算绿电减排',
      tce: r2(discharge * TCE.elec), prev: r2(period.prev), yoy: r2(period.yoy)
    }
  })
  const months = keys.map((k) => MONTH_LABELS.map((_, m) => r2(monthly(GREEN[k].year, k, false)[m] / 10000)))
  return { rows, months, keys: keys.map((k) => ({ key: k, name: GREEN[k].name })), total: r2(sum(rows.map((x) => x.gen))), carbon: r2(sum(rows.map((x) => x.carbon))) }
}

// ---------------------------------------------------------------- 定制化报表
const CUSTOM_REPORTS = {
  company: { label: '公司综合能耗', nameKey: 'company', nameLabel: '分公司', metrics: [
    { key: 'elec', label: '用电量', unit: '万kWh' }, { key: 'water', label: '用水量', unit: 't' }, { key: 'gas', label: '用气量', unit: 'm³' },
    { key: 'oil', label: '用油量', unit: 'L' }, { key: 'oilTon', label: '油品折重', unit: 't' }, { key: 'tce', label: '综合能耗', unit: 'tce' },
    { key: 'throughput', label: '吞吐量', unit: 'TEU' }, { key: 'tcePerTon', label: '单位吞吐量能耗', unit: 'tce/万TEU' },
    { key: 'cost', label: '能源费用', unit: '万元' }, { key: 'yoy', label: '用电同比', unit: '%' }
  ] },
  device: { label: '重点设备能耗', nameKey: 'type', nameLabel: '设备类型', metrics: [
    { key: 'count', label: '设备数量', unit: '台' }, { key: 'runH', label: '运行时间', unit: 'h' }, { key: 'kwh', label: '用电量', unit: 'kWh' },
    { key: 'kwhPerHour', label: '台时耗电', unit: 'kWh/台时' }, { key: 'throughput', label: '作业量', unit: 'TEU' },
    { key: 'perTon', label: '单位作业量能耗', unit: 'kWh/TEU' }, { key: 'gb', label: '国标值', unit: 'kWh/TEU' },
    { key: 'gap', label: '国标偏差', unit: '%' }, { key: 'tce', label: '折标煤', unit: 'tce' }, { key: 'yoy', label: '同比', unit: '%' }
  ] },
  loss: { label: '配电室线损', nameKey: 'room', nameLabel: '配电室', metrics: [
    { key: 'inbound', label: '进线电量', unit: 'kWh' }, { key: 'outbound', label: '出线电量', unit: 'kWh' },
    { key: 'loss', label: '损失电量', unit: 'kWh' }, { key: 'rate', label: '线损率', unit: '%' },
    { key: 'target', label: '目标线损率', unit: '%' }, { key: 'prevRate', label: '同期线损率', unit: '%' }, { key: 'status', label: '状态', unit: '' }
  ] },
  handling: { label: '月度作业量', nameKey: 'company', nameLabel: '分公司', periods: ['month'], metrics: [
    { key: 'total', label: '吞吐量', unit: 'TEU' }, { key: 'foreign', label: '外贸吞吐量', unit: 'TEU' },
    { key: 'domestic', label: '内贸吞吐量', unit: 'TEU' }, { key: 'yearTotal', label: '年度累计', unit: 'TEU' },
    { key: 'voyages', label: '作业艘次', unit: '艘次' }, { key: 'trucks', label: '集疏运车辆', unit: '辆' },
    { key: 'yoy', label: '同比', unit: '%' }, { key: 'source', label: '数据通道', unit: '' }
  ] },
  green: { label: '绿电设施', nameKey: 'name', nameLabel: '设施类型', metrics: [
    { key: 'cap', label: '装机容量', unit: 'MW/MWp/MWh/MVA' }, { key: 'count', label: '设施数量', unit: '个' },
    { key: 'gen', label: '发电量 / 使用量', unit: 'kWh' }, { key: 'discharge', label: '放电 / 供应量', unit: 'kWh' },
    { key: 'hours', label: '等效利用小时', unit: 'h' }, { key: 'carbon', label: '减排量', unit: 'tCO₂' },
    { key: 'tce', label: '折标煤', unit: 'tce' }, { key: 'prev', label: '同期量', unit: 'kWh' },
    { key: 'yoy', label: '同比', unit: '%' }, { key: 'carbonBasis', label: '减排折算口径', unit: '' }
  ] }
}
function customReportData (p) {
  const source = CUSTOM_REPORTS[p.source] ? p.source : 'company'
  const config = CUSTOM_REPORTS[source]
  const ptype = (config.periods || ['day', 'month', 'year']).indexOf(p.ptype) > -1 ? p.ptype : (config.periods ? config.periods[0] : 'month')
  const rows = source === 'company' ? companyReport(ptype) : source === 'device' ? deviceReport(ptype) : source === 'loss' ? lossReport(ptype) : source === 'handling' ? handlingReport({ month: '2026-11' }).list : greenReport(ptype).rows
  return { source, ptype, config, rows, sources: Object.keys(CUSTOM_REPORTS).map((key) => ({ key, label: CUSTOM_REPORTS[key].label })), templates: store.get('report_templates', []) }
}

// ---------------------------------------------------------------- 权限
const ORG = [GROUP].concat(ORG_COMPANIES, ORG_DEPTS, ORG_TEAMS)
const ROLES = [
  { id: 1, name: '系统管理员', code: 'ROLE_SYS', desc: '全部功能与配置权限', users: 2, scope: '集团', menus: '全部' },
  { id: 2, name: '能源管理专员', code: 'ROLE_EM', desc: '能碳、报表、预警与分析', users: 5, scope: '集团', menus: '首页、能耗分析、节能分析、双碳管理、能耗报表、数据补录' },
  { id: 3, name: '分公司能源员', code: 'ROLE_COMPANY', desc: '本公司能耗、补录与考核', users: 12, scope: '分公司', menus: '首页、能耗分析、用能考核、能耗报表、数据补录' },
  { id: 4, name: '计量运维员', code: 'ROLE_METER', desc: '水电表台账、维护与推送监控', users: 4, scope: '集团', menus: '计量表计、数据对接、能源采集' },
  { id: 5, name: '班组长', code: 'ROLE_TEAM', desc: '本班组能耗与考核', users: 10, scope: '班组', menus: '首页、用能考核、数据补录' },
  { id: 6, name: '只读用户', code: 'ROLE_VIEW', desc: '首页与报表查看', users: 3, scope: '集团', menus: '首页、能耗报表、双碳管理、绿电能源' }
]
const USERS = [
  { id: 1, uname: 'admin', name: '系统管理员', org: '技术信息部', roles: ['系统管理员'], status: '启用', last: '2026-11-30 15:52', phone: '138****0001' },
  { id: 2, uname: 'nygl', name: '吴凯', org: '能源管理部', roles: ['能源管理专员'], status: '启用', last: '2026-11-30 14:20', phone: '139****2210' },
  { id: 3, uname: 'yg01', name: '王建国', org: '第一港埠公司', roles: ['分公司能源员'], status: '启用', last: '2026-11-29 17:05', phone: '137****8832' },
  { id: 4, uname: 'yg03', name: '陈海燕', org: '集装箱码头公司', roles: ['分公司能源员', '班组长'], status: '启用', last: '2026-11-30 09:41', phone: '136****1176' },
  { id: 5, uname: 'jl01', name: '赵建波', org: '能源管理部', roles: ['计量运维员'], status: '启用', last: '2026-11-30 15:10', phone: '135****9043' },
  { id: 6, uname: 'bz01', name: '马小东', org: '门机一班', roles: ['班组长'], status: '启用', last: '2026-11-28 19:22', phone: '133****5561' },
  { id: 7, uname: 'view', name: '审计查看', org: '技术信息部', roles: ['只读用户'], status: '停用', last: '2026-10-12 10:00', phone: '130****7788' }
]
const permissionOrgs = () => store.get('permission_orgs', ORG)
const permissionRoles = () => store.get('permission_roles', ROLES)
const permissionUsers = () => store.get('permission_users', USERS)

// ---------------------------------------------------------------- 碳效码
function carbonCodes () {
  const r = rng(1919)
  return COMPANIES.concat(TEAMS.slice(0, 6)).map((nm, i) => {
    const score = Math.round(58 + r() * 40)
    return { id: i + 1, name: nm, kind: i < COMPANIES.length ? '分公司' : '班组', score, grade: score >= 85 ? 'A' : score >= 70 ? 'B' : 'C', carbon: r2(300 + r() * 9000), perTon: r2(0.4 + r() * 1.2), yoy: r2(-12 + r() * 20), code: 'CM-' + String(2026) + String(1001 + i) }
  })
}

// ---------------------------------------------------------------- 接口处理函数
const H = {
  'upgrade/carbon_summary': (p) => {
    const v = energyOf(p.ptype || 'month')
    const parts = carbonBreakdown(v)
    const total = sum(parts.map((x) => x.value))
    const ptype = p.ptype || 'month'
    const s = carbonSeries(ptype)
    const greenFactor = factorOf('绿电（光伏/风电）减排折算').factor
    const greenKwh = sum(['pv', 'wind'].map((k) => periodValue(GREEN[k].year, k, ptype).value))
    const byCompany = COMPANIES.map((c, i) => ({ name: c, value: r2(total * COMPANY_W[i]), ratio: r2(COMPANY_W[i] * 100) }))
    const valueOf = (key) => (parts.find((x) => x.key === key) || { value: 0 }).value
    const throughput = throughputOfPeriod(ptype)
    const prevTotal = sum(carbonBreakdown(previousEnergyOf(ptype)).map((x) => x.value))
    return {
      ptype, label: periodValue(ANNUAL.elec, 'elec', ptype).label,
      total: r2(total), prev: r2(prevTotal), yoy: r2((total - prevTotal) / Math.max(0.01, prevTotal) * 100),
      scope: { s1: r2(valueOf('oil') + valueOf('gas')), s2: r2(valueOf('elec') + valueOf('water')) },
      greenKwh: Math.round(greenKwh), greenCarbon: r2(greenKwh / 1000 * Math.abs(greenFactor)), greenRate: r2(greenKwh / (v.elec + greenKwh) * 100),
      throughput: r2(throughput), intensity: r2(total / Math.max(1, throughput) * 10000),
      parts: parts.map((x) => Object.assign({}, x, { value: r2(x.value), ratio: r2(x.value / total * 100) })),
      series: s, byCompany
    }
  },
  'upgrade/carbon_factors': () => ({ list: CARBON_FACTORS.slice(), categories: CARBON_FACTORS.map((f) => f.category).filter((c, i, a) => a.indexOf(c) === i), history: store.get('carbon_factor_history', {}) }),
  'upgrade/carbon_factor_save': (p) => {
    const f = CARBON_FACTORS.find((x) => x.id === Number(p.id))
    const value = Number(p.factor)
    if (!f) return { status: 400, code: 400, msg: '因子不存在', data: null }
    if (!Number.isFinite(value)) return { status: 400, code: 400, msg: '请输入有效因子值', data: null }
    const history = store.get('carbon_factor_history', {})
    const entries = (history[f.id] || []).slice()
    entries.unshift({ time: formatTime(now()), from: String(f.factor), to: String(value), by: 'admin' })
    history[f.id] = entries
    f.factor = value; f.updated = '2026-11-30'
    if (p.source !== undefined && String(p.source).trim()) f.source = String(p.source).trim()
    store.set('carbon_factors', CARBON_FACTORS)
    store.set('carbon_factor_history', history)
    return { list: CARBON_FACTORS.slice(), saved: f, history }
  },
  'upgrade/carbon_factor_reset': () => {
    CARBON_FACTORS = DEFAULT_CARBON_FACTORS.map((f) => Object.assign({}, f))
    store.set('carbon_factors', CARBON_FACTORS)
    store.set('carbon_factor_history', {})
    return { list: CARBON_FACTORS.slice(), history: {} }
  },
  'upgrade/carbon_factor_add': (p) => {
    const id = Math.max.apply(null, CARBON_FACTORS.map((x) => x.id)) + 1
    const f = { id, category: p.category || '其他', name: p.name || '新因子', activity: p.activity || '消耗量', unit: p.unit || 't', factor: Number(p.factor) || 0, source: p.source || '手动录入', updated: '2026-11-30', builtin: false }
    CARBON_FACTORS.push(f)
    const history = store.get('carbon_factor_history', {})
    history[id] = [{ time: formatTime(now()), from: '—', to: String(f.factor), by: 'admin' }]
    store.set('carbon_factors', CARBON_FACTORS)
    store.set('carbon_factor_history', history)
    return { list: CARBON_FACTORS.slice(), saved: f, history }
  },
  'upgrade/carbon_decompose': (p) => {
    const dim = p.dim || 'company'
    const ptype = p.ptype || 'month'
    const summary = H['upgrade/carbon_summary']({ ptype })
    let rows
    let totalLabel = '本期碳排放合计'
    if (dim === 'time') {
      rows = summary.series.x.map((x, i) => ({ name: x, value: summary.series.cur[i], prev: summary.series.prev[i] }))
    } else if (dim === 'company') {
      rows = summary.byCompany
    } else {
      // 设备与泊位只拆分其用电产生的碳排放，不与全能源总量混用
      const days = ptype === 'day' ? 1 : ptype === 'year' ? sum(DAYS_IN) : DAYS_IN[10]
      const source = devices().reduce((acc, d) => {
        if (dim === 'device' || d.berth !== '堆场') {
          const key = dim === 'device' ? d.type : d.berth
          acc[key] = (acc[key] || 0) + d.dayKwh * days
        }
        return acc
      }, {})
      const tt = sum(Object.keys(source).map((k) => source[k]))
      const ef = factorOf('电网电力（全国平均）').factor
      rows = Object.keys(source).sort().map((k) => ({ name: k, value: r2(source[k] / 1000 * ef), ratio: r2(source[k] / tt * 100) }))
      totalLabel = dim === 'device' ? '重点设备用电碳排放' : '泊位设备用电碳排放'
    }
    return { dim, ptype, rows, totalLabel, total: r2(sum(rows.map((x) => x.value))) }
  },
  'upgrade/meters': (p) => {
    const list = meters().slice()
    const s = p && p.sub ? list.filter((m) => m.sub === p.sub) : list
    const type = p && p.type ? s.filter((m) => m.type === p.type) : s
    const filtered = p && p.company ? type.filter((m) => m.company === p.company) : type
    const online = list.filter((m) => m.status === '在线').length
    const substations = SUBSTATIONS.map((st) => {
      const outs = list.filter((m) => m.sub === st.name && m.kind === '出线')
      const inbound = 1600000 * (0.6 + rng(st.id.length * 37 + st.loops)() * 0.8)
      const weights = outs.map((o, i) => rng(st.id.charCodeAt(2) * 13 + i)())
      const tw = sum(weights)
      return {
        id: st.id, name: st.name, company: st.company, inbound: r2(inbound), loopCount: outs.length,
        lossRate: r2(1.4 + rng(st.loops * 3)() * 3.2),
        loops: outs.map((o, i) => ({ name: o.name, value: r2(inbound * (1 - 0.02) * weights[i] / tw), ratio: r2(weights[i] / tw * 100), status: o.status }))
      }
    })
    const byCompany = COMPANIES.map((c) => {
      const ms = list.filter((m) => m.company === c)
      return { name: c, total: ms.length, online: ms.filter((m) => m.status === '在线').length, elec: ms.filter((m) => m.type === '电').length, water: ms.filter((m) => m.type === '水').length, integ: r2(ms.filter((m) => m.status === '在线').length / Math.max(1, ms.length) * 100) }
    })
    const page = Number((p && p.page) || 1); const size = Number((p && p.size) || 20)
    return {
      list: filtered.slice((page - 1) * size, page * size), total: filtered.length, page, size,
      summary: { total: list.length, elec: list.filter((m) => m.type === '电').length, water: list.filter((m) => m.type === '水').length, online, offline: list.filter((m) => m.status === '离线').length, fault: list.filter((m) => m.status === '故障').length, integ: r2(online / list.length * 100), syncTime: '2026-11-30 15:58:12', syncCount: list.length, syncFail: 3 },
      substations, byCompany, sync: { source: '唐港股份数据中台', last: '2026-11-30 15:58:12', cycle: '5 分钟', success: list.length - 3, fail: 3, fields: ['表名称', '表底数', '所属单位', '泊位', '通讯状态'] }
    }
  },
  'upgrade/meter_orders': () => meterOrdersData(),
  'upgrade/meter_order_add': (p) => {
    const meter = meters().find((m) => m.name === p.meter)
    if (!meter) return { status: 400, code: 400, msg: '请选择有效水电表', data: null }
    const list = meterWorkorders().slice()
    const id = Math.max.apply(null, list.map((o) => Number(o.id) || 0)) + 1
    const alarm = METER_ALARM_TYPES.indexOf(p.alarm) > -1 ? p.alarm : '通讯中断'
    list.unshift({
      id, order: 'GD202611' + String(120 + id), meter: meter.name, code: meter.code, type: meter.type, company: meter.company, sub: meter.sub,
      alarm, level: alarm === '表计故障' ? '高' : (alarm === '通讯中断' ? '中' : '低'), time: formatTime(now()), fixTime: '', hours: null,
      status: '待处理', owner: p.owner || '待分配', flow: '已派单', remark: p.remark || ''
    })
    store.set('meter_workorders', list)
    return meterOrdersData()
  },
  'upgrade/meter_order_update': (p) => {
    const list = meterWorkorders().slice()
    const order = list.find((o) => String(o.id) === String(p.id))
    if (!order) return { status: 400, code: 400, msg: '工单不存在', data: null }
    if (order.status === '待处理') {
      order.status = '处理中'; order.flow = '派单 → 处理中'
    } else if (order.status === '处理中') {
      const start = new Date(String(order.time).replace(' ', 'T')).getTime()
      const end = new Date(Math.max(now().getTime(), start + 3600000))
      order.status = '已完成'; order.flow = '派单 → 处理 → 验收'; order.fixTime = formatTime(end); order.hours = r2((end.getTime() - start) / 3600000)
    }
    store.set('meter_workorders', list)
    return meterOrdersData()
  },
  'upgrade/gate_cranes': () => {
    const installed = GATE_CRANES.filter((g) => g.install === '已完成').length
    const running = GATE_CRANES.filter((g) => g.commission === '已投运').length
    const online = GATE_CRANES.filter((g) => g.status === '在线').length
    return { list: GATE_CRANES, shared: GATE_CRANES[0].oldMeter, summary: { installed, running, online, installRate: r2(installed / GATE_CRANES.length * 100), runningRate: r2(running / GATE_CRANES.length * 100), onlineRate: r2(online / GATE_CRANES.length * 100) } }
  },
  'upgrade/push_devices': (p) => {
    const list = devices().slice()
    const q = p && p.q ? list.filter((d) => (d.name + d.asset + d.meter).toLowerCase().indexOf(String(p.q).toLowerCase()) > -1) : list
    const type = p && p.type ? q.filter((d) => d.type === p.type) : q
    const status = p && p.status ? type.filter((d) => d.status === p.status) : type
    const page = Number((p && p.page) || 1); const size = Number((p && p.size) || 15)
    return {
      list: status.slice((page - 1) * size, page * size), total: status.length, page, size,
      summary: { total: list.length, online: list.filter((d) => d.status === '在线').length, offline: list.filter((d) => d.status === '离线').length, success: list.filter((d) => d.push === '成功').length, wait: list.filter((d) => d.push === '待推送').length, fail: list.filter((d) => d.push === '失败').length, power: sum(list.map((d) => d.power)), day: sum(list.map((d) => d.dayKwh)), last: '2026-11-30 15:55:00', cycle: '15 分钟 / 批', target: '河港集团数据中台', extra: 5 },
      byType: DEVICE_TYPES.map((t) => ({ name: t.type, value: t.count, online: list.filter((d) => d.type === t.type && d.status === '在线').length }))
    }
  },
  'upgrade/push_logs': () => pushLogData(),
  'upgrade/push_log_manual': () => {
    const manual = store.get('push_manual_logs', []).slice()
    const stamp = formatTime(now())
    manual.unshift({ id: Date.now(), batch: 'PS202611301600-' + String(manual.length + 1).padStart(2, '0'), time: stamp, target: '河港集团数据中台', total: 228, success: 228, fail: 0, cost: '296 ms', status: '成功' })
    store.set('push_manual_logs', manual)
    return pushLogData()
  },
  'upgrade/energy_analysis': (p) => {
    const dim = p.dim || 'company'
    const ptype = p.ptype || 'month'
    const rows = analysisByDim(dim, ptype)
    const total = rows.reduce((a, r) => ({ elec: a.elec + r.elec, tce: a.tce + r.tce, target: a.target + r.target, throughput: a.throughput + r.throughput }), { elec: 0, tce: 0, target: 0, throughput: 0 })
    const s = periodSeries(ANNUAL.elec, 'elec', ptype)
    const current = energyOf(ptype).elec
    const previous = previousEnergyOf(ptype).elec
    const sequential = sequentialPeriodValue(ANNUAL.elec, 'elec', ptype)
    return { dim, ptype, rows, series: s, summary: { elec: r2(total.elec), tce: r2(total.tce), target: r2(total.target), throughput: r2(total.throughput), perTon: r2(total.elec * 10000 / Math.max(1, total.throughput)), rate: r2(total.elec / Math.max(0.01, total.target) * 100), yoy: r2((current - previous) / Math.max(0.01, previous) * 100), mom: r2((current - sequential) / Math.max(0.01, sequential) * 100) } }
  },
  'upgrade/energy_warnings': () => warningData(),
  'upgrade/energy_warning_config': (p) => {
    const item = warnings().find((w) => w.level === p.level && w.name === p.name)
    const limit = Number(p.limit)
    if (!item || !Number.isFinite(limit) || limit <= 0) return { status: 400, code: 400, msg: '请选择有效对象并填写大于 0 的预警值', data: null }
    store.patch('warning_limits', { [item.id]: limit })
    return warningData()
  },
  'upgrade/energy_warning_ack': (p) => {
    const item = warnings().find((w) => w.id === p.id)
    if (!item) return { status: 400, code: 400, msg: '预警对象不存在', data: null }
    store.patch('warning_acks', { [item.id]: { time: formatTime(now()), by: 'admin' } })
    return warningData()
  },
  'upgrade/assessments': () => {
    const rows = assessments()
    return { list: rows, kinds: ['重点设备', '班组', '部门'], summary: { a: rows.filter((r) => r.grade === 'A').length, b: rows.filter((r) => r.grade === 'B').length, c: rows.filter((r) => r.grade === 'C').length, d: rows.filter((r) => r.grade === 'D').length, avg: r2(sum(rows.map((r) => r.score)) / rows.length) } }
  },
  'upgrade/idle': () => ({ rows: idleAnalysis(), summary: { idleKwh: sum(idleAnalysis().map((d) => d.idleKwh)), idleRatio: r2(sum(idleAnalysis().map((d) => d.idleKwh)) / sum(idleAnalysis().map((d) => d.kwh)) * 100), saveKwh: sum(idleAnalysis().map((d) => d.saveKwh)), saveTce: r2(sum(idleAnalysis().map((d) => d.saveKwh)) * TCE.elec), top: idleAnalysis().slice().sort((a, b) => b.idleEnergyRatio - a.idleEnergyRatio)[0].type } }),
  'upgrade/diagnoses': () => {
    const list = diagnoses()
    return { list, summary: { total: list.length, high: list.filter((d) => d.level === '高').length, mid: list.filter((d) => d.level === '中').length, dev: list.filter((d) => d.kind === '能耗偏离基准').length, perTon: list.filter((d) => d.kind === '单位吞吐量能耗预警').length }, byType: DEVICE_TYPES.map((t) => ({ name: t.type, value: list.filter((d) => d.type === t.type).length })) }
  },
  'upgrade/saving_report': (p) => savingReport(p.cycle || 'month'),
  'upgrade/company_report': (p) => ({ list: companyReport(p.ptype || 'month'), ptype: p.ptype || 'month' }),
  'upgrade/unit_report': (p) => {
    const ptype = p.ptype || 'month'
    const type = ['elec', 'water', 'gas', 'oil'].indexOf(p.type) > -1 ? p.type : 'elec'
    const rows = COMPANIES.map((c, i) => {
      const v = energyOf(ptype, COMPANY_W[i]); const pv = previousEnergyOf(ptype, COMPANY_W[i])
      const cur = type === 'oil' ? v.diesel + v.gasoline : v[type]
      const prev = type === 'oil' ? pv.diesel + pv.gasoline : pv[type]
      const tce = type === 'oil' ? v.diesel * TCE.diesel + v.gasoline * TCE.gasoline : cur * TCE[type]
      return { company: c, cur: r2(cur), prev: r2(prev), yoy: r2((cur - prev) / Math.max(0.01, prev) * 100), ratio: r2(COMPANY_W[i] * 100), tce: r2(tce) }
    })
    const cur0 = sum(rows.map((x) => x.cur)); const prev0 = sum(rows.map((x) => x.prev))
    return { ptype, type, rows, total: { cur: r2(cur0), prev: r2(prev0), yoy: r2((cur0 - prev0) / Math.max(0.01, prev0) * 100), tce: r2(sum(rows.map((x) => x.tce))) } }
  },
  'upgrade/rank': (p) => {
    const ptype = p.ptype || 'year'
    const list = deviceReport(ptype).map((d) => ({
      type: d.type, count: d.count, perTon: d.perTon, gb: d.gb, gap: d.gap,
      level: d.gap < -10 ? '优于国标' : d.gap <= 0 ? '达标' : '超标', tce: d.tce
    })).sort((a, b) => a.perTon - b.perTon).map((x, i) => Object.assign({ rank: i + 1 }, x))
    return { ptype, list, avgGap: r2(sum(list.map((x) => x.gap)) / list.length), ok: list.filter((x) => x.gap <= 0).length, over: list.filter((x) => x.gap > 0).length }
  },
  'upgrade/energy_assess': (p) => {
    const kind = ['company', 'dept', 'team'].indexOf(p.kind) > -1 ? p.kind : 'company'
    const ptype = p.ptype || 'month'
    const type = ['elec', 'water', 'oil'].indexOf(p.type) > -1 ? p.type : 'elec'
    const mk = monthKey(p)
    const m = monthIdx(mk)
    const targets = targetsOfPeriod(ptype, mk)
    const values = (weight, previous) => {
      if (ptype !== 'month') return (previous ? previousEnergyOf(ptype, weight) : energyOf(ptype, weight))
      const value = {}
      ;['elec', 'water', 'gas', 'diesel', 'gasoline'].forEach((key) => { value[key] = monthly(ANNUAL[key], key, previous)[m] * weight })
      return value
    }
    const currentGroup = values(1, false)
    const previousGroup = values(1, true)
    const actualTotal = energyMetric(currentGroup, type)
    const previousTotal = energyMetric(previousGroup, type)
    const r = rng(kind.length * 71 + m)
    let rows
    if (kind === 'company') {
      rows = targets.map((t, ci) => ({
        name: t.company,
        target: r2(t[type]),
        actual: r2(energyMetric(values(COMPANY_W[ci], false), type)),
        previous: r2(energyMetric(values(COMPANY_W[ci], true), type)),
        source: t.source
      }))
    } else {
      const names = kind === 'dept' ? DEPARTMENTS : TEAMS
      const wts = names.map(() => 0.5 + r()); const tw = sum(wts)
      const targetTotal = sum(targets.map((t) => t[type]))
      rows = names.map((nm, i) => {
        const w = wts[i] / tw
        return { name: nm, target: r2(targetTotal * w), actual: r2(actualTotal * w), previous: r2(previousTotal * w), source: '自动对接' }
      })
    }
    rows.forEach((x) => {
      x.rate = r2(x.actual / Math.max(0.01, x.target) * 100)
      x.status = x.rate <= 100 ? '达标' : '超标'
      x.yoy = r2((x.actual - x.previous) / Math.max(0.01, x.previous) * 100)
    })
    const t = sum(rows.map((x) => x.target)); const a = sum(rows.map((x) => x.actual))
    const unit = type === 'elec' ? '万kWh' : 't'
    return { kind, ptype, type, unit, month: mk, rows, summary: { target: r2(t), actual: r2(a), rate: r2(a / Math.max(0.01, t) * 100), over: rows.filter((x) => x.status === '超标').length, ok: rows.filter((x) => x.status === '达标').length } }
  },
  'upgrade/collect': (p) => {
    const type = ['elec', 'water', 'oil', 'gas'].indexOf(p.type) > -1 ? p.type : 'elec'
    const meta = {
      elec: { name: '电', loadUnit: 'MW', todayUnit: '万kWh', peak: 6.9, today: 12.6, load: 5.4 },
      water: { name: '水', loadUnit: 'm³/h', todayUnit: 't', peak: 186, today: 2860, load: 128 },
      oil: { name: '油', loadUnit: 'L/min', todayUnit: 'L', peak: 1.4, today: 926, load: 0.6 },
      gas: { name: '气', loadUnit: 'm³/h', todayUnit: 'm³', peak: 110, today: 1380, load: 48 }
    }[type]
    const r = rng(meta.today * 97 + type.length)
    const shape = type === 'elec' ? (h) => 0.55 + 0.45 * Math.sin((h - 6) / 24 * Math.PI * 2) + (h > 18 && h < 22 ? 0.15 : 0)
      : type === 'water' ? (h) => 0.5 + 0.5 * Math.sin((h - 7) / 24 * Math.PI) : (h) => 0.45 + 0.55 * Math.sin((h - 5) / 24 * Math.PI)
    const hours = []; for (let h = 0; h < 24; h++) hours.push(r2(meta.load * Math.max(0.12, shape(h)) * (0.95 + r() * 0.1)))
    let list
    if (type === 'elec') list = meters().filter((x) => x.type === '电' && x.kind === '进线').slice(0, 10).map((x, i) => Object.assign({}, x, { reading: r2(1600 + r() * 1400), unit: 'kW', time: '2026-11-30 15:58:12' }))
    else if (type === 'water') list = meters().filter((x) => x.type === '水').slice(0, 10).map((x) => Object.assign({}, x, { reading: r2(12 + r() * 60), unit: 'm³/h', time: '2026-11-30 15:58:12' }))
    else {
      const names = type === 'oil' ? ['门机加油机', '场桥加油机', '流机加油机', '船舶加油码头', '自备油库', '加油车'] : ['食堂燃气表', '锅炉房燃气表', '热水炉燃气表', '综合楼燃气表', '维修车间燃气表']
      list = names.map((nm, i) => ({ id: i + 1, code: (type === 'oil' ? 'OIL' : 'GAS') + (3010 + i), name: nm, company: COMPANIES[i % COMPANIES.length], sub: type === 'oil' ? '自备油库' : '燃气总表', reading: r2((type === 'oil' ? 0.05 : 20) + r() * (type === 'oil' ? 0.25 : 70)), unit: meta.loadUnit, status: r() < 0.9 ? '在线' : '离线', time: '2026-11-30 15:58:12' }))
    }
    const online = list.filter((x) => x.status === '在线').length
    const peak = Math.max.apply(null, hours); const peakTime = hours.indexOf(peak) + ':00'
    const today = type === 'elec' ? r2(sum(hours) / 10) : type === 'oil' ? r2(sum(hours) * 60) : r2(sum(hours))
    return { type, name: meta.name, hours, list, summary: { load: hours[15], loadUnit: meta.loadUnit, today, todayUnit: meta.todayUnit, peak, peakTime, online, total: list.length, rate: r2(online / list.length * 100), time: '2026-11-30 15:58:12', cycle: '5 分钟' } }
  },
  'upgrade/green_monitor': () => {
    const r = rng(2468)
    const keys = Object.keys(GREEN)
    const g = greenReport('day')
    const rows = keys.map((k, i) => {
      const cap = GREEN[k].cap; const capUnit = GREEN[k].capUnit
      const ratio = k === 'pv' ? 0.62 : k === 'wind' ? 0.48 : k === 'storage' ? 0.35 : k === 'shore' ? 0.4 : 0.2
      return { key: k, name: GREEN[k].name, cap, capUnit, output: r2(GREEN[k].power * ratio * 1000 * (0.96 + r() * 0.08)), outputUnit: 'kW', today: g.rows[i].gen, total: GREEN[k].year, carbon: g.rows[i].carbon, carbonBasis: g.rows[i].carbonBasis, status: '运行中' }
    })
    const hours = []; for (let h = 0; h < 24; h++) hours.push(h)
    const curve = keys.map((k) => ({ key: k, name: GREEN[k].name, data: hours.map((h) => r2(k === 'pv' ? Math.max(0, Math.sin((h - 6) / 13 * Math.PI)) * GREEN.pv.cap * 1000 * (0.92 + r() * 0.16) : k === 'wind' ? GREEN.wind.cap * 1000 * (0.3 + 0.25 * Math.sin(h / 24 * Math.PI * 2 + 1)) * (0.9 + r() * 0.2) : k === 'storage' ? (h >= 8 && h <= 20 ? GREEN.storage.power * 1000 * 0.3 : -GREEN.storage.power * 1000 * 0.15) * (0.9 + r() * 0.2) : k === 'shore' ? GREEN.shore.cap * 1000 * 0.3 * (0.8 + r() * 0.4) : GREEN.charger.cap * 1000 * (h >= 7 && h <= 19 ? 0.2 : 0.08) * (0.8 + r() * 0.4))) }))
    return { rows, hours, curve, summary: { output: r2(sum(rows.map((x) => x.output))), today: r2(sum(g.rows.map((x) => x.gen))), carbon: r2(sum(g.rows.map((x) => x.carbon))), ratio: r2(sum(rows.map((x) => x.output)) / 18000 * 100), time: '2026-11-30 15:58:12' } }
  },
  'upgrade/handling_report': (p) => handlingReport(p),
  'upgrade/entry_handling': (p) => { const mk = monthKey(p); return { month: mk, list: defaultHandling(monthIdx(mk)).map((d, i) => Object.assign({}, handlingOfMonth(mk)[i], { defaultForeign: d.foreign, defaultDomestic: d.domestic })) } },
  'upgrade/entry_handling_save': (p) => {
    const mk = monthKey(p); const map = {}
    ;(Array.isArray(p.rows) ? p.rows : []).forEach((r) => { if (r && r.company) map[r.company] = { foreign: Number(r.foreign) || 0, domestic: Number(r.domestic) || 0, time: '2026-11-30 16:02' } })
    const all = store.get(HANDLING_STORE, {}); all[mk] = map; store.set(HANDLING_STORE, all)
    return { month: mk, list: handlingOfMonth(mk) }
  },
  'upgrade/entry_target': (p) => { const mk = monthKey(p); return { month: mk, list: targetsOfMonth(mk) } },
  'upgrade/entry_target_save': (p) => {
    const mk = monthKey(p); const map = {}
    ;(Array.isArray(p.rows) ? p.rows : []).forEach((r) => { if (r && r.company) map[r.company] = { elec: Number(r.elec) || 0, water: Number(r.water) || 0, oil: Number(r.oil) || 0, time: '2026-11-30 16:02' } })
    const all = store.get(TARGET_STORE, {}); all[mk] = map; store.set(TARGET_STORE, all)
    return { month: mk, list: targetsOfMonth(mk) }
  },
  'upgrade/team/org': () => ({ group: GROUP, companies: ORG_COMPANIES.map((c) => ({ id: c.id, name: c.name, code: c.code, leader: c.leader, users: c.users, depts: departmentsOf(c.name) })) }),
  'upgrade/team/schedule': (p) => {
    const dept = ORG_DEPTS.find((d) => String(d.id) === String(p.deptId)) || ORG_DEPTS[0]
    const start = /^\d{4}-\d{2}-\d{2}$/.test(String(p.start || '')) ? String(p.start) : '2026-11-30'
    const days = Math.max(4, Math.min(31, Number(p.days) || 8))
    const offset = departmentsOf(dept.company).indexOf(dept) % 4
    const overrides = store.get('schedule', {})
    return {
      dept, offset, teams: teamsOf(dept.id), cycle: SHIFT_CYCLE, info: SHIFT_INFO,
      cols: scheduleGrid(offset, start, days, overrides, dept.id),
      changed: Object.keys(overrides).filter((k) => k.indexOf(dept.id + '|') === 0).length
    }
  },
  'upgrade/team/schedule_set': (p) => {
    const dept = ORG_DEPTS.find((d) => String(d.id) === String(p.deptId)) || ORG_DEPTS[0]
    const field = p.field === 'night' ? 'night' : 'day'
    const all = store.get('schedule', {})
    const key = dept.id + '|' + p.date + '|' + field
    if (['A', 'B', 'C', 'D'].indexOf(p.letter) > -1) all[key] = p.letter; else delete all[key]
    store.set('schedule', all)
    return H['upgrade/team/schedule'](p)
  },
  'upgrade/team/schedule_reset': (p) => {
    const all = store.get('schedule', {})
    Object.keys(all).forEach((k) => { if (k.indexOf(String(p.deptId) + '|') === 0) delete all[k] })
    store.set('schedule', all)
    return H['upgrade/team/schedule'](p)
  },
  'upgrade/device_report': (p) => ({ list: deviceReport(p.ptype || 'month'), ptype: p.ptype || 'month' }),
  'upgrade/loss_report': (p) => ({ list: lossReport(p.ptype || 'month'), ptype: p.ptype || 'month' }),
  'upgrade/green_report': (p) => Object.assign(greenReport(p.ptype || 'month'), { ptype: p.ptype || 'month' }),
  'upgrade/custom_report': (p) => customReportData(p),
  'upgrade/custom_report_template_save': (p) => {
    const source = CUSTOM_REPORTS[p.source] ? p.source : 'company'
    const config = CUSTOM_REPORTS[source]
    const name = String(p.name || '').trim()
    const allowed = config.metrics.map((m) => m.key)
    const metrics = (Array.isArray(p.metrics) ? p.metrics : []).filter((k, i, a) => allowed.indexOf(k) > -1 && a.indexOf(k) === i)
    const ptype = (config.periods || ['day', 'month', 'year']).indexOf(p.ptype) > -1 ? p.ptype : (config.periods ? config.periods[0] : 'month')
    if (!name || name.length > 40 || !metrics.length) return { status: 400, code: 400, msg: '请填写 40 字以内的模板名称并至少选择一个指标', data: null }
    const templates = store.get('report_templates', []).slice()
    const id = p.id ? Number(p.id) : Math.max(0, ...templates.map((t) => Number(t.id) || 0)) + 1
    const item = { id, name, source, ptype, metrics, updated: formatTime(now()) }
    const index = templates.findIndex((t) => Number(t.id) === id)
    if (index > -1) templates[index] = item; else templates.unshift(item)
    store.set('report_templates', templates.slice(0, 30))
    return { item, list: store.get('report_templates', []) }
  },
  'upgrade/custom_report_template_delete': (p) => {
    const list = store.get('report_templates', []).filter((t) => Number(t.id) !== Number(p.id))
    store.set('report_templates', list)
    return { list }
  },
  'upgrade/org_tree': () => ({ list: permissionOrgs() }),
  'upgrade/roles': () => ({ list: permissionRoles() }),
  'upgrade/users': () => ({ list: permissionUsers() }),
  'upgrade/permission_save': (p) => {
    const keys = { orgs: 'permission_orgs', roles: 'permission_roles', users: 'permission_users' }
    if (!keys[p.kind] || !Array.isArray(p.list)) return { status: 400, code: 400, msg: '权限数据格式不正确', data: null }
    store.set(keys[p.kind], p.list)
    return { list: p.list }
  },
  'upgrade/carbon_codes': () => ({ list: carbonCodes() }),
  /** 独立能源大屏：复用首页、设备、预警、采集和绿电的同源口径。 */
  'upgrade/energy_screen': (p) => {
    const ptype = ['day', 'month', 'year'].indexOf(p.ptype) > -1 ? p.ptype : 'year'
    const home = H['upgrade/home_energy']({ ptype })
    const analysis = H['upgrade/energy_analysis']({ ptype, dim: 'company' })
    const carbon = H['upgrade/carbon_summary']({ ptype })
    const cumulativeCarbon = H['upgrade/carbon_summary']({ ptype: 'year' })
    const deviceRows = deviceReport(ptype)
    const deviceState = H['upgrade/push_devices']({ page: 1, size: 1 })
    const maintenance = meterOrdersData().summary
    const green = greenReport(ptype)
    const greenDay = greenReport('day')
    const greenMonth = greenReport('month')
    const greenYear = greenReport('year')
    const monitor = H['upgrade/green_monitor']({})
    const collect = H['upgrade/collect']({ type: 'elec' })
    const greenFactor = Math.abs(factorOf('绿电（光伏/风电）减排折算').factor)
    const generation = MONTH_LABELS.map((_, i) => r2(green.months[0][i] + green.months[1][i]))
    const prevGeneration = MONTH_LABELS.map((_, i) => r2(green.months[0][i] * PREV_K[i] + green.months[1][i] * PREV_K[i]))
    const generationYoy = generation.map((v, i) => r2((v - prevGeneration[i]) / Math.max(0.01, prevGeneration[i]) * 100))

    // 各能源趋势统一折算为 tce，保持不同能源可在同一坐标下比较。
    const totalTceAnnual = toTce(ANNUAL)
    const energyDefs = [
      { key: 'total', name: '总体', total: totalTceAnnual, factor: 1 },
      { key: 'elec', name: '电', total: ANNUAL.elec, factor: TCE.elec },
      { key: 'water', name: '水', total: ANNUAL.water, factor: TCE.water },
      { key: 'oil', name: '油', total: ANNUAL.diesel + ANNUAL.gasoline, factor: (TCE.diesel + TCE.gasoline) / 2 },
      { key: 'gas', name: '气', total: ANNUAL.gas, factor: TCE.gas }
    ]
    const energyTrendByType = {}
    energyDefs.forEach((def) => {
      const s = periodSeries(def.total, 'screen_' + def.key, ptype)
      energyTrendByType[def.key] = {
        name: def.name,
        x: s.x,
        cur: s.cur.map((v) => r2(v * def.factor)),
        prev: s.prev.map((v) => r2(v * def.factor))
      }
    })

    const forecastSeries = periodSeries(ANNUAL.elec * 1.035, 'screen_forecast', ptype)
    const fx = analysis.series.x
    const split = Math.max(1, Math.floor(fx.length * 0.65))
    const forecast = {
      x: fx,
      unit: '万kWh',
      split,
      splitLabel: fx[split],
      lastLabel: fx[fx.length - 1],
      actual: analysis.series.cur.map((v, i) => i <= split ? r2(v / 10000) : null),
      predicted: forecastSeries.cur.map((v, i) => i >= split ? r2(v / 10000) : null)
    }

    const assessment = [
      { name: '综合能耗', unit: '万kWh', target: r2(analysis.summary.target), actual: r2(analysis.summary.elec) },
      { name: '单位吞吐量能耗', unit: 'kWh/TEU', target: r2(analysis.summary.perTon * 1.05), actual: analysis.summary.perTon },
      { name: '碳排放总量', unit: 'tCO₂', target: r2(carbon.prev * 0.95), actual: carbon.total },
      { name: '碳排放强度', unit: 'tCO₂/万TEU', target: r2(carbon.intensity * 1.08), actual: carbon.intensity }
    ]

    const diagnoses = H['upgrade/diagnoses']({}).list
    let warningDevices = diagnoses
      .filter((d) => d.perTon > d.threshold)
      .sort((a, b) => (b.perTon / b.threshold) - (a.perTon / a.threshold))
      .map((d) => ({
        id: d.id,
        device: d.device,
        type: d.type,
        company: d.company,
        kind: d.kind,
        actual: d.perTon,
        target: d.threshold,
        exceed: r2((d.perTon / d.threshold - 1) * 100),
        level: d.level,
        cause: d.cause,
        advice: d.advice,
        time: d.time
      }))
    if (!warningDevices.length) {
      warningDevices = deviceRows.filter((d) => d.perTon > d.gb).map((d, i) => ({
        id: 'fallback-' + i,
        device: d.type + '设备',
        type: d.type,
        company: '集团',
        kind: '单位能耗超指标',
        actual: d.perTon,
        target: d.gb,
        exceed: r2((d.perTon / d.gb - 1) * 100),
        level: '中',
        cause: '单位能耗高于指标值',
        advice: '结合作业量与设备工况复核并安排点检',
        time: formatTime(now())
      }))
    }

    const installedKeys = ['pv', 'wind', 'storage', 'shore', 'charger']
    const capacityKw = r2(sum(installedKeys.map((k) => GREEN[k].cap)) * 1000)
    const greenFacilityStats = green.keys.map((item, i) => {
      const key = item.key
      const dayRow = greenDay.rows[i] || {}
      const monthRow = greenMonth.rows[i] || {}
      const yearRow = greenYear.rows[i] || {}
      const mon = monitor.rows[i] || {}
      return {
        key,
        name: item.name,
        yesterday: r2(dayRow.gen || 0),
        month: r2(monthRow.gen || 0),
        year: r2(yearRow.gen || 0),
        cumulative: r2(GREEN[key].year),
        output: r2(mon.output || 0)
      }
    })
    const pvWindRows = greenYear.rows.filter((r) => r.key === 'pv' || r.key === 'wind')
    const totalGeneration = r2(sum(pvWindRows.map((r) => r.gen)))
    const greenOverview = {
      cleanRate: r2(carbon.greenRate),
      carbonReduction: cumulativeCarbon.greenCarbon,
      trees: Math.round(cumulativeCarbon.greenCarbon * 50), // 按每颗树年固碳约 20kg 折算
      treesUnit: '颗',
      capacityKw,
      realtimeKw: monitor.summary.output,
      totalGeneration,
      facilities: greenFacilityStats
    }
    const greenTrendByType = {}
    green.keys.forEach((item, i) => {
      const values = green.months[i]
      const prev = values.map((v, j) => r2(v * PREV_K[j]))
      greenTrendByType[item.key] = {
        name: item.name,
        months: MONTH_LABELS,
        generation: values.map((v) => r2(v)),
        yoy: values.map((v, j) => r2((v - prev[j]) / Math.max(0.01, prev[j]) * 100)),
        carbon: values.map((v) => r2(v * 10000 / 1000 * greenFactor))
      }
    })
    const greenTrend = {
      months: MONTH_LABELS,
      generation,
      yoy: generationYoy,
      carbon: generation.map((v) => r2(v * 10000 / 1000 * greenFactor))
    }
    // ---- 新版驾驶舱增量字段：折标透明、绿电含外购、周期粒度、双主线总览 ----
    // 外购绿电：计入绿电供应构成，不计入自发电量与装机容量，减排单列不重复折算。
    const PURCHASED_YEAR = 860000
    const purchasedPeriod = periodValue(PURCHASED_YEAR, 'purchased_green', ptype)
    const energyFactorLabel = {
      elec: '0.1229 kgce/kWh', water: '0.2571 kgce/t', gas: '1.2143 kgce/m³',
      oil: '柴油 1.4571 / 汽油 1.4714 kgce/L'
    }
    const energyBars = home.items.map((i) => Object.assign({}, i, {
      factorLabel: energyFactorLabel[i.key] || '',
      caption: i.value + ' ' + i.unit + ' × 折标系数 → ' + i.tce + ' tce（占比 ' + i.ratio + '%）'
    }))
    const GC_COLORS = [
      { color1: '#3ce0b0', color2: '#0f8f78' },
      { color1: '#48d8f0', color2: '#1670a8' },
      { color1: '#8fd66a', color2: '#3f8f3c' },
      { color1: '#f5c95b', color2: '#c07d1c' },
      { color1: '#8fa8f5', color2: '#4a56ad' },
      { color1: '#ff9d6b', color2: '#c0502a' }
    ]
    const gcRows = green.keys.map((item, i) => ({
      key: item.key, name: item.name, value: r2(green.rows[i].gen),
      basis: green.rows[i].carbonBasis, self: true
    }))
    gcRows.push({
      key: 'purchase', name: '外购绿电', value: r2(purchasedPeriod.value),
      basis: '计入绿电供应构成；不计自发电量与装机容量；减排单列不重复折算', self: false
    })
    const gcTotal = sum(gcRows.map((x) => x.value))
    const greenComposition = gcRows.map((x, i) => Object.assign(x, {
      ratio: r2(x.value / Math.max(0.01, gcTotal) * 100),
      color1: GC_COLORS[i].color1, color2: GC_COLORS[i].color2
    }))
    const greenSupply = {
      total: r2(gcTotal), unit: 'kWh',
      self: r2(sum(gcRows.filter((x) => x.self).map((x) => x.value))),
      purchased: r2(purchasedPeriod.value),
      purchasedRatio: r2(purchasedPeriod.value / Math.max(0.01, gcTotal) * 100),
      basis: '自发绿电 + 外购绿电构成供应总量；清洁率沿用碳核算同源口径'
    }
    // 分类绿电产能随日 / 月 / 年切换粒度（日 24h、月 30d、年 12 月），与用能趋势对称。
    const greenTrendByPeriod = {}
    green.keys.concat([{ key: 'purchase', name: '外购绿电' }]).forEach((item) => {
      const s = periodSeries(item.key === 'purchase' ? PURCHASED_YEAR : GREEN[item.key].year, 'screen_gp_' + item.key, ptype)
      greenTrendByPeriod[item.key] = {
        name: item.name, x: s.x,
        generation: s.cur.map((v) => r2(v / 10000)),
        prev: s.prev.map((v) => r2(v / 10000)),
        yoy: s.cur.map((v, j) => r2((v - s.prev[j]) / Math.max(0.01, s.prev[j]) * 100))
      }
    })
    const axis = {
      type: ptype,
      x: energyTrendByType.total.x,
      name: ptype === 'day' ? '24 小时' : ptype === 'month' ? '当月每日' : '全年每月'
    }
    // 中栏通栏总览：能耗（tce）与绿电（万kWh）同框，当期柱 + 同期面积，共用周期轴。
    const ovEnergy = periodSeries(totalTceAnnual, 'screen_ov_energy', ptype)
    const ovGreen = periodSeries(GREEN.pv.year + GREEN.wind.year, 'screen_ov_green', ptype)
    const overviewTrend = {
      x: ovEnergy.x,
      energy: { cur: ovEnergy.cur.map((v) => r2(v)), prev: ovEnergy.prev.map((v) => r2(v)), unit: 'tce' },
      green: { cur: ovGreen.cur.map((v) => r2(v / 10000)), prev: ovGreen.prev.map((v) => r2(v / 10000)), unit: '万kWh' }
    }
    // 设施明细四列同屏（日 / 月 / 年 / 累计），另列外购绿电，切换之外也能横向比较。
    const greenFacilities = greenFacilityStats.map((f) => ({
      key: f.key, name: f.name, day: f.yesterday, month: f.month, year: f.year,
      cumulative: f.cumulative, output: f.output, basis: '自有设施'
    }))
    greenFacilities.push({
      key: 'purchase', name: '外购绿电',
      day: r2(periodValue(PURCHASED_YEAR, 'purchased_green', 'day').value),
      month: r2(periodValue(PURCHASED_YEAR, 'purchased_green', 'month').value),
      year: r2(periodValue(PURCHASED_YEAR, 'purchased_green', 'year').value),
      cumulative: PURCHASED_YEAR, output: 0, basis: '外购采购'
    })
    const kpis = [
      { label: '综合能耗', value: r2(analysis.summary.elec), unit: '万kWh' },
      { label: '清洁能源使用率', value: r2(carbon.greenRate), unit: '%' },
      { label: '绿电总发电量', value: totalGeneration, unit: 'kWh' },
      { label: '等效植树', value: greenOverview.trees, unit: greenOverview.treesUnit }
    ]
    const mapAssets = [
      { label: '装机容量', value: capacityKw, unit: 'kW' },
      { label: '充电桩', value: GREEN.charger.count, unit: '个' },
      { label: '光伏占地', value: GREEN.pv.count * 425, unit: 'm²' },
      { label: '实时功率', value: monitor.summary.output, unit: 'kW' }
    ]

    return {
      ptype,
      updated: formatTime(now()),
      summary: {
        tce: home.totalTce,
        elec: analysis.summary.elec,
        target: analysis.summary.target,
        rate: analysis.summary.rate,
        throughput: analysis.summary.throughput,
        perTon: analysis.summary.perTon,
        yoy: analysis.summary.yoy,
        carbon: home.carbon.total,
        greenKwh: home.carbon.greenKwh,
        greenCarbon: home.carbon.greenCarbon,
        currentPower: monitor.summary.output,
        currentLoad: collect.summary.load,
        todayGreen: monitor.summary.today,
        greenRatio: monitor.summary.ratio
      },
      devices: {
        list: deviceRows,
        total: deviceState.summary.total,
        online: deviceState.summary.online,
        offline: deviceState.summary.offline,
        onlineRate: r2(deviceState.summary.online / Math.max(1, deviceState.summary.total) * 100),
        warnings: warningDevices.length,
        doing: maintenance.doing,
        byType: deviceState.byType
      },
      energyMix: home.items,
      energyBars,
      energyTrendByType,
      axis,
      overviewTrend,
      kpis,
      assessment,
      forecast,
      carbonTrend: carbon.series,
      warningDevices,
      mapAssets,
      greenOverview,
      greenComposition,
      greenSupply,
      greenFacilities,
      greenTrend,
      greenTrendByType,
      greenTrendByPeriod,
      energyTrend: analysis.series,
      green: {
        list: green.rows,
        facilities: monitor.rows,
        months: MONTH_LABELS,
        generation,
        carbon: greenTrend.carbon
      }
    }
  },
  /** 首页驾驶舱：水电气油日 / 月 / 年用量及占比 + 碳排放 / 绿电 */
  'upgrade/home_energy': (p) => {
    const ptype = p.ptype || 'year'
    const v = energyOf(ptype)
    const cs = H['upgrade/carbon_summary']({ ptype })
    const items = [
      { key: 'elec', name: '电', value: r2(v.elec / 10000), unit: '万kWh', tce: v.elec * TCE.elec },
      { key: 'water', name: '水', value: r2(v.water), unit: 't', tce: v.water * TCE.water },
      { key: 'gas', name: '气', value: r2(v.gas), unit: 'm³', tce: v.gas * TCE.gas },
      { key: 'oil', name: '油', value: r2(v.diesel + v.gasoline), unit: 'L', tce: (v.diesel * TCE.diesel + v.gasoline * TCE.gasoline) }
    ]
    const tt = sum(items.map((i) => i.tce))
    return { ptype, items: items.map((i) => Object.assign(i, { tce: r2(i.tce), ratio: r2(i.tce / tt * 100) })), totalTce: r2(tt), carbon: { total: cs.total, greenKwh: r2(cs.greenKwh / 10000), greenCarbon: cs.greenCarbon, greenRate: cs.greenRate } }
  }
}

export { H as UPGRADE_HANDLERS, COMPANIES, BERTHS, ORG, DEPARTMENTS, TEAMS, SUBSTATIONS, DEVICE_TYPES, MONTH_LABELS, ANNUAL, THROUGHPUT }
