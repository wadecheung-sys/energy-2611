<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">重点设备单位吞吐量能耗排名与国标值对照：卸船机、门机、皮带机等 6 类 228 台港机设备。</div>
      <up-filter v-model="ptype" @change="load"></up-filter>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="设备类型" :value="rows.length" unit="类" tone="blue" size="30px"></up-kpi>
      <up-kpi label="达标 / 优于国标" :value="d.ok" unit="类" tone="green"></up-kpi>
      <up-kpi label="超国标" :value="d.over" unit="类" tone="red"></up-kpi>
      <up-kpi label="平均偏差" :value="d.avgGap" unit="%" tone="orange"></up-kpi>
    </div>

    <up-panel :title="'单位吞吐量能耗排名 vs 国标值（' + ptLabel + '）'">
      <template slot="extra"><span>单位：kWh/TEU</span></template>
      <up-chart :option="chartOpt" height="300px"></up-chart>
    </up-panel>

    <up-panel title="重点设备能耗排名" class="up-mt12">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="rank" label="排名" width="70"><template slot-scope="s"><b style="color:#fff">{{ s.row.rank }}</b></template></el-table-column>
        <el-table-column prop="type" label="设备类型" min-width="120"></el-table-column>
        <el-table-column prop="count" label="数量（台）" width="100"></el-table-column>
        <el-table-column prop="perTon" label="单位吞吐量能耗（kWh/TEU）" min-width="160"></el-table-column>
        <el-table-column prop="gb" label="国标值" min-width="100"></el-table-column>
        <el-table-column label="偏差" min-width="100"><template slot-scope="s"><span :style="{ color: s.row.gap > 0 ? '#ff6b6b' : '#3de08c' }">{{ s.row.gap > 0 ? '+' : '' }}{{ s.row.gap }}%</span></template></el-table-column>
        <el-table-column prop="tce" label="折标煤（tce）" min-width="120"></el-table-column>
        <el-table-column label="评价" width="110"><template slot-scope="s"><up-tag :text="s.row.level"></up-tag></template></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

const PT = { day: '日', month: '月', year: '年' }
export default {
  name: 'EnergyRank',
  mixins: [UpMix],
  data () { return { ptype: 'year', d: { list: [] } } },
  computed: {
    rows () { return this.d.list || [] },
    ptLabel () { return PT[this.ptype] },
    chartOpt () {
      const rows = this.rows.slice().reverse()
      return {
        color: [COLORS.blue, COLORS.orange], tooltip: Object.assign({}, TOOLTIP, { formatter: (ps) => ps[0].name + '<br/>' + ps.map((p) => p.seriesName + '：' + p.value).join('　') }),
        legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: Object.assign({}, GRID, { left: 80 }),
        xAxis: Object.assign({ type: 'value' }, AXIS), yAxis: Object.assign({ type: 'category', data: rows.map((r) => r.type) }, AXIS),
        series: [
          Object.assign({ type: 'bar', name: '单位吞吐量能耗', data: rows.map((r) => ({ value: r.perTon, itemStyle: { color: r.gap > 0 ? '#ff6b6b' : '#2fb7ff' } })), barWidth: 16, itemStyle: { borderRadius: [0, 3, 3, 0] }, label: { show: true, position: 'right', color: '#dfe9f5', fontSize: 11 } }),
          { type: 'scatter', name: '国标值', data: rows.map((r) => r.gb), symbolSize: 12, itemStyle: { color: '#ffb14a', borderColor: '#fff', borderWidth: 1 } }
        ]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/rank', { ptype: this.ptype }).then((res) => { if (res.status === 200) this.d = res.data }) }
  }
}
</script>
