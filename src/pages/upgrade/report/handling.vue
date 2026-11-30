<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">各单位吞吐量（作业量）年度报表：内外贸构成、航次与集卡作业量，吞吐量由各单位按固定格式每月录入。</div>
      <span class="up-muted" style="font-size:13px">统计期：2026 年</span>
    </div>
    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="年度吞吐量" :value="total.total" unit="TEU" tone="blue" size="30px"></up-kpi>
      <up-kpi label="外贸" :value="total.foreign" unit="TEU" tone="cyan"></up-kpi>
      <up-kpi label="内贸" :value="total.domestic" unit="TEU" tone="purple"></up-kpi>
      <up-kpi label="靠泊航次" :value="total.voyages" unit="艘次" tone="green"></up-kpi>
    </div>
    <up-panel title="各单位月度吞吐量">
      <up-chart :option="chartOpt" height="300px"></up-chart>
    </up-panel>
    <up-panel title="作业量报表" class="up-mt12">
      <template slot="extra"><el-button type="text" size="small" @click="$router.push('/handlingCapacityData').catch(() => {})">去录入</el-button></template>
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="company" label="单位" min-width="130" fixed></el-table-column>
        <el-table-column prop="total" label="合计（TEU）" min-width="110" fixed></el-table-column>
        <el-table-column prop="foreign" label="外贸（TEU）" min-width="110"></el-table-column>
        <el-table-column prop="domestic" label="内贸（TEU）" min-width="110"></el-table-column>
        <el-table-column :label="m" v-for="(m, i) in months" :key="m" min-width="90"><template slot-scope="s">{{ s.row.months[i] }}</template></el-table-column>
        <el-table-column prop="voyages" label="航次" width="80"></el-table-column>
        <el-table-column prop="trucks" label="集卡（辆次）" width="110"></el-table-column>
        <el-table-column prop="yoy" label="同比（%）" width="90"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, AXIS, TOOLTIP, GRID, COLORS, MONTH_LABELS } from '../mixin'

export default {
  name: 'HandlingReport',
  mixins: [UpMix],
  data () { return { rows: [], months: MONTH_LABELS } },
  computed: {
    total () { return this.rows.reduce((a, r) => ({ total: a.total + r.total, foreign: a.foreign + r.foreign, domestic: a.domestic + r.domestic, voyages: a.voyages + r.voyages }), { total: 0, foreign: 0, domestic: 0, voyages: 0 }) },
    chartOpt () {
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: TOOLTIP, legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: Object.assign({}, GRID, { left: 130 }),
        xAxis: Object.assign({ type: 'value' }, AXIS), yAxis: Object.assign({ type: 'category', data: this.rows.map((r) => r.company) }, AXIS),
        series: [Object.assign(barSeries('外贸', this.rows.map((r) => r.foreign), COLORS.blue), { barWidth: 14, stack: 't' }), Object.assign(barSeries('内贸', this.rows.map((r) => r.domestic), COLORS.orange), { barWidth: 14, stack: 't' })]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/handling_report', {}).then((res) => { if (res.status === 200) this.rows = res.data.list }) }
  }
}
</script>
