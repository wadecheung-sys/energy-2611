<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">监测卸船机、门机、皮带机等重点设备的空载损耗时间及能耗量，量化空载损耗占比，识别空载浪费。</div>
      <span class="up-muted" style="font-size:13px">统计期：2026 年 11 月</span>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="空载损耗电量" :value="s.idleKwh || 0" unit="kWh" tone="blue" size="30px"></up-kpi>
      <up-kpi label="空损能耗占比" :value="s.idleRatio || 0" unit="%" tone="orange"></up-kpi>
      <up-kpi label="可节电量（估算）" :value="s.saveKwh || 0" unit="kWh" tone="green"></up-kpi>
      <up-kpi label="折标煤" :value="s.saveTce || 0" unit="tce" :sub="'空载占比最高：' + (s.top || '—')" tone="purple"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:50%">
        <up-panel title="各类设备空载损耗占比">
          <up-chart :option="ratioOpt" height="270px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:50%">
        <up-panel title="运行时间 vs 空载时间（h）">
          <up-chart :option="timeOpt" height="270px"></up-chart>
        </up-panel>
      </div>
    </div>

    <up-panel title="重点设备空载损耗分析">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="type" label="设备类型" min-width="110"></el-table-column>
        <el-table-column prop="count" label="数量（台）" width="100"></el-table-column>
        <el-table-column prop="runH" label="运行时间（h）" min-width="120"></el-table-column>
        <el-table-column prop="idleH" label="空载时间（h）" min-width="120"></el-table-column>
        <el-table-column prop="idleRatio" label="空载时间占比（%）" min-width="140"></el-table-column>
        <el-table-column prop="kwh" label="总电量（kWh）" min-width="120"></el-table-column>
        <el-table-column prop="idleKwh" label="空载电量（kWh）" min-width="130"></el-table-column>
        <el-table-column label="空载电量占比" min-width="170">
          <template slot-scope="s"><el-progress :percentage="Math.min(100, s.row.idleEnergyRatio)" :show-text="false" :color="s.row.idleEnergyRatio > 12 ? '#ffb14a' : '#2fb7ff'" :stroke-width="10"></el-progress></template>
        </el-table-column>
        <el-table-column prop="idleEnergyRatio" label="占比（%）" width="100"></el-table-column>
        <el-table-column prop="wasteTce" label="折标（tce）" width="100"></el-table-column>
        <el-table-column prop="saveKwh" label="可节电（kWh）" width="120"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'IdleAnalysis',
  mixins: [UpMix],
  data () { return { d: {} } },
  computed: {
    s () { return this.d.summary || {} },
    rows () { return this.d.rows || [] },
    ratioOpt () {
      return { color: [COLORS.orange], tooltip: TOOLTIP, grid: GRID, xAxis: Object.assign({ type: 'category', data: this.rows.map((r) => r.type) }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS), series: [Object.assign(barSeries('空载电量占比（%）', this.rows.map((r) => r.idleEnergyRatio), COLORS.orange), { barWidth: 24, label: { show: true, position: 'top', color: '#fff' } })] }
    },
    timeOpt () {
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: TOOLTIP, legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: GRID,
        xAxis: Object.assign({ type: 'category', data: this.rows.map((r) => r.type) }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS),
        series: [Object.assign(barSeries('运行时间', this.rows.map((r) => r.runH), COLORS.blue), { barWidth: 16 }), Object.assign(barSeries('空载时间', this.rows.map((r) => r.idleH), COLORS.orange), { barWidth: 16 })]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/idle', {}).then((res) => { if (res.status === 200) this.d = res.data }) }
  }
}
</script>
