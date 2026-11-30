<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">能耗异常诊断：能耗偏离基准值报警、单位吞吐量能耗预警，自动给出原因判断与处置建议。</div>
      <el-radio-group v-model="kind" size="small" @change="filter">
        <el-radio-button label="">全部</el-radio-button>
        <el-radio-button label="能耗偏离基准">能耗偏离基准</el-radio-button>
        <el-radio-button label="单位吞吐量能耗预警">单位吞吐量能耗预警</el-radio-button>
      </el-radio-group>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="诊断条目" :value="s.total || 0" unit="条" tone="blue"></up-kpi>
      <up-kpi label="高等级" :value="s.high || 0" unit="条" tone="red"></up-kpi>
      <up-kpi label="能耗偏离基准" :value="s.dev || 0" unit="条" tone="orange"></up-kpi>
      <up-kpi label="单位吞吐量能耗预警" :value="s.perTon || 0" unit="条" tone="cyan"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:50%">
        <up-panel title="各设备类型异常数量">
          <up-chart :option="typeOpt" height="250px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:50%">
        <up-panel title="能耗偏离幅度（%）">
          <up-chart :option="devOpt" height="250px"></up-chart>
        </up-panel>
      </div>
    </div>

    <up-panel title="异常诊断明细">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="device" label="设备" min-width="120"></el-table-column>
        <el-table-column prop="type" label="类型" width="90"></el-table-column>
        <el-table-column prop="company" label="所属单位" min-width="130"></el-table-column>
        <el-table-column prop="kind" label="诊断类型" min-width="130"></el-table-column>
        <el-table-column prop="base" label="基准值（kWh）" min-width="110"></el-table-column>
        <el-table-column prop="actual" label="实际值（kWh）" min-width="110"></el-table-column>
        <el-table-column label="偏差" min-width="100"><template slot-scope="s"><span :style="{ color: s.row.dev > 30 ? '#ff6b6b' : '#ffb14a' }">+{{ s.row.dev }}%</span></template></el-table-column>
        <el-table-column prop="perTon" label="单位吞吐量能耗" width="100"></el-table-column>
        <el-table-column prop="threshold" label="预警阈值" width="100"></el-table-column>
        <el-table-column label="等级" width="70"><template slot-scope="s"><up-tag :text="s.row.level"></up-tag></template></el-table-column>
        <el-table-column prop="cause" label="原因判断" min-width="170"></el-table-column>
        <el-table-column prop="advice" label="处置建议" min-width="200"></el-table-column>
        <el-table-column prop="time" label="时间" width="140"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'AnomalyDiagnosis',
  mixins: [UpMix],
  data () { return { d: {}, kind: '' } },
  computed: {
    s () { return this.d.summary || {} },
    rows () { const l = this.d.list || []; return (this.kind ? l.filter((r) => r.kind === this.kind) : l).slice().sort((a, b) => b.dev - a.dev) },
    typeOpt () { const r = this.d.byType || []; return { color: [COLORS.red], tooltip: TOOLTIP, grid: GRID, xAxis: Object.assign({ type: 'category', data: r.map((x) => x.name) }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS), series: [Object.assign(barSeries('异常数', r.map((x) => x.value), COLORS.red), { barWidth: 24, label: { show: true, position: 'top', color: '#fff' } })] } },
    devOpt () {
      const r = this.rows.slice(0, 10).reverse()
      return { color: [COLORS.orange], tooltip: TOOLTIP, grid: Object.assign({}, GRID, { left: 110 }), xAxis: Object.assign({ type: 'value' }, AXIS), yAxis: Object.assign({ type: 'category', data: r.map((x) => x.device) }, AXIS), series: [Object.assign(barSeries('偏离幅度（%）', r.map((x) => x.dev), COLORS.orange), { barWidth: 12 })] }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    filter () {},
    load () { this.$post('php', 'upgrade/diagnoses', {}).then((res) => { if (res.status === 200) this.d = res.data }) }
  }
}
</script>
