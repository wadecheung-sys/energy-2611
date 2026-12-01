<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">水电表维护界面（参照维保流程：派单 → 处理 → 验收），统计水电表完好率、报警信息与修复完成时间。</div>
      <div class="up-actions">
        <el-radio-group v-model="status" size="small" @change="filter">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="待处理">待处理</el-radio-button>
          <el-radio-button label="处理中">处理中</el-radio-button>
          <el-radio-button label="已完成">已完成</el-radio-button>
        </el-radio-group>
        <el-button size="small" type="primary" style="margin-left:10px" @click="dialog = true">新增维护工单</el-button>
      </div>
    </div>

    <div class="up-grid-5" style="margin-bottom:12px">
      <up-kpi label="水电表完好率" :value="summary.intact" unit="%" tone="green" size="30px"></up-kpi>
      <up-kpi label="本月报警工单" :value="summary.month" unit="单" tone="blue"></up-kpi>
      <up-kpi label="已完成" :value="summary.done" unit="单" :sub="(summary.doing || 0) + ' 单未完成'" tone="cyan"></up-kpi>
      <up-kpi label="平均修复时长" :value="summary.avgHours" unit="小时" tone="orange"></up-kpi>
      <up-kpi label="待处理 / 处理中" :value="summary.doing" unit="单" sub="按维保流程跟踪" tone="red"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:60%">
        <up-panel title="各单位完好率与报警">
          <up-chart :option="companyOpt" height="300px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:40%">
        <up-panel title="报警类型分布">
          <up-chart :option="typeOpt" height="300px"></up-chart>
        </up-panel>
      </div>
    </div>

    <up-panel title="水电表维护工单">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="order" label="工单号" width="120"></el-table-column>
        <el-table-column prop="meter" label="水电表" min-width="170"></el-table-column>
        <el-table-column prop="code" label="表号" width="100"></el-table-column>
        <el-table-column prop="company" label="所属单位" min-width="130"></el-table-column>
        <el-table-column prop="alarm" label="报警信息" width="110"></el-table-column>
        <el-table-column label="等级" width="70"><template slot-scope="s"><up-tag :text="s.row.level"></up-tag></template></el-table-column>
        <el-table-column prop="time" label="报警时间" width="150"></el-table-column>
        <el-table-column label="修复完成时间" width="160"><template slot-scope="s">{{ s.row.fixTime || '—' }}</template></el-table-column>
        <el-table-column label="处理时长" width="100"><template slot-scope="s">{{ s.row.hours === null ? '—' : s.row.hours + ' h' }}</template></el-table-column>
        <el-table-column prop="owner" label="维护人" width="80"></el-table-column>
        <el-table-column prop="flow" label="流程" min-width="150"></el-table-column>
        <el-table-column label="状态" width="90"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
        <el-table-column label="操作" width="100">
          <template slot-scope="s"><el-button v-if="s.row.status !== '已完成'" type="text" size="small" @click="advance(s.row)">{{ s.row.status === '待处理' ? '开始处理' : '验收完成' }}</el-button><span v-else style="color:#8fa9c7">已验收</span></template>
        </el-table-column>
      </el-table>
    </up-panel>

    <el-dialog title="新增维护工单" :visible.sync="dialog" width="520px" custom-class="up-dialog">
      <el-form :model="form" label-width="90px">
        <el-form-item label="水电表"><el-select v-model="form.meter" filterable style="width:100%"><el-option v-for="m in meterOptions" :key="m" :label="m" :value="m"></el-option></el-select></el-form-item>
        <el-form-item label="报警信息"><el-select v-model="form.alarm" style="width:100%"><el-option v-for="t in types" :key="t" :label="t" :value="t"></el-option></el-select></el-form-item>
        <el-form-item label="维护人"><el-input v-model="form.owner"></el-input></el-form-item>
        <el-form-item label="说明"><el-input type="textarea" :rows="3" v-model="form.remark"></el-input></el-form-item>
      </el-form>
      <div slot="footer"><el-button size="small" @click="dialog=false">取消</el-button><el-button size="small" type="primary" @click="submit">派单</el-button></div>
    </el-dialog>
  </div>
</template>
<script>
import UpMix, { barSeries, lineSeries, pieOption, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'MeterMaintain',
  mixins: [UpMix],
  data () { return { d: {}, status: '', dialog: false, form: { meter: '', alarm: '通讯中断', owner: '', remark: '' } } },
  computed: {
    summary () { return this.d.summary || {} },
    rows () { const l = this.d.list || []; return this.status ? l.filter((o) => o.status === this.status) : l },
    types () { return (this.summary.byType || []).map((t) => t.name) },
    meterOptions () { return this.d.meterOptions || [] },
    companyOpt () {
      const rows = (this.d.byCompany || [])
      return {
        color: [COLORS.green, COLORS.orange], tooltip: TOOLTIP,
        legend: { textStyle: { color: '#dfe9f5' }, top: 0 },
        grid: Object.assign({}, GRID, { left: 120, top: 36 }),
        xAxis: [Object.assign({ type: 'value', max: 100 }, AXIS), Object.assign({ type: 'value', show: false }, AXIS)],
        yAxis: Object.assign({ type: 'category', data: rows.map((r) => r.name) }, AXIS),
        series: [
          Object.assign(barSeries('完好率（%）', rows.map((r) => r.rate), COLORS.green), { barWidth: 12, label: { show: true, position: 'right', color: '#fff', formatter: '{c}%' } }),
          Object.assign(barSeries('报警数', rows.map((r) => r.alarms), COLORS.orange), { barWidth: 12, xAxisIndex: 1 })
        ]
      }
    },
    typeOpt () { return pieOption((this.summary.byType || []).map((t) => ({ name: t.name, value: t.value }))) }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    load () { this.$post('php', 'upgrade/meter_orders', {}).then((res) => { if (res.status === 200) this.d = res.data }) },
    filter () {},
    submit () {
      if (!this.form.meter) { this.$message.warning('请选择水电表'); return }
      this.$post('php', 'upgrade/meter_order_add', this.form).then((res) => {
        if (res.data && res.data.status === 400) { this.$message.error(res.data.msg); return }
        if (res.status === 200) {
          this.d = res.data; this.dialog = false
          this.form = { meter: '', alarm: '通讯中断', owner: '', remark: '' }
          this.$message.success('工单已派发并保存')
        }
      })
    },
    advance (row) {
      this.$post('php', 'upgrade/meter_order_update', { id: row.id }).then((res) => {
        if (res.status === 200) { this.d = res.data; this.$message.success(row.status === '待处理' ? '已开始处理' : '工单已验收完成') }
      })
    }
  }
}
</script>
