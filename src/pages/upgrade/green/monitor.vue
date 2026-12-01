<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">光伏、风电、储能、岸电、充电桩的实时功率与电量；光伏、风电按电网因子折算减排，其余设施不重复折算。数据时间 {{ s.time }}。</div>
      <el-button size="small" icon="el-icon-refresh" @click="load">刷新</el-button>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="当前总功率" :value="s.output" unit="kW" tone="green" size="30px"></up-kpi>
      <up-kpi label="当日发电 / 使用量" :value="s.today" unit="kWh" tone="cyan"></up-kpi>
      <up-kpi label="当日减排 CO₂" :value="s.carbon" unit="t" tone="purple"></up-kpi>
      <up-kpi label="占当前负荷比" :value="s.ratio" unit="%" tone="blue"></up-kpi>
    </div>

    <div class="up-row stretch" style="margin-bottom:0">
      <div class="up-col" style="width:60%">
        <up-panel title="各类设施 24 小时功率曲线">
          <template slot="extra"><span>kW</span></template>
          <up-chart :option="chartOpt" height="300px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:40%">
        <up-panel title="当前功率构成">
          <up-chart :option="pieOpt" height="300px"></up-chart>
        </up-panel>
      </div>
    </div>

    <up-panel title="绿电运行状态" class="up-mt12">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="name" label="类型" min-width="100"></el-table-column>
        <el-table-column label="装机 / 规模" min-width="130"><template slot-scope="s">{{ s.row.cap }} {{ s.row.capUnit }}</template></el-table-column>
        <el-table-column label="当前功率（kW）" min-width="130"><template slot-scope="s"><span class="up-num" style="color:#3de08c;font-weight:600">{{ s.row.output }}</span></template></el-table-column>
        <el-table-column prop="today" label="当日电量（kWh）" min-width="120"></el-table-column>
        <el-table-column prop="total" label="年累计（kWh）" min-width="120"></el-table-column>
        <el-table-column prop="carbon" label="当日减排（tCO₂）" min-width="140"></el-table-column>
        <el-table-column prop="carbonBasis" label="减排折算口径" min-width="190"></el-table-column>
        <el-table-column label="状态" width="100"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { AXIS, TOOLTIP, GRID, PALETTE, pieOption } from '../mixin'

export default {
  name: 'GreenMonitor',
  mixins: [UpMix],
  data () { return { d: { rows: [], curve: [], hours: [], summary: {} } } },
  computed: {
    s () { return this.d.summary || {} },
    rows () { return this.d.rows || [] },
    chartOpt () {
      return {
        color: PALETTE, tooltip: TOOLTIP, legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: GRID,
        xAxis: Object.assign({ type: 'category', data: (this.d.hours || []).map((h) => h + ':00') }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS),
        series: (this.d.curve || []).map((c) => ({ name: c.name, type: 'line', data: c.data, smooth: true, showSymbol: false, lineStyle: { width: 2 } }))
      }
    },
    pieOpt () { return pieOption(this.rows.map((r) => ({ name: r.name, value: r.output })), { legendRight: true, labelFormatter: (p) => p.name + '\n' + p.percent + '%' }) }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/green_monitor', {}).then((res) => { if (res.status === 200) this.d = res.data }) }
  }
}
</script>
