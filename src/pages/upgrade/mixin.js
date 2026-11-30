/**
 * 升级 / 新增页面公共混入：统一注册复用组件，提供图表配色与常用 option 片段。
 */
import * as echarts from 'echarts'
import Chart from './components/Chart.vue'
import Panel from './components/Panel.vue'
import SecTitle from './components/SecTitle.vue'
import Kpi from './components/Kpi.vue'
import Filter from './components/Filter.vue'
import Tag from './components/Tag.vue'

export const PALETTE = ['#2fb7ff', '#00d4c8', '#ffb14a', '#ff6b6b', '#8f7bff', '#3de08c', '#ffd84a', '#4f8cff']
export const MONTH_LABELS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
export const AXIS = {
  axisLine: { lineStyle: { color: 'rgba(143,169,199,0.5)' } },
  axisLabel: { color: '#b8c9dd', fontSize: 12 },
  axisTick: { show: false },
  splitLine: { lineStyle: { color: 'rgba(143,169,199,0.18)' } }
}
export const LEGEND = { textStyle: { color: '#dfe9f5', fontSize: 12 }, itemWidth: 14, itemHeight: 8, top: 0 }
export const TOOLTIP = {
  backgroundColor: 'rgba(6,16,32,0.92)',
  borderColor: 'rgba(47,123,255,0.6)',
  textStyle: { color: '#ffffff', fontSize: 12 },
  axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(47,123,255,0.12)' } }
}
export const GRID = { left: 44, right: 18, top: 36, bottom: 28 }
export const COLORS = { blue: '#2fb7ff', cyan: '#00d4c8', orange: '#ffb14a', red: '#ff6b6b', green: '#3de08c', purple: '#8f7bff', yellow: '#ffd84a' }

/** 双色渐变面积柱 */
export function barSeries (name, data, color, extra) {
  return Object.assign({
    name, type: 'bar', data, barWidth: 14,
    itemStyle: {
      borderRadius: [3, 3, 0, 0],
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: color }, { offset: 1, color: color + '33' }])
    }
  }, extra || {})
}
export function lineSeries (name, data, color, extra) {
  return Object.assign({
    name, type: 'line', data, smooth: true, symbolSize: 6, symbol: 'circle',
    lineStyle: { width: 2, color },
    itemStyle: { color, borderColor: '#061020', borderWidth: 1 }
  }, extra || {})
}
/** 环形图 */
export function pieOption (data, opts) {
  const o = opts || {}
  return {
    color: PALETTE,
    tooltip: Object.assign({}, TOOLTIP, { axisPointer: { type: 'none' }, formatter: o.tooltipFormatter }),
    legend: o.legendRight
      ? Object.assign({}, LEGEND, { orient: 'vertical', right: 0, top: 'middle', itemGap: 10 })
      : Object.assign({}, LEGEND, { bottom: 0, left: 'center' }),
    series: [{
      type: 'pie', radius: o.radius || ['48%', '72%'], center: o.legendRight ? ['36%', '50%'] : ['50%', '48%'],
      label: { color: '#dfe9f5', formatter: o.labelFormatter || '{b}\n{d}%' },
      labelLine: { lineStyle: { color: 'rgba(143,169,199,0.6)' } },
      itemStyle: { borderColor: '#0a1a30', borderWidth: 2 },
      data
    }]
  }
}

export const UpMix = {
  components: { UpChart: Chart, UpPanel: Panel, SecTitle, UpKpi: Kpi, UpFilter: Filter, UpTag: Tag }
}
export default UpMix
