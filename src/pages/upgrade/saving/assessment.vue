<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">以定额值为基准计算完成率；得分 = 100 −（实际值 ÷ 定额值 − 0.9）×250，限制在 40–100 分，并按 90 / 75 / 60 分划分 A / B / C / D 等级。</div>
      <el-radio-group v-model="kind" size="small" @change="filter">
        <el-radio-button label="">全部</el-radio-button>
        <el-radio-button label="重点设备">重点设备</el-radio-button>
        <el-radio-button label="班组">班组</el-radio-button>
        <el-radio-button label="部门">部门</el-radio-button>
      </el-radio-group>
    </div>

    <div class="up-grid-5" style="margin-bottom:12px">
      <up-kpi label="A 级（≥90）" :value="s.a || 0" unit="项" tone="green"></up-kpi>
      <up-kpi label="B 级（75–89）" :value="s.b || 0" unit="项" tone="cyan"></up-kpi>
      <up-kpi label="C 级（60–74）" :value="s.c || 0" unit="项" tone="orange"></up-kpi>
      <up-kpi label="D 级（<60）" :value="s.d || 0" unit="项" tone="red"></up-kpi>
      <up-kpi label="平均得分" :value="s.avg || 0" tone="purple" size="30px"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:38%">
        <up-panel title="等级分布">
          <up-chart :option="gradeOpt" height="250px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:62%">
        <up-panel title="考核得分排名">
          <up-chart :option="rankOpt" height="250px"></up-chart>
        </up-panel>
      </div>
    </div>

    <up-panel title="能效考核结果">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="kind" label="考核对象类型" width="110"></el-table-column>
        <el-table-column prop="name" label="对象" min-width="140"></el-table-column>
        <el-table-column prop="quota" label="定额值（万kWh）" min-width="130"></el-table-column>
        <el-table-column prop="actual" label="实际值（万kWh）" min-width="130"></el-table-column>
        <el-table-column label="完成率" min-width="170">
          <template slot-scope="s"><el-progress :percentage="Math.min(100, s.row.rate)" :show-text="false" :color="s.row.rate > 100 ? '#ff6b6b' : '#2fb7ff'" :stroke-width="10"></el-progress><span style="margin-left:8px;color:#fff">{{ s.row.rate }}%</span></template>
        </el-table-column>
        <el-table-column label="得分" min-width="160">
          <template slot-scope="s"><el-progress :percentage="s.row.score" :show-text="false" :color="s.row.score >= 75 ? '#3de08c' : (s.row.score >= 60 ? '#ffb14a' : '#ff6b6b')" :stroke-width="10"></el-progress><span style="margin-left:8px;color:#fff">{{ s.row.score }}</span></template>
        </el-table-column>
        <el-table-column label="等级" width="80"><template slot-scope="s"><up-tag :text="s.row.grade"></up-tag></template></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, pieOption, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'EfficiencyAssess',
  mixins: [UpMix],
  data () { return { d: {}, kind: '' } },
  computed: {
    s () { return this.d.summary || {} },
    rows () { const l = this.d.list || []; return (this.kind ? l.filter((r) => r.kind === this.kind) : l).slice().sort((a, b) => b.score - a.score) },
    gradeOpt () { return pieOption([{ name: 'A 级', value: this.s.a || 0 }, { name: 'B 级', value: this.s.b || 0 }, { name: 'C 级', value: this.s.c || 0 }, { name: 'D 级', value: this.s.d || 0 }], { legendRight: true }) },
    rankOpt () {
      const r = this.rows.slice(0, 10).reverse()
      return { color: [COLORS.blue], tooltip: TOOLTIP, grid: Object.assign({}, GRID, { left: 110 }), xAxis: Object.assign({ type: 'value', max: 100 }, AXIS), yAxis: Object.assign({ type: 'category', data: r.map((x) => x.name) }, AXIS), series: [Object.assign(barSeries('得分', r.map((x) => x.score), COLORS.blue), { barWidth: 12, label: { show: true, position: 'right', color: '#fff' } })] }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    filter () {},
    load () { this.$post('php', 'upgrade/assessments', {}).then((res) => { if (res.status === 200) this.d = res.data }) }
  }
}
</script>
