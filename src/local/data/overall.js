/**
 * 关键页面的手工数据（大屏 / 港区综合能耗布置图）
 * --------------------------------------------------------------
 * 这几个页面是进入系统后的首屏，按统一能碳口径给出完整、自洽数据，不走结构生成器的启发式取值。
 * 口径：年吞吐量 512400 t = 51.24 万吨；综合能耗 701.9 tce（三边界 526.8 / 666.7 / 701.9）
 *       → 单位能耗 13.70 tce/万吨，目标 14.0、上年 13.95、行业标准 14.5
 * 各月按季节系数拆分（12 月为计划值 0），上年同期按 ±5% 波动，全部确定性。
 * 换算系数：电 0.1229 tce/万kWh，柴油 1.4571 tce/t，天然气 1.33 tce/t
 */

const MONTH_W = [0.072, 0.061, 0.081, 0.083, 0.086, 0.088, 0.091, 0.092, 0.09, 0.089, 0.087, 0]
/** 按月份权重把年总量拆成 12 个月 */
function split (annual, round) {
  const f = Math.pow(10, round || 0)
  return MONTH_W.map((w) => Math.round(annual * w * f) / f)
}
/** 上年同期：按 ±5% 波动 */
const PREV_K = [0.97, 1.04, 0.95, 1.02, 0.96, 1.05, 0.98, 1.03, 0.94, 1.01, 0.99, 1]
function prevYear (cur) {
  return cur.map((v, i) => Math.round(v * PREV_K[i] * 100) / 100)
}
/** 同比（%） */
function yoy (cur) {
  const p = prevYear(cur)
  return cur.map((v, i) => (p[i] ? Math.round((v - p[i]) / p[i] * 1000) / 10 : 0))
}

// ---- 年度量 ----
const ANNUAL = {
  throughput: 512400, // t
  elec: 5424.7, // 万kWh ≈ 666.7 tce
  oil: 300, // T
  gas: 50, // T
  tce: 701.9, // tce
  andian: 210, // 万kWh
  water: 82.6, // 万t
  derv: 212, // T 柴油（含于油）
  gasoline: 88 // T 汽油（含于油）
}
const VESSEL_CALLS = [42, 38, 45, 46, 48, 50, 51, 52, 49, 47, 46, 0]
const M = 10 // 当月（11 月）在月序列中的下标

/** 大屏 / 态势页：Tsg_overall_trend/overall_data */
export function overallData () {
  const ttl = split(ANNUAL.throughput)
  const ep = split(ANNUAL.elec, 1)
  const oil = split(ANNUAL.oil, 1)
  const gas = split(ANNUAL.gas, 1)
  const tce = split(ANNUAL.tce, 1)
  const andian = split(ANNUAL.andian, 1)
  const water = split(ANNUAL.water, 1)
  return {
    zttl: ANNUAL.throughput,
    ttlarr: ttl,
    ttlarr1: yoy(ttl),
    gylgcs: VESSEL_CALLS,
    gylgcs1: yoy(VESSEL_CALLS),
    nhep: Math.round(ANNUAL.elec * 10000), // kWh
    nhoil: ANNUAL.oil,
    nwm: [
      { name: '煤炭', value: 186420, bfb: '36.39%' },
      { name: '矿石', value: 143120, bfb: '27.92%' },
      { name: '钢材', value: 87540, bfb: '17.08%' },
      { name: '其他', value: 95320, bfb: '18.61%' }
    ],
    jck: [
      { name: '集装箱', value: 298600, bfb: '58.28%' },
      { name: '散粮', value: 96400, bfb: '18.81%' },
      { name: '设备', value: 58300, bfb: '11.38%' },
      { name: '其他', value: 59100, bfb: '11.53%' }
    ],
    // 设备平均能耗（tce/万标箱）与目标值
    sbpjnh_cq: 1.92,
    sbpjnh_cq_mubiao: 2.0,
    sbpjnh_aq: 2.86,
    sbpjnh_aq_mubiao: 3.0,
    sbpjnh_spysc: 3.14,
    sbpjnh_spysc_mubiao: 3.2,
    sbpjnh_kc: 2.58,
    sbpjnh_kc_mubiao: 2.6,
    zghcwcqk: [
      { VESSEL_NAME: '中远海运双子座', LINE_OPERATOR: '中远海运', TRADE_TYPE: '外贸', CONTAINER_COUNT: 1850, CONTAINER_WORK_COUNT: 1320 },
      { VESSEL_NAME: '长锦安妮', LINE_OPERATOR: '长锦商船', TRADE_TYPE: '外贸', CONTAINER_COUNT: 1420, CONTAINER_WORK_COUNT: 1420 },
      { VESSEL_NAME: '新海丰马尼拉', LINE_OPERATOR: '新海丰', TRADE_TYPE: '内贸', CONTAINER_COUNT: 960, CONTAINER_WORK_COUNT: 410 },
      { VESSEL_NAME: '中谷南海', LINE_OPERATOR: '中谷物流', TRADE_TYPE: '内贸', CONTAINER_COUNT: 1100, CONTAINER_WORK_COUNT: 0 }
    ],
    mrsjgl: { VSL_COUNT: 12, TRUCK_TRANS_COUNT: 3860, VSL_CTR_COUNT: 5210, UFV_COUNT: 28460 },
    ep_year_echart: { prev_year: prevYear(ep), current_year: ep, rate_year: yoy(ep) },
    qf_year_echart: { prev_year: prevYear(water), current_year: water, rate_year: yoy(water) },
    oil_year_echart: { prev_year: prevYear(oil), current_year: oil, rate_year: yoy(oil) },
    tce_year_echart: { prev_year: prevYear(tce), current_year: tce, rate_year: yoy(tce) },
    andian_year_echart: { prev_year: prevYear(andian), current_year: andian, rate_year: yoy(andian) },
    gqf_year_echart: { prev_year: prevYear(gas), current_year: gas, rate_year: yoy(gas) },
    // 态势页指标均为标量：同比 / 环比（%）、当月用量
    ep_year_on_year: 3.2,
    qf_year_on_year: 1.4,
    gqf_year_on_year: 0.9,
    derv_year_on_year: -2.1,
    gasoline_year_on_year: 0.3,
    ep_month_total_sum: ep[M],
    ep_chain_ratio: 3.6,
    qf_month_total_sum: water[M],
    qf_chain_ratio: 1.2,
    gqf_month_total_sum: Math.round(gas[M] * 1000),
    gqf_chain_ratio: 0.8,
    derv_month_total_sum: Math.round(split(ANNUAL.derv, 1)[M] * 1000),
    derv_chain_ratio: -1.6,
    gasoline_month_total_sum: Math.round(split(ANNUAL.gasoline, 1)[M] * 1000),
    gasoline_chain_ratio: 0.4,
    ep_month_echart: { current_month: ep.slice(5, 11), prev_month: prevYear(ep).slice(5, 11) }
  }
}

