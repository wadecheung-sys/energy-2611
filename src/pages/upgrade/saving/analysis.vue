<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">不同维度（综合、公司级、设备、泊位区域、班组）的日 / 月 / 年总能耗、单位吞吐量能耗，与目标值、同期横向纵向比对。</div>
      <up-filter v-model="query.ptype" :dim="query.dim" :dims="dims" @change="onChange"></up-filter>
    </div>

    <div class="up-grid-5" style="margin-bottom:12px">
      <up-kpi label="总能耗（折标）" :value="s.tce" unit="tce" tone="blue" size="30px"></up-kpi>
      <up-kpi label="用电量" :value="s.elec" unit="万kWh" :sub="s.yoy" tone="cyan"></up-kpi>
      <up-kpi label="单位吞吐量能耗" :value="s.perTon" unit="kWh/TEU" :sub="s.mom" trend-text="环比" tone="orange"></up-kpi>
      <up-kpi label="目标值（万kWh）" :value="s.target" tone="purple"></up-kpi>
      <up-kpi label="目标完成率" :value="s.rate" unit="%" tone="green"></up-kpi>
    </div>

    <up-panel title="能耗趋势（本期 vs 同期）">
      <template slot="extra"><span>{{ dimLabel }} · {{ ptLabel }}</span></template>
      <up-chart :option="trendOpt" height="280px"></up-chart>
    </up-panel>

    <up-panel :title="dimLabel + '能耗对比'" class="up-mt12">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="name" :label="dimLabel" min-width="140"></el-table-column>
        <el-table-column prop="elec" label="用电量（万kWh）" min-width="130"></el-table-column>
        <el-table-column prop="tce" label="折标煤（tce）" min-width="120"></el-table-column>
        <el-table-column prop="throughput" label="吞吐量（TEU）" min-width="130"></el-table-column>
        <el-table-column prop="perTon" label="单位吞吐量能耗（kWh/TEU）" min-width="150"></el-table-column>
        <el-table-column prop="gb" label="国标值" min-width="100">
          <template slot-scope="s"><span :style="{ color: s.row.perTon > s.row.gb ? '#ff6b6b' : '#3de08c' }">{{ s.row.gb }}</span></template>
        </el-table-column>
        <el-table-column prop="target" label="目标值（万kWh）" min-width="130"></el-table-column>
        <el-table-column label="目标完成率" min-width="160">
          <template slot-scope="s"><el-progress :percentage="Math.min(100, s.row.rate)" :show-text="false" :color="s.row.rate > 100 ? '#ff6b6b' : '#2fb7ff'" :stroke-width="10"></el-progress><span style="margin-left:8px;color:#fff">{{ s.row.rate }}%</span></template>
        </el-table-column>
        <el-table-column prop="yoy" label="同比（%）" min-width="100"></el-table-column>
        <el-table-column prop="mom" label="环比（%）" min-width="100"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, lineSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

const PT = { day: '日', month: '月', year: '年' }
export default {
  name: 'EnergyAnalysis',
  mixins: [UpMix],
  data () {
    return {
      query: { ptype: 'month', dim: 'company' },
      dims: [{ label: '综合', value: 'all' }, { label: '公司级', value: 'company' }, { label: '设备', value: 'device' }, { label: '泊位区域', value: 'berth' }, { label: '班组', value: 'team' }],
      d: {}
    }
  },
  computed: {
    s () { return this.d.summary || {} },
    rows () { return this.d.rows || [] },
    dimLabel () { const x = this.dims.find((v) => v.value === this.query.dim); return x ? x.label : '' },
    ptLabel () { return PT[this.query.ptype] },
    trendOpt () {
      const sr = this.d.series || { x: [], cur: [], prev: [] }
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: Object.assign({}, TOOLTIP, { formatter: (ps) => ps.map((p) => p.axisValue + '<br/>' + p.seriesName + '：' + p.value + ' kWh').join('<br/>') }), legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: GRID,
        xAxis: Object.assign({ type: 'category', data: sr.x, boundaryGap: this.query.ptype !== 'day' }, AXIS),
        yAxis: Object.assign({ type: 'value' }, AXIS),
        series: [Object.assign(barSeries('本期用电', sr.cur, COLORS.blue), { barMaxWidth: 22 }), lineSeries('同期用电', sr.prev, COLORS.orange)]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    onChange (v) { this.query.ptype = v.ptype; this.query.dim = v.dim || 'company'; this.load() },
    load () { this.$post('php', 'upgrade/energy_analysis', this.query).then((res) => { if (res.status === 200) this.d = res.data }) }
  }
}
</script>
