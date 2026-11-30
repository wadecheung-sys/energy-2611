/**
 * 能源平衡（Efficiency_balance/index）
 *   data_list.value   雷达图指标 { 指标名: 数值 }（echarts radar formatter 对缺失值直接调 toFixed，必须给全指标）
 *   data_list.info    进度条上方信息 { avg（0–10 分，页面按 avg*10 显示百分比）, name }
 *   data_list.detail  进度条下方 6 组 12 个月序列
 *   data_list.chart   左下角能耗图 { title（字符串）, xAxis, data }
 *   data_list.list    各区域评分排名 [{ avg, name }]
 */
const AREAS = ['京唐港区', '曹妃甸港区', '丰南港区']
const PLACES = ['总配电室', '1#变电所', '2#变电所', '3#变电所', '照明配电室', '岸电配电室', '冷库配电室', '空压站配电室']
const RADAR = ['功率因数', '负荷率', '电压合格率', '三相平衡度', '变压器效率', '线损率']

const round = (v, n) => Math.round(v * Math.pow(10, n)) / Math.pow(10, n)

function series (base, amp, n) {
  const out = []
  for (let i = 0; i < n; i++) out.push(round(base + amp * Math.sin((i + 1) * 0.9) + amp * 0.4 * Math.cos((i + 1) * 2.3), 2))
  return out
}

function balanceData () {
  const value = {}
  RADAR.forEach((k, i) => { value[k] = round(72 + i * 4 + 6 * Math.sin(i + 1), 1) })

  const detail = {
    fzl: series(62, 14, 12), // 负载率(%)
    dnzl: series(58, 9, 12), // 电能质量合格率(%)
    fpgyd: series(1240, 260, 12), // 峰平谷用电量(kWh)
    ydaq: series(96, 3, 12), // 用电安全评分
    loss: series(2.8, 0.6, 12), // 综合损耗率(%)
    zfny: series(310, 75, 12) // 峰谷分时电量(kWh)
  }

  const list = PLACES.map((p, i) => ({ name: AREAS[i % AREAS.length] + p, avg: round(9.6 - i * 0.7, 1) }))

  return {
    value: value,
    info: { name: '总配电室', avg: list[0].avg },
    detail: detail,
    chart: {
      title: '总配电室',
      xAxis: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
      data: series(1860, 320, 12)
    },
    list: list
  }
}

export { balanceData }
