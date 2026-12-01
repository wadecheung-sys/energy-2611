<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">以配电室为单位展示日 / 月 / 年线损率报表：线损率 =（进线电量 − 出线电量）/ 进线电量，预警值 3%。</div>
      <up-filter v-model="ptype" @change="load"></up-filter>
    </div>
    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="综合线损率" :value="avg.rate" unit="%" tone="blue" size="30px"></up-kpi>
      <up-kpi label="进线电量" :value="avg.inbound" unit="kWh" tone="cyan"></up-kpi>
      <up-kpi label="损失电量" :value="avg.loss" unit="kWh" tone="orange"></up-kpi>
      <up-kpi label="超限配电室" :value="avg.over" unit="个" tone="red"></up-kpi>
    </div>
    <up-panel :title="'配电室线损率（' + ptLabel + '）'">
      <template slot="extra"><span>虚线为预警值 3%</span></template>
      <up-chart :option="chartOpt" height="300px"></up-chart>
    </up-panel>
    <up-panel title="线损率报表" class="up-mt12">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="room" label="配电室" min-width="140"></el-table-column>
        <el-table-column prop="inbound" label="进线电量（kWh）" min-width="140"></el-table-column>
        <el-table-column prop="outbound" label="出线电量（kWh）" min-width="140"></el-table-column>
        <el-table-column prop="loss" label="损失电量（kWh）" min-width="130"></el-table-column>
        <el-table-column prop="rate" label="线损率（%）" min-width="110"></el-table-column>
        <el-table-column prop="prevRate" label="上期线损率（%）" min-width="140"></el-table-column>
        <el-table-column label="变化" min-width="90"><template slot-scope="s"><span :style="{ color: s.row.rate > s.row.prevRate ? '#ff6b6b' : '#3de08c' }">{{ s.row.rate - s.row.prevRate > 0 ? '+' : '' }}{{ (s.row.rate - s.row.prevRate).toFixed(2) }}</span></template></el-table-column>
        <el-table-column label="状态" width="90"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, lineSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

const PT = { day: '日', month: '月', year: '年' }
export default {
  name: 'LossReport',
  mixins: [UpMix],
  data () { return { ptype: 'month', rows: [] } },
  computed: {
    ptLabel () { return PT[this.ptype] },
    avg () {
      const inbound = this.rows.reduce((a, r) => a + r.inbound, 0)
      const loss = this.rows.reduce((a, r) => a + r.loss, 0)
      return { rate: r2(loss / Math.max(1, inbound) * 100), inbound: Math.round(inbound), loss: Math.round(loss), over: this.rows.filter((r) => r.status === '超限').length }
    },
    chartOpt () {
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: TOOLTIP, legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: Object.assign({}, GRID, { left: 50 }),
        xAxis: Object.assign({ type: 'category', data: this.rows.map((r) => r.room), axisLabel: { color: '#b8c9dd', interval: 0, rotate: 20 } }, AXIS),
        yAxis: Object.assign({ type: 'value', axisLabel: { color: '#b8c9dd', formatter: '{value}%' } }, AXIS),
        series: [
          Object.assign(barSeries('本期线损率', this.rows.map((r) => r.rate), COLORS.blue), { barWidth: 18, label: { show: true, position: 'top', color: '#fff', fontSize: 11, formatter: '{c}%' } }),
          lineSeries('上期线损率', this.rows.map((r) => r.prevRate), COLORS.orange, { lineStyle: { width: 2, color: COLORS.orange } }),
          lineSeries('预警值', this.rows.map(() => 3), COLORS.red, { symbol: 'none', lineStyle: { type: 'dashed', width: 1.5, color: COLORS.red } })
        ]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/loss_report', { ptype: this.ptype }).then((res) => { if (res.status === 200) this.rows = res.data.list }) }
  }
}
function r2 (v) { return Math.round(v * 100) / 100 }
</script>
