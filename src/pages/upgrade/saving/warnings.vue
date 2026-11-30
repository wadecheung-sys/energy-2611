<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">分公司、泊位、部门、班组、设备能耗超过预警值时自动报警。</div>
      <div class="up-actions">
        <el-radio-group v-model="status" size="small" @change="filter">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="超限">超限</el-radio-button>
          <el-radio-button label="接近预警">接近预警</el-radio-button>
          <el-radio-button label="正常">正常</el-radio-button>
        </el-radio-group>
        <el-select v-model="level" size="small" clearable placeholder="全部层级" @change="filter" style="width:130px;margin-left:10px">
          <el-option v-for="l in levels" :key="l" :label="l" :value="l"></el-option>
        </el-select>
        <el-button size="small" type="primary" style="margin-left:10px" @click="configDialog = true">预警值配置</el-button>
      </div>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="监测对象" :value="s.total || 0" unit="项" tone="blue"></up-kpi>
      <up-kpi label="超限报警" :value="s.over || 0" unit="项" tone="red" size="30px"></up-kpi>
      <up-kpi label="接近预警" :value="s.near || 0" unit="项" tone="orange"></up-kpi>
      <up-kpi label="正常" :value="s.normal || 0" unit="项" tone="green"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:50%">
        <up-panel title="各层级报警数量">
          <up-chart :option="levelOpt" height="260px"></up-chart>
        </up-panel>
      </div>
      <div class="up-col" style="width:50%">
        <up-panel title="超限对象（按超出比例）">
          <up-chart :option="overOpt" height="260px"></up-chart>
        </up-panel>
      </div>
    </div>

    <up-panel title="能耗预警明细">
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="level" label="层级" width="90"></el-table-column>
        <el-table-column prop="name" label="对象" min-width="150"></el-table-column>
        <el-table-column prop="energy" label="能源" width="80"></el-table-column>
        <el-table-column prop="limit" label="预警值（kWh）" min-width="120"></el-table-column>
        <el-table-column prop="value" label="当前值（kWh）" min-width="120"></el-table-column>
        <el-table-column label="占比" min-width="180">
          <template slot-scope="s"><el-progress :percentage="Math.min(100, Math.round(s.row.ratio * 100))" :show-text="false" :color="s.row.ratio > 1 ? '#ff6b6b' : (s.row.ratio > 0.9 ? '#ffb14a' : '#2fb7ff')" :stroke-width="10"></el-progress></template>
        </el-table-column>
        <el-table-column prop="ratio" label="当前 / 预警" width="110"></el-table-column>
        <el-table-column label="状态" width="100"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
        <el-table-column prop="time" label="报警时间" width="150"><template slot-scope="s">{{ s.row.time || '—' }}</template></el-table-column>
        <el-table-column label="操作" width="120"><template slot-scope="s"><el-button type="text" size="small" @click="ack(s.row)" v-if="s.row.status !== '正常'">确认</el-button></template></el-table-column>
      </el-table>
    </up-panel>

    <el-dialog title="预警值配置" :visible.sync="configDialog" width="560px" custom-class="up-dialog">
      <el-form :inline="true" :model="cfg" label-width="70px">
        <el-form-item label="层级"><el-select v-model="cfg.level" style="width:150px"><el-option v-for="l in levels" :key="l" :label="l" :value="l"></el-option></el-select></el-form-item>
        <el-form-item label="对象"><el-input v-model="cfg.name" style="width:180px"></el-input></el-form-item>
        <el-form-item label="预警值"><el-input-number v-model="cfg.limit" :controls="false" style="width:160px"></el-input-number> kWh</el-form-item>
      </el-form>
      <div class="up-desc">预警值按日用电量设定；超过 100% 触发「超限」报警，90%–100% 触发「接近预警」提示。</div>
      <div slot="footer"><el-button size="small" @click="configDialog=false">取消</el-button><el-button size="small" type="primary" @click="saveCfg">保存</el-button></div>
    </el-dialog>
  </div>
</template>
<script>
import UpMix, { barSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'EnergyWarnings',
  mixins: [UpMix],
  data () { return { d: {}, status: '', level: '', configDialog: false, cfg: { level: '设备', name: '', limit: 3000 } } },
  computed: {
    s () { return this.d.summary || {} },
    levels () { return ['分公司', '泊位', '部门', '班组', '设备'] },
    rows () {
      let l = this.d.list || []
      if (this.status) l = l.filter((w) => w.status === this.status)
      if (this.level) l = l.filter((w) => w.level === this.level)
      return l.slice().sort((a, b) => b.ratio - a.ratio)
    },
    levelOpt () {
      const r = this.d.byLevel || []
      return { color: [COLORS.orange], tooltip: TOOLTIP, grid: GRID, xAxis: Object.assign({ type: 'category', data: r.map((x) => x.name) }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS), series: [Object.assign(barSeries('报警数', r.map((x) => x.value), COLORS.orange), { barWidth: 26, label: { show: true, position: 'top', color: '#fff' } })] }
    },
    overOpt () {
      const r = (this.d.list || []).filter((w) => w.status === '超限').sort((a, b) => b.ratio - a.ratio).slice(0, 8)
      return {
        color: [COLORS.red], tooltip: TOOLTIP, grid: Object.assign({}, GRID, { left: 110 }),
        xAxis: Object.assign({ type: 'value', axisLabel: { color: '#b8c9dd', formatter: '{value}%' } }, AXIS),
        yAxis: Object.assign({ type: 'category', data: r.map((x) => x.name).reverse() }, AXIS),
        series: [Object.assign(barSeries('超出比例', r.map((x) => Math.round((x.ratio - 1) * 100)).reverse(), COLORS.red), { barWidth: 12 })]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load() },
  methods: {
    filter () {},
    ack (row) { row.status = '已确认'; this.$message.success(row.name + ' 已确认') },
    saveCfg () { this.configDialog = false; this.$message.success('预警值已保存') },
    load () { this.$post('php', 'upgrade/energy_warnings', {}).then((res) => { if (res.status === 200) this.d = res.data }) }
  }
}
</script>
