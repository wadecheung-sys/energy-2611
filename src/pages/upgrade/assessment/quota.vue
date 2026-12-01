<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">目标值与实际用能的实时对比：分公司、部门、班组三个层级，日 / 月 / 年口径，达标率一目了然。</div>
      <div class="up-actions">
        <el-select v-model="query.type" size="small" style="width:100px;margin-right:10px" @change="load">
          <el-option label="电" value="elec"></el-option><el-option label="水" value="water"></el-option><el-option label="油" value="oil"></el-option>
        </el-select>
        <up-filter v-model="query.ptype" @change="load"></up-filter>
        <el-date-picker v-model="query.month" type="month" value-format="yyyy-MM" size="small" style="width:130px" @change="load"></el-date-picker>
      </div>
    </div>

    <el-tabs v-model="query.kind" type="card" class="up-tabs" @tab-click="load" style="margin-bottom:12px">
      <el-tab-pane label="分公司" name="company"></el-tab-pane>
      <el-tab-pane label="部门" name="dept"></el-tab-pane>
      <el-tab-pane label="班组" name="team"></el-tab-pane>
    </el-tabs>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="目标值" :value="s.target" :unit="unit" tone="blue" size="30px"></up-kpi>
      <up-kpi label="实际用能" :value="s.actual" :unit="unit" :sub="s.rate" tone="cyan" trend-text="完成率"></up-kpi>
      <up-kpi label="达标单位" :value="s.ok" unit="个" tone="green"></up-kpi>
      <up-kpi label="超标单位" :value="s.over" unit="个" tone="red"></up-kpi>
    </div>

    <up-panel title="目标值 vs 实际用能">
      <template slot="extra">{{ kindLabel }} · {{ ptLabel }}{{ query.ptype === 'month' ? '（' + query.month + '）' : '' }}</template>
      <up-chart :option="chartOpt" height="300px"></up-chart>
    </up-panel>

    <up-panel :title="kindLabel + '考核明细'" class="up-mt12">
      <template slot="extra"><el-button type="text" size="small" @click="goEntry">维护目标值</el-button></template>
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="name" :label="kindLabel" min-width="150"></el-table-column>
        <el-table-column prop="target" :label="'目标值（' + unit + '）'" min-width="130"></el-table-column>
        <el-table-column prop="actual" :label="'实际用能（' + unit + '）'" min-width="140"></el-table-column>
        <el-table-column label="完成率" min-width="200">
          <template slot-scope="s"><el-progress :percentage="Math.min(100, Number(s.row.rate))" :show-text="false" :color="s.row.status === '达标' ? '#2fb7ff' : '#ff6b6b'" :stroke-width="10"></el-progress><span style="margin-left:8px;color:#fff">{{ s.row.rate }}%</span></template>
        </el-table-column>
        <el-table-column label="状态" width="90"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
        <el-table-column prop="yoy" label="同比（%）" width="100"></el-table-column>
        <el-table-column label="数据来源" width="100"><template slot-scope="s">{{ s.row.source }}</template></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

const PT = { day: '日', month: '月', year: '年' }
const KIND = { company: '分公司', dept: '部门', team: '班组' }
export default {
  name: 'EnergyAssess',
  mixins: [UpMix],
  data () { return { query: { ptype: 'month', kind: 'company', month: '2026-11', type: 'elec' }, d: { rows: [], summary: {} } } },
  computed: {
    rows () { return this.d.rows || [] },
    s () { return this.d.summary || {} },
    kindLabel () { return KIND[this.query.kind] },
    ptLabel () { return PT[this.query.ptype] },
    unit () { return this.d.unit || ({ elec: '万kWh', water: 't', oil: 't' })[this.query.type] },
    chartOpt () {
      const rows = this.rows
      const grid = Object.assign({}, GRID, rows.length > 8 ? { left: 150, bottom: 60 } : {})
      const cat = rows.length > 8
        ? { type: 'category', data: rows.map((r) => r.name), axisLabel: Object.assign({}, AXIS.axisLabel, { interval: 0, rotate: 30 }) }
        : Object.assign({ type: 'category', data: rows.map((r) => r.name) }, AXIS)
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: TOOLTIP, legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid,
        xAxis: cat, yAxis: Object.assign({ type: 'value' }, AXIS),
        series: [
          Object.assign(barSeries('目标值', rows.map((r) => r.target), COLORS.blue), { barMaxWidth: 26 }),
          Object.assign(barSeries('实际用能', rows.map((r) => r.actual), COLORS.orange), { barMaxWidth: 26 })
        ]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/energy_assess', this.query).then((res) => { if (res.status === 200) this.d = res.data }) },
    goEntry () { this.$router.push('/dataEntry').catch(() => {}) }
  }
}
</script>
