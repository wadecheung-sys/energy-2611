/**
 * 园区综合能耗（parkColligationEnergy.vue）三个接口
 *   park_energy_loss/index                 园区总体指标 + 全年能耗构成（饼图取 year_*_power 标量）
 *   park_energy_loss/get_top_table         本月建筑能耗排名：页面直接把 table 作为 HTML 片段插入
 *   park_energy_loss/get_compare_power     当年 / 上年逐月综合能耗与同比
 * 口径与总体态势一致：年综合能耗 701.9 tce（电 613.4 / 油 68.8 / 气 19.7），月度按季节系数拆分。
 */
const MONTH_W = [0.072, 0.061, 0.081, 0.083, 0.086, 0.088, 0.091, 0.092, 0.09, 0.089, 0.087, 0]
const PREV_K = [0.97, 1.04, 0.95, 1.02, 0.96, 1.05, 0.98, 1.03, 0.94, 1.01, 0.99, 1]
const ANNUAL_TCE = 701.9
const YEAR_ELEC = 613.4
const YEAR_OIL = 68.8
const YEAR_GAS = 19.7
const BUILD_AREA = 386520 // ㎡
const PERSONS = 2860

const round = (v, n) => Math.round(v * Math.pow(10, n)) / Math.pow(10, n)
const sum = (arr) => arr.reduce((a, b) => a + b, 0)

const BUILDINGS = ['综合办公楼', '调度指挥中心', '候工楼', '机修车间', '仓库 1#', '仓库 2#', '变电所', '充电站', '门禁闸口', '岸电桩机房', '冷库', '洗车台']
const BUILDING_SHARE = [0.18, 0.14, 0.12, 0.11, 0.09, 0.08, 0.07, 0.06, 0.05, 0.04, 0.035, 0.025]

function energySplit (annual) {
  return MONTH_W.map((w) => round(annual * w, 2))
}

function parkIndex () {
  const done = MONTH_W.slice(0, 11).reduce((a, b) => a + b, 0)
  const monthTce = round(ANNUAL_TCE * MONTH_W[10], 2)
  return {
    factory_name: '唐山港集团京唐港区',
    project_safe_run_day: 1286,
    total_power: ANNUAL_TCE,
    build_area: BUILD_AREA,
    person_number: PERSONS,
    year_elec_power: YEAR_ELEC,
    year_water_power: round(sum(energySplit(16.4)) , 2),
    year_gas_power: YEAR_GAS,
    year_oil_power: YEAR_OIL,
    month_area_power: round(monthTce / BUILD_AREA * 10000, 2), // tce / 万㎡
    month_person_power: round(monthTce / PERSONS * 1000, 2), // tce / 千人
    month_alerm: 25,
    month_solve_alerm: 24,
    month_timely_solve_alerm: 96,
    total_alerm: 286,
    total_solve_alerm: 281,
    total_timely_solve_percentage: 98.3,
    done_ratio: round(done, 4)
  }
}

function topTable (params) {
  const type = params && params.type
  const monthTce = round(ANNUAL_TCE * MONTH_W[10], 2)
  const rows = BUILDINGS.map((name, i) => {
    const tce = round(monthTce * BUILDING_SHARE[i], 2)
    return '<tr><td>' + (i + 1) + '</td><td>' + name + '</td><td>' + tce + '</td><td>' + round(tce / BUILD_AREA * 100000 / BUILDING_SHARE[i] / 10, 3) + '</td></tr>'
  }).join('')
  return {
    top_num: rows ? BUILDINGS.length : 0,
    type: type || 'all',
    table: '<table class="rank-table"><thead><tr><th>排名</th><th>建筑</th><th>本月能耗(tce)</th><th>单位面积能耗(tce/万㎡)</th></tr></thead><tbody>' + rows + '</tbody></table>'
  }
}

function comparePower (params) {
  const cur = energySplit(ANNUAL_TCE)
  const last = cur.map((v, i) => round(v / PREV_K[i], 2))
  const growth = cur.map((v, i) => round((v / last[i] - 1) * 100, 1))
  return { data: { unit: 'tce', last_year_power: last, current_year_power: cur, growth_rate: growth }, type: params && params.type }
}

export { parkIndex, topTable, comparePower }
