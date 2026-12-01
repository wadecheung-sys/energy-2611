<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">按不同维度拆分港口碳排放；重点设备与泊位维度仅统计设备用电产生的排放。</div>
      <up-filter v-model="query.ptype" :dim="query.dim" :dims="dims" dim-label="拆分维度" @change="onChange"></up-filter>
    </div>

    <div class="up-grid-3" style="margin-bottom:12px">
      <up-kpi :label="d.totalLabel || '本期碳排放合计'" :value="d.total" unit="tCO₂" :sub="rows.length" sub-unit=" 项" trend-text="拆分项数" tone="blue"></up-kpi>
      <up-kpi label="拆分维度" :value="dimLabel" sub="点击上方切换维度重新拆分" tone="cyan"></up-kpi>
      <up-kpi label="占比最高项" :value="top.name || '--'" :sub="top.value !== undefined ? top.value + ' tCO₂（' + top.ratio + '%）' : ''" tone="orange"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:40%">
        <up-panel title="碳排放拆分占比">
          <up-chart :option="pieOpt" height="320px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:60%">
        <up-panel :title="dimLabel + '碳排放对比'">
          <up-chart :option="barOpt" height="360px"></up-chart>
        </up-panel>
      </div>
    </div>

    <up-panel :title="dimLabel + '碳排放拆分明细'">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column :prop="query.dim === 'time' ? 'name' : 'name'" :label="dimLabel" min-width="140"></el-table-column>
        <el-table-column prop="value" label="本期排放（tCO₂）" min-width="150"></el-table-column>
        <el-table-column v-if="query.dim === 'time'" prop="prev" label="同期排放（tCO₂）" min-width="150"></el-table-column>
        <el-table-column v-else prop="ratio" label="占比（%）" min-width="110"></el-table-column>
        <el-table-column label="占比条" min-width="220">
          <template slot-scope="s"><el-progress :percentage="percentOf(s.row)" :show-text="false" :color="'#2fb7ff'" :stroke-width="10"></el-progress></template>
        </el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, pieOption, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'CarbonDecompose',
  mixins: [UpMix],
  data () {
    return {
      query: { ptype: 'month', dim: 'company' },
      dims: [{ label: '不同时间', value: 'time' }, { label: '分公司', value: 'company' }, { label: '重点设备', value: 'device' }, { label: '泊位', value: 'berth' }],
      d: { rows: [] }
    }
  },
  computed: {
    rows () { return this.d.rows || [] },
    dimLabel () { const x = this.dims.find((v) => v.value === this.query.dim); return x ? x.label : '' },
    top () { return this.rows.slice().sort((a, b) => b.value - a.value)[0] || {} },
    pieOpt () { return pieOption(this.rows.map((r) => ({ name: r.name, value: r.value })), { legendRight: true }) },
    barOpt () {
      const rows = this.query.dim === 'time' ? this.rows : this.rows.slice().sort((a, b) => b.value - a.value)
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: TOOLTIP, legend: this.query.dim === 'time' ? { textStyle: { color: '#dfe9f5' }, top: 0 } : undefined,
        grid: Object.assign({}, GRID, { left: this.query.dim === 'time' ? 44 : 110, top: 40 }),
        xAxis: this.query.dim === 'time' ? Object.assign({ type: 'category', data: rows.map((r) => r.name) }, AXIS) : Object.assign({ type: 'value' }, AXIS),
        yAxis: this.query.dim === 'time' ? Object.assign({ type: 'value' }, AXIS) : Object.assign({ type: 'category', data: rows.map((r) => r.name).reverse(), axisLabel: { color: '#dfe9f5' } }, AXIS),
        series: this.query.dim === 'time'
          ? [Object.assign(barSeries('本期排放', rows.map((r) => r.value), COLORS.blue), { barMaxWidth: 24 }), { type: 'line', name: '同期排放', data: rows.map((r) => r.prev), smooth: true, lineStyle: { color: COLORS.orange, width: 2 }, itemStyle: { color: COLORS.orange } }]
          : [Object.assign(barSeries('碳排放', rows.map((r) => r.value).reverse(), COLORS.blue), { barWidth: 14, label: { show: true, position: 'right', color: '#fff' } })]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    onChange (v) { this.query.ptype = v.ptype; this.query.dim = v.dim || 'company'; this.load() },
    percentOf (row) { return Math.min(100, Math.round(row.ratio || (row.value / Math.max(1, this.d.total) * 100))) },
    load () {
      this.$post('php', 'upgrade/carbon_decompose', this.query).then((res) => { if (res.status === 200) this.d = res.data })
    }
  }
}
</script>
