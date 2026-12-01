<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">自动核算港口碳排放总量（日 / 月 / 年），口径 = 各能源活动水平 × 碳排放因子（因子可在「碳排放因子管理」维护）。</div>
      <up-filter v-model="query.ptype" @change="load"></up-filter>
    </div>

    <div class="up-grid-5" style="margin-bottom:12px">
      <up-kpi label="碳排放总量" :value="d.total" unit="tCO₂" :sub="d.yoy" tone="blue" size="30px"></up-kpi>
      <up-kpi label="直接排放（范围一）" :value="d.scope && d.scope.s1" unit="tCO₂" sub="油品、天然气" tone="orange"></up-kpi>
      <up-kpi label="间接排放（范围二）" :value="d.scope && d.scope.s2" unit="tCO₂" sub="外购电力、水" tone="cyan"></up-kpi>
      <up-kpi label="绿电使用节碳" :value="d.greenCarbon" unit="tCO₂" :sub="d.greenRate" sub-unit="%" trend-text="绿电占比" tone="green"></up-kpi>
      <up-kpi label="碳强度" :value="d.intensity" unit="tCO₂/万TEU" :sub="'本期吞吐量 ' + (d.throughput || 0) + ' TEU'" tone="purple"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:34%">
        <up-panel title="碳排放构成" height="330px">
          <up-chart :option="pieOpt" height="270px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:66%">
        <up-panel title="碳排放趋势（本期 vs 同期）">
          <template slot="extra"><span>统计期：{{ d.label }}</span></template>
          <up-chart :option="trendOpt" height="296px"></up-chart>
        </up-panel>
      </div>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:50%">
        <up-panel title="分公司碳排放">
          <up-chart :option="companyOpt" height="270px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:50%">
        <up-panel title="核算明细">
          <el-table :data="tableRows" class="up-el-table" size="small" style="width:100%">
            <el-table-column prop="name" label="排放源" min-width="110"></el-table-column>
            <el-table-column prop="value" label="排放量（tCO₂）" min-width="130"></el-table-column>
            <el-table-column prop="ratio" label="占比（%）" min-width="100"></el-table-column>
            <el-table-column prop="factor" label="因子" min-width="150"></el-table-column>
          </el-table>
        </up-panel>
      </div>
    </div>
  </div>
</template>
<script>
import UpMix, { barSeries, lineSeries, pieOption, AXIS, LEGEND, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'CarbonAccount',
  mixins: [UpMix],
  data () {
    return {
      query: { ptype: 'month' },
      d: {},
      factors: []
    }
  },
  computed: {
    pieOpt () {
      return pieOption((this.d.parts || []).map((p) => ({ name: p.name, value: p.value })), { legendRight: true, labelFormatter: (p) => (p.percent < 4 ? '' : p.name + '\n' + p.percent + '%') })
    },
    trendOpt () {
      const s = this.d.series || { x: [], cur: [], prev: [] }
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: TOOLTIP, legend: LEGEND, grid: GRID,
        xAxis: Object.assign({ type: 'category', data: s.x, boundaryGap: this.query.ptype !== 'day' }, AXIS),
        yAxis: Object.assign({ type: 'value' }, AXIS),
        series: [
          Object.assign(barSeries('本期排放', s.cur, COLORS.blue), { barMaxWidth: 26 }),
          lineSeries('同期排放', s.prev, COLORS.orange)
        ]
      }
    },
    companyOpt () {
      const rows = this.d.byCompany || []
      return {
        color: [COLORS.cyan], tooltip: TOOLTIP, grid: Object.assign({}, GRID, { left: 120 }),
        xAxis: Object.assign({ type: 'value' }, AXIS),
        yAxis: Object.assign({ type: 'category', data: rows.map((r) => r.name).reverse(), axisLabel: { color: '#dfe9f5', fontSize: 12 } }, AXIS),
        series: [Object.assign(barSeries('碳排放', rows.map((r) => r.value).reverse(), COLORS.cyan), { barWidth: 14, label: { show: true, position: 'right', color: '#fff' } })]
      }
    },
    tableRows () {
      return (this.d.parts || []).map((p) => Object.assign({}, p, { factor: this.factorText(p.key) }))
    }
  },
  watch: { '$route': 'load' },
  mounted () {
    this.$post('php', 'upgrade/carbon_factors', {}).then((res) => { this.factors = (res.data && res.data.list) || [] ; this.load() })
  },
  methods: {
    factorText (key) {
      const map = { elec: '电网电力（全国平均）', oil: '柴油', gas: '天然气', water: '自来水' }
      const f = this.factors.find((x) => x.name === map[key])
      return f ? f.factor + ' tCO₂/' + f.unit : '—'
    },
    load () {
      this.$post('php', 'upgrade/carbon_summary', this.query).then((res) => {
        if (res.status === 200) this.d = res.data
      })
    }
  }
}
</script>