/** 总体态势：Tsg_overall_trend/overall_rate（单位能耗按 tce/万吨，吞吐量按万吨） */
const sum = (arr) => arr.reduce((a, b) => a + b, 0)
const tce = (arr, k) => Math.round(sum(arr) * k * 100) / 100

export function overallRate () {
  const d = overallData()
  return {
    // 以下均为标量：页面直接 {{ }} 输出或作为饼图数值（当月 / 全年累计）
    month_rate: {
      month_elec: d.ep_year_echart.current_year[M],
      month_water: d.qf_year_echart.current_year[M],
      month_gas: d.gqf_year_echart.current_year[M],
      month_oil: d.oil_year_echart.current_year[M]
    },
    data: {
      elec_tce: tce(d.ep_year_echart.current_year, 0.1229),
      water_tce: tce(d.qf_year_echart.current_year, 0.1),
      gas_tce: tce(d.gqf_year_echart.current_year, 1.33),
      oil_tce: tce(d.oil_year_echart.current_year, 1.4571),
      elec: Math.round(sum(d.ep_year_echart.current_year) * 10000), // kWh
      water: Math.round(sum(d.qf_year_echart.current_year) * 10000), // t
      gas: Math.round(sum(d.gqf_year_echart.current_year) * 10000), // m³
      derv_oil: Math.round(sum(split(ANNUAL.derv, 1)) * 1000 / 0.84), // L
      gas_oil: Math.round(sum(split(ANNUAL.gasoline, 1)) * 1000 / 0.84), // L
      oil: Math.round(sum(d.oil_year_echart.current_year) * 10) / 10 // t
    },
    target_enery: 14.0,
    year_compare_enery: 13.95,
    year_throughput: 51.24,
    all_energy: 701.9,
    month_compare_enery: 14.17,
    average_enery: 13.7,
    month_average_enery: 13.66,
    keynote_device: 126,
    safe_run_day: 1286,
    all_month_energy: 63.2,
    industry_standard: 14.5,
    all_alerm: 25
  }
}

