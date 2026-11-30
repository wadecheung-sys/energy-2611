<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">各单位吞吐量（作业量）年度报表：内外贸构成、航次与集卡作业量，吞吐量由各单位按固定格式每月录入。</div>
      <el-date-picker v-model="month" type="month" value-format="yyyy-MM" size="small" style="width:130px" @change="load"></el-date-picker>
    </div>
    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="年度吞吐量" :value="total.total" unit="TEU" tone="blue" size="30px"></up-kpi>
      <up-kpi :label="month + ' 吞吐量'" :value="total.month" unit="TEU" tone="cyan"></up-kpi>
      <up-kpi label="靠泊航次" :value="total.voyages" unit="艘次" tone="green"></up-kpi>
      <up-kpi label="集卡作业量" :value="total.trucks" unit="辆次" tone="purple"></up-kpi>
    </div>
    <up-panel title="各单位月度吞吐量">
      <up-chart :option="chartOpt" height="300px"></up-chart>
    </up-panel>
    <up-panel title="作业量报表" class="up-mt12">
      <template slot="extra"><el-button type="text" size="small" @click="$router.push('/dataEntry').catch(() => {})">去录入</el-button></template>
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="company" label="单位" min-width="130" fixed></el-table-column>
        <el-table-column prop="total" label="合计（TEU）" min-width="110" fixed></el-table-column>
        <el-table-column prop="foreign" label="外贸（TEU）" min-width="110"></el-table-column>
        <el-table-column prop="domestic" label="内贸（TEU）" min-width="110"></el-table-column>
        <el-table-column label="数据来源" width="100"><template slot-scope="s">{{ s.row.source }}</template></el-table-column>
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
  data () { return { rows: [], months: MONTH_LABELS, month: '2026-11' } },
  computed: {
    total () { return this.rows.reduce((a, r) => ({ total: a.total + (r.yearTotal || r.total), month: a.month + r.total, voyages: a.voyages + r.voyages, trucks: a.trucks + r.trucks }), { total: 0, month: 0, voyages: 0, trucks: 0 }) },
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
    load () { this.$post('php', 'upgrade/handling_report', { month: this.month }).then((res) => { if (res.status === 200) this.rows = res.data.list }) }
  }
}
</script>
