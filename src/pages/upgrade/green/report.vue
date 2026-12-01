<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">光伏、风电、岸电、充电桩、储能的电量（日 / 月 / 年）；光伏、风电折算减排，其余设施不重复计算。</div>
      <up-filter v-model="ptype" @change="load"></up-filter>
    </div>
    <el-tabs v-model="tab" type="card" @tab-click="handleTab" style="margin-bottom:12px">
      <el-tab-pane v-for="k in keys" :key="k.key" :label="k.name" :name="k.key"></el-tab-pane>
    </el-tabs>
    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi :label="cur.name + '装机 / 规模'" :value="cur.cap" :unit="cur.capUnit" :sub="cur.count" sub-unit=" 套/处" tone="blue"></up-kpi>
      <up-kpi :label="cur.name + '使用量'" :value="cur.gen" unit="kWh" :sub="cur.yoy" tone="green" size="30px"></up-kpi>
      <up-kpi label="折标煤" :value="cur.tce" unit="tce" tone="cyan"></up-kpi>
      <up-kpi label="减排 CO₂" :value="cur.carbon" unit="t" tone="purple"></up-kpi>
    </div>
    <div class="up-row stretch">
      <div class="up-col" style="width:60%">
        <up-panel :title="cur.name + '月度使用量（万 kWh）'">
          <up-chart :option="monthOpt" height="280px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:40%">
        <up-panel title="绿电结构">
          <up-chart :option="pieOpt" height="280px"></up-chart>
        </up-panel>
      </div>
    </div>
    <up-panel :title="'绿电报表（' + ptLabel + '）'">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="name" label="类型" min-width="100"></el-table-column>
        <el-table-column label="装机 / 规模" min-width="120"><template slot-scope="s">{{ s.row.cap }} {{ s.row.capUnit }}</template></el-table-column>
        <el-table-column prop="count" label="数量" width="80"></el-table-column>
        <el-table-column prop="gen" label="使用量（kWh）" min-width="130"></el-table-column>
        <el-table-column prop="discharge" label="上网 / 放电量（kWh）" min-width="160"></el-table-column>
        <el-table-column prop="hours" label="利用小时（h）" min-width="110"></el-table-column>
        <el-table-column prop="tce" label="折标（tce）" min-width="100"></el-table-column>
        <el-table-column prop="carbon" label="减排（tCO₂）" min-width="120"></el-table-column>
        <el-table-column prop="carbonBasis" label="减排折算口径" min-width="190"></el-table-column>
        <el-table-column prop="prev" label="同期（kWh）" min-width="120"></el-table-column>
        <el-table-column prop="yoy" label="同比（%）" width="90"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, pieOption, AXIS, TOOLTIP, GRID, COLORS, MONTH_LABELS } from '../mixin'

const PT = { day: '日', month: '月', year: '年' }
const GREEN_ROUTES = { pv: '/pvReport', wind: '/windReport', shore: '/shorePowerReport', charger: '/chargingReport', storage: '/storageReport' }
export default {
  name: 'GreenReport',
  mixins: [UpMix],
  data () { return { ptype: 'year', tab: 'pv', d: { rows: [], keys: [] } } },
  computed: {
    ptLabel () { return PT[this.ptype] },
    keys () { return this.d.keys || [] },
    rows () { return this.d.rows || [] },
    cur () { return this.rows.find((r) => r.key === this.tab) || { name: '绿电', cap: 0, capUnit: '', count: 0, gen: 0, tce: 0, carbon: 0, yoy: 0 } },
    monthOpt () {
      const data = (this.d.months || [])[this.keys.findIndex((k) => k.key === this.tab)] || []
      return { color: [COLORS.green], tooltip: TOOLTIP, grid: GRID, xAxis: Object.assign({ type: 'category', data: MONTH_LABELS }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS), series: [Object.assign(barSeries(this.cur.name, data, COLORS.green), { barWidth: 18, label: { show: true, position: 'top', color: '#fff', fontSize: 11 } })] }
    },
    pieOpt () { return pieOption(this.rows.map((r) => ({ name: r.name, value: r.gen })), { legendRight: true }) }
  },
  watch: { '$route': 'syncRoute' },
  mounted () { this.syncRoute() },
  methods: {
    syncRoute () {
      this.tab = (this.$route.meta && this.$route.meta.greenType) || 'pv'
      this.load()
    },
    handleTab () {
      const target = GREEN_ROUTES[this.tab]
      if (target && target !== this.$route.path) this.$router.push(target).catch(() => {})
      else this.load()
    },
    load () { this.$post('php', 'upgrade/green_report', { ptype: this.ptype }).then((res) => { if (res.status === 200) this.d = res.data }) }
  }
}
</script>