/** 港区综合能耗布置图：Tsg_map/getmapdata（扁平信封：页面读取 response.data 与 response.data_list） */
export function mapData () {
  const companies = ['一公司', '二公司', '三公司', '专煤', '煤炭', '集装箱', '矿石', '液化']
  const data = companies.map((name, i) => ({
    id: String(i + 1),
    text: name,
    name: name,
    amount: Number((0.29 + i * 0.21).toFixed(2)),
    elec_amount: Math.round(1200000 + i * 318000),
    water_amount: Math.round(18200 + i * 4700),
    oil_amount: Math.round(420 + i * 96),
    gas_amount: Math.round(120 + i * 28)
  }))
  const data_list = {
    status_arr: companies.map((_, i) => ({ status: i % 3 === 0 ? 1 : 0 })),
    info: [
      { name: '正常', num: 126 },
      { name: '关注', num: 18 },
      { name: '预警', num: 5 },
      { name: '告警', num: 2 }
    ]
  }
  return { status: 200, code: 0, msg: 'ok', data: data, data_list: data_list }
}

const YARD_BLOCKS = { CQ01: 1, CQ02: 2, CQ04: 3, CQ27: 4, CQ25: 5 }
/** 大屏点击箱区后的信息框：Tsg_overall_trend/getInfoBox */
export function infoBox (params) {
  const code = String((params && params.code) || 'CQ01')
  const idx = YARD_BLOCKS[code] || 1
  return { desc: code + ' 箱区当日在港作业', workSum: 1320 + idx * 180, power: Math.round(38600 + idx * 4200), svg_workSum: Number((0.85 + idx * 0.06).toFixed(2)) }
}

const COMPANIES = ['津唐国际集装箱码头有限公司', '曹妃甸实业港务有限公司', '唐山港集团煤炭公司', '通用泊位分公司', '散货堆场运营部', '件杂货仓储部', '液体散货作业区', '滚装码头分公司']
/** 月用电量占比（合计 1） */
const MONTH_SHARE = [0.22, 0.18, 0.16, 0.13, 0.11, 0.09, 0.07, 0.04]

/**
 * 总体态势 · 考核详情（Tsg_overall_trend/index）
 *   qualified 达标实际值 / target 平均能耗月计划值（水球图）；table_content 为各公司当月排名
 *   行结构为页面模板注释中给出的真实形态：{ rank, text, amount, per_population }
 */
export function trendIndex () {
  const monthElecKwh = Math.round(ANNUAL.elec * 10000 * MONTH_W[M]) // 当月用电量 kWh
  const monthWanT = ANNUAL.throughput * MONTH_W[M] / 10000 // 当月吞吐量（万吨）
  const rows = COMPANIES.map((name, i) => {
    const amount = Math.round(monthElecKwh * MONTH_SHARE[i])
    // 单位能耗：公司间在 12.6–14.14 之间分布，7 家达标（低于计划值 14.0），水球图即达标占比 87.5%
    const per = Math.round((12.6 + i * 0.22) * 100) / 100
    return { rank: i + 1, text: name, amount: amount, per_population: per }
  })
  return {
    data_top_list: {
      qualified: Math.round(rows.filter((r) => r.per_population < 14.0).length / rows.length * 1000) / 1000,
      target: 14.0,
      month_throughput: Math.round(monthWanT * 100) / 100,
      table_title: { rank: '排名', area: '公司/部门', amount: '当月用电量(kwh)', per_population: '平均能耗(kwh/万吨)' },
      table_content: rows
    }
  }
}

/**
 * 管理态势（Tsg_company_trend/index）：在总体态势数据之上补本页直接读取的汇总字段
 *   energyData.{ep,qf,oil,gqf}_year_total_sum / *_chain_ratio；energy_data.rate.{elec,water,gas,oil}（占比）
 */
export function companyTrend () {
  const base = overallData()
  const done = MONTH_W.slice(0, M + 1).reduce((a, b) => a + b, 0) // 当年已完成月份占比（12 月为计划值 0）
  const dieselL = Math.round(ANNUAL.derv * 1000 / 0.84) // 柴油按密度 0.84 kg/L 折算体积
  const gasM3 = Math.round(ANNUAL.gas * 1000 / 0.7174) // 天然气按密度 0.7174 kg/m³ 折算体积
  return Object.assign({}, base, {
    ep_year_total_sum: Math.round(ANNUAL.elec * done * 10) / 10, // 万kWh
    ep_chain_ratio: base.ep_chain_ratio,
    qf_year_total_sum: Math.round(ANNUAL.water * 10000 * done), // t
    qf_chain_ratio: base.qf_chain_ratio,
    oil_year_total_sum: Math.round(dieselL * done), // L
    oil_chain_ratio: base.derv_chain_ratio,
    gqf_year_total_sum: Math.round(gasM3 * done), // m³
    gqf_chain_ratio: base.gqf_chain_ratio,
    energy_data: {
      rate: { elec: 81.4, water: 8.9, gas: 8.6, oil: 1.1 },
      data: { elec: 666.7, water: 71.2, gas: 66.5, oil: 17.5 } // tce
    }
  })
}

