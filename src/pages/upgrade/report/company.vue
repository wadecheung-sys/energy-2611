<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">分公司级日 / 月 / 年综合能耗报表：电、水、油、气用量、折标煤、吞吐量与能源费用。</div>
      <div class="up-actions">
        <up-filter v-model="ptype" @change="load"></up-filter>
        <el-button size="small" type="primary" @click="$refs.customReport.open()">定制报表</el-button>
        <el-button size="small" @click="exportCsv">导出</el-button>
      </div>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi :label="ptLabel + '综合能耗'" :value="total.tce" unit="tce" tone="blue" size="30px"></up-kpi>
      <up-kpi :label="ptLabel + '用电量'" :value="total.elec" unit="万kWh" tone="cyan"></up-kpi>
      <up-kpi :label="ptLabel + '能源费用'" :value="total.cost" unit="万元" tone="orange"></up-kpi>
      <up-kpi :label="ptLabel + '吞吐量'" :value="total.throughput" unit="TEU" tone="green"></up-kpi>
    </div>

    <up-panel :title="'分公司综合能耗（' + ptLabel + '）'">
      <template slot="extra"><span>折标煤（tce） / 吞吐量（TEU）</span></template>
      <up-chart :option="chartOpt" height="280px"></up-chart>
    </up-panel>

    <up-panel :title="'公司报表（' + ptLabel + '）'" class="up-mt12">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="company" label="分公司" min-width="140" fixed></el-table-column>
        <el-table-column prop="elec" label="电（万kWh）" min-width="110"></el-table-column>
        <el-table-column prop="water" label="水（t）" min-width="100"></el-table-column>
        <el-table-column prop="gas" label="气（m³）" min-width="100"></el-table-column>
        <el-table-column prop="oil" label="油（L）" min-width="100"></el-table-column>
        <el-table-column prop="tce" label="折标煤（tce）" min-width="110"></el-table-column>
        <el-table-column prop="throughput" label="吞吐量（TEU）" min-width="120"></el-table-column>
        <el-table-column prop="tcePerTon" label="单位吞吐量能耗（tce/万TEU）" min-width="190"></el-table-column>
        <el-table-column prop="cost" label="能源费用（万元）" min-width="130"></el-table-column>
        <el-table-column label="用电同比（%）" width="120"><template slot-scope="s"><span :style="{ color: s.row.yoy > 0 ? '#ff6b6b' : '#3de08c' }">{{ s.row.yoy > 0 ? '+' : '' }}{{ s.row.yoy }}</span></template></el-table-column>
      </el-table>
    </up-panel>
    <custom-report ref="customReport"></custom-report>
  </div>
</template>
<script>
import UpMix, { barSeries, lineSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'
import CustomReport from '../components/CustomReport.vue'

const PT = { day: '日', month: '月', year: '年' }
export default {
  name: 'CompanyReport',
  components: { CustomReport },
  mixins: [UpMix],
  data () { return { ptype: 'month', rows: [] } },
  computed: {
    ptLabel () { return PT[this.ptype] },
    total () {
      const t = (k) => Math.round(this.rows.reduce((a, r) => a + (Number(r[k]) || 0), 0) * 100) / 100
      return { tce: t('tce'), elec: t('elec'), cost: t('cost'), throughput: t('throughput') }
    },
    chartOpt () {
      return {
        color: [COLORS.blue, COLORS.green], tooltip: Object.assign({}, TOOLTIP, { formatter: (ps) => ps[0].name + '<br/>' + ps.map((p) => p.seriesName + '：' + p.value).join('　') }),
        legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: GRID,
        xAxis: Object.assign({ type: 'category', data: this.rows.map((r) => r.company) }, AXIS),
        yAxis: [Object.assign({ type: 'value', name: 'tce' }, AXIS), Object.assign({ type: 'value', name: 'TEU', splitLine: { show: false } }, AXIS)],
        series: [Object.assign(barSeries('折标煤', this.rows.map((r) => r.tce), COLORS.blue), { barMaxWidth: 26 }), Object.assign(lineSeries('吞吐量', this.rows.map((r) => r.throughput), COLORS.green), { yAxisIndex: 1 })]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/company_report', { ptype: this.ptype }).then((res) => { if (res.status === 200) this.rows = res.data.list }) },
    exportCsv () {
      const head = ['分公司', '电(万kWh)', '水(t)', '气(m³)', '油(L)', '折标煤(tce)', '吞吐量(TEU)', '单位吞吐量能耗(tce/万TEU)', '能源费用(万元)', '用电同比(%)']
      const lines = [head].concat(this.rows.map((r) => [r.company, r.elec, r.water, r.gas, r.oil, r.tce, r.throughput, r.tcePerTon, r.cost, r.yoy]))
      const blob = new Blob(['\ufeff' + lines.map((l) => l.join(',')).join('\n')], { type: 'text/csv' })
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '公司报表_' + this.ptLabel + '.csv'; a.click(); URL.revokeObjectURL(a.href)
    }
  }
}
</script>
