<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">重点设备（门机、卸船机、装船机、皮带机、岸桥、场桥）能耗报表，按日 / 月 / 年展示，并对照国标值。</div>
      <up-filter v-model="ptype" @change="scale"></up-filter>
    </div>
    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="重点设备" :value="total.count" unit="台" tone="blue"></up-kpi>
      <up-kpi label="用电量" :value="total.kwh" unit="kWh" :sub="ptLabel" tone="cyan"></up-kpi>
      <up-kpi label="折标煤" :value="total.tce" unit="tce" tone="purple"></up-kpi>
      <up-kpi label="超国标设备类型" :value="total.over" unit="类" tone="orange"></up-kpi>
    </div>
    <div class="up-row stretch">
      <div class="up-col" style="width:50%">
        <up-panel title="各类设备用电量">
          <up-chart :option="kwhOpt" height="270px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:50%">
        <up-panel title="单位吞吐量能耗 vs 国标值">
          <up-chart :option="perTonOpt" height="270px"></up-chart>
        </up-panel>
      </div>
    </div>
    <up-panel :title="'重点设备能耗报表（' + ptLabel + '）'">
      <template slot="extra"><el-button type="text" size="small" @click="exportCsv">导出 CSV</el-button></template>
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%" show-summary :summary-method="summary">
        <el-table-column prop="type" label="设备类型" min-width="110"></el-table-column>
        <el-table-column prop="count" label="数量（台）" width="100"></el-table-column>
        <el-table-column prop="runH" label="运行时间（h）" min-width="120"></el-table-column>
        <el-table-column prop="kwh" label="用电量（kWh）" min-width="130"></el-table-column>
        <el-table-column prop="kwhPerHour" label="单机小时能耗（kWh/h）" min-width="160"></el-table-column>
        <el-table-column prop="throughput" label="作业量（TEU）" min-width="130"></el-table-column>
        <el-table-column prop="perTon" label="单位吞吐量能耗（kWh/TEU）" min-width="160"></el-table-column>
        <el-table-column prop="gb" label="国标值" width="100"></el-table-column>
        <el-table-column label="偏差" min-width="100"><template slot-scope="s"><span :style="{ color: s.row.gap > 0 ? '#ff6b6b' : '#3de08c' }">{{ s.row.gap > 0 ? '+' : '' }}{{ s.row.gap }}%</span></template></el-table-column>
        <el-table-column prop="tce" label="折标（tce）" width="100"></el-table-column>
        <el-table-column prop="yoy" label="同比（%）" width="100"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, lineSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

const PT = { day: '日', month: '月', year: '年' }
const K = { day: 1 / 30, month: 1, year: 12 }
export default {
  name: 'DeviceReport',
  mixins: [UpMix],
  data () { return { ptype: 'month', raw: [] } },
  computed: {
    k () { return K[this.ptype] },
    ptLabel () { return PT[this.ptype] },
    rows () { return this.raw.map((r) => Object.assign({}, r, { kwh: Math.round(r.kwh * this.k), runH: Math.round(r.runH * this.k), throughput: Math.round(r.throughput * this.k), tce: r2(r.tce * this.k) })) },
    total () {
      return { count: this.rows.reduce((a, r) => a + r.count, 0), kwh: this.rows.reduce((a, r) => a + r.kwh, 0), tce: r2(this.rows.reduce((a, r) => a + r.tce, 0)), over: this.rows.filter((r) => r.gap > 0).length }
    },
    kwhOpt () { return { color: [COLORS.blue], tooltip: TOOLTIP, grid: GRID, xAxis: Object.assign({ type: 'category', data: this.rows.map((r) => r.type) }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS), series: [Object.assign(barSeries('用电量', this.rows.map((r) => r.kwh), COLORS.blue), { barWidth: 26, label: { show: true, position: 'top', color: '#fff', fontSize: 11 } })] } },
    perTonOpt () {
      return { color: [COLORS.cyan, COLORS.orange], tooltip: TOOLTIP, legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: GRID, xAxis: Object.assign({ type: 'category', data: this.rows.map((r) => r.type) }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS), series: [Object.assign(barSeries('单位吞吐量能耗', this.rows.map((r) => r.perTon), COLORS.cyan), { barWidth: 18 }), lineSeries('国标值', this.rows.map((r) => r.gb), COLORS.orange, { symbol: 'rect', symbolSize: 10, lineStyle: { type: 'dashed', width: 2, color: COLORS.orange } })] }
    }
  },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/device_report', {}).then((res) => { if (res.status === 200) this.raw = res.data.list }) },
    scale () {},
    summary (cols) { return ['合计', this.total.count, '', this.total.kwh.toLocaleString(), '', '', '', '', '', r2(this.total.tce), ''] },
    exportCsv () {
      const head = ['设备类型', '数量', '运行时间(h)', '用电量(kWh)', '单位吞吐量能耗', '国标值', '偏差%', '折标(tce)']
      const lines = [head.join(',')].concat(this.rows.map((r) => [r.type, r.count, r.runH, r.kwh, r.perTon, r.gb, r.gap, r.tce].join(',')))
      const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv' })
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '重点设备能耗报表_' + this.ptLabel + '.csv'; a.click()
    }
  }
}
function r2 (v) { return Math.round(v * 100) / 100 }
</script>
