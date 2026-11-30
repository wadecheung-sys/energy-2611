<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">各单位电、水、油、气的日 / 月 / 年用量报表，含同期、同比、占比与折标煤。</div>
      <div class="up-actions">
        <up-filter v-model="query.ptype" @change="load"></up-filter>
        <el-button size="small" @click="exportCsv">导出</el-button>
      </div>
    </div>

    <el-tabs v-model="query.type" type="card" class="up-tabs" @tab-click="load" style="margin-bottom:12px">
      <el-tab-pane v-for="t in TYPES" :key="t.key" :label="t.name" :name="t.key"></el-tab-pane>
    </el-tabs>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi :label="ptLabel + total.name + '用量'" :value="total.cur" :unit="total.unit" :sub="total.yoy" tone="blue" size="30px"></up-kpi>
      <up-kpi label="同期用量" :value="total.prev" :unit="total.unit" tone="cyan"></up-kpi>
      <up-kpi label="折标煤" :value="total.tce" unit="tce" tone="green"></up-kpi>
      <up-kpi label="统计单位" :value="rows.length" unit="个" tone="purple"></up-kpi>
    </div>

    <up-panel :title="total.name + '用量（' + ptLabel + '）'">
      <template slot="extra"><span>单位：{{ total.unit }}</span></template>
      <up-chart :option="chartOpt" height="280px"></up-chart>
    </up-panel>

    <up-panel :title="'单位' + total.name + '报表'" class="up-mt12">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%" show-summary :summary-method="summary">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="company" label="单位" min-width="150"></el-table-column>
        <el-table-column prop="cur" :label="'本期用量（' + total.unit + '）'" min-width="150"></el-table-column>
        <el-table-column prop="prev" :label="'同期用量（' + total.unit + '）'" min-width="150"></el-table-column>
        <el-table-column label="同比（%）" min-width="110">
          <template slot-scope="s"><span :style="{ color: s.row.yoy > 0 ? '#ff6b6b' : '#3de08c' }">{{ s.row.yoy > 0 ? '+' : '' }}{{ s.row.yoy }}</span></template>
        </el-table-column>
        <el-table-column label="占比" min-width="180">
          <template slot-scope="s"><el-progress :percentage="Math.min(100, s.row.ratio)" :show-text="false" color="#2fb7ff" :stroke-width="8"></el-progress><span style="margin-left:8px;color:#fff">{{ s.row.ratio }}%</span></template>
        </el-table-column>
        <el-table-column prop="tce" label="折标煤（tce）" min-width="120"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

const TYPES = [
  { key: 'elec', name: '电', unit: '万kWh', scale: 10000 },
  { key: 'water', name: '水', unit: 't', scale: 1 },
  { key: 'gas', name: '气', unit: 'm³', scale: 1 },
  { key: 'oil', name: '油', unit: 'L', scale: 1 }
]
const PT = { day: '日', month: '月', year: '年' }
export default {
  name: 'UnitReport',
  mixins: [UpMix],
  data () { return { query: { ptype: 'month', type: 'elec' }, TYPES, d: { rows: [], total: {} } } },
  computed: {
    meta () { return TYPES.find((t) => t.key === this.query.type) || TYPES[0] },
    rows () { const k = this.meta.scale; return (this.d.rows || []).map((r) => Object.assign({}, r, { cur: this.fmt(r.cur / k), prev: this.fmt(r.prev / k), tce: this.fmt(r.tce), ratio: this.fmt(r.ratio), yoy: this.fmt(r.yoy) })) },
    total () { const k = this.meta.scale; const t = this.d.total || {}; return { name: this.meta.name, unit: this.meta.unit, cur: this.fmt((t.cur || 0) / k), prev: this.fmt((t.prev || 0) / k), yoy: this.fmt(t.yoy || 0), tce: this.fmt(t.tce || 0) } },
    ptLabel () { return PT[this.query.ptype] },
    chartOpt () {
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: TOOLTIP, legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: GRID,
        xAxis: Object.assign({ type: 'category', data: this.rows.map((r) => r.company) }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS),
        series: [Object.assign(barSeries('本期', this.rows.map((r) => r.cur), COLORS.blue), { barMaxWidth: 24 }), Object.assign(barSeries('同期', this.rows.map((r) => r.prev), COLORS.orange), { barMaxWidth: 24 })]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    fmt (v) { return Math.round(v * 100) / 100 },
    load () { this.$post('php', 'upgrade/unit_report', this.query).then((res) => { if (res.status === 200) this.d = res.data }) },
    summary (o) {
      const t = this.total
      return ['合计', '', t.cur, t.prev, t.yoy, this.fmt(this.rows.reduce((a, r) => a + r.ratio, 0)) + '%', t.tce].slice(0, o.columns.length)
    },
    exportCsv () {
      const head = ['单位', '本期用量(' + this.total.unit + ')', '同期用量(' + this.total.unit + ')', '同比(%)', '占比(%)', '折标煤(tce)']
      const lines = [head].concat(this.rows.map((r) => [r.company, r.cur, r.prev, r.yoy, r.ratio, r.tce]))
      const blob = new Blob(['\ufeff' + lines.map((l) => l.join(',')).join('\n')], { type: 'text/csv' })
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '单位' + this.total.name + '报表_' + this.ptLabel + '.csv'; a.click(); URL.revokeObjectURL(a.href)
    }
  }
}
</script>
