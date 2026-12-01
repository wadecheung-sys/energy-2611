<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">按变电所和各单位展示对应电表 / 水表数据（名称、表底数、所属单位、泊位、通讯状态由唐港股份数据中台对接获取），变电所展示进出线占比率。</div>
      <div class="up-actions">
        <el-radio-group v-model="type" size="small" @change="query">
          <el-radio-button label="">全部</el-radio-button>
          <el-radio-button label="电">电表</el-radio-button>
          <el-radio-button label="水">水表</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <div class="up-grid-5" style="margin-bottom:12px">
      <up-kpi label="水电表总数" :value="summary.total" unit="块" :sub="'电表 ' + (summary.elec || 0) + ' / 水表 ' + (summary.water || 0)" tone="blue"></up-kpi>
      <up-kpi label="在线" :value="summary.online" unit="块" tone="green"></up-kpi>
      <up-kpi label="离线 / 故障" :value="summary.offline + summary.fault" unit="块" :sub="summary.fault" sub-unit=" 块故障" tone="red"></up-kpi>
      <up-kpi label="通讯完好率" :value="summary.integ" unit="%" tone="cyan"></up-kpi>
      <up-kpi label="中台最近同步" :value="summary.syncTime" :sub="'周期 5 分钟 · 成功 ' + (sync.success || 0) + ' / 失败 ' + (sync.fail || 0)" tone="purple" size="20px"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:24%">
        <up-panel title="变电所 / 单位">
          <div style="padding:4px 0 8px 8px">
            <el-input v-model="sub" size="small" placeholder="按变电所筛选" clearable @change="query" style="margin-bottom:8px"></el-input>
            <el-select v-model="company" size="small" placeholder="全部单位" clearable @change="query" style="width:100%">
              <el-option v-for="c in companies" :key="c" :label="c" :value="c"></el-option>
            </el-select>
          </div>
          <el-tree :data="tree" :props="{ label: 'name', children: 'children' }" default-expand-all :expand-on-click-node="false" @node-click="onNode" style="background:transparent;color:#dfe9f5;margin-top:6px"></el-tree>
        </up-panel>
      </div>
      <div class="up-col" style="width:38%">
        <up-panel title="变电所进出线占比">
          <template slot="extra">
            <el-select v-model="curSub" size="mini" style="width:170px" @change="reloadSub">
              <el-option v-for="s in substations" :key="s.id" :label="s.name" :value="s.name"></el-option>
            </el-select>
          </template>
          <up-chart :option="subPieOpt" height="250px"></up-chart>
          <ul class="up-list" style="margin-top:4px">
            <li><span class="k">进线电量（本月 kWh）</span><span class="v">{{ cur && cur.inbound }}</span></li>
            <li><span class="k">出线回路数</span><span class="v">{{ cur && cur.loopCount }}</span></li>
            <li><span class="k">进出线损耗率</span><span class="v" :style="{ color: cur && cur.lossRate > 3 ? '#ff6b6b' : '#3de08c' }">{{ cur && cur.lossRate }} %</span></li>
          </ul>
        </up-panel>
      </div>
      <div class="up-col" style="width:38%">
        <up-panel title="数据中台对接状态">
          <template slot="extra"><up-tag text="正常"></up-tag></template>
          <ul class="up-list">
            <li><span class="k">数据来源</span><span class="v">{{ sync.source }}</span></li>
            <li><span class="k">对接方式</span><span class="v">HTTPS + Token（2 小时有效期自动刷新）</span></li>
            <li><span class="k">同步周期</span><span class="v">{{ sync.cycle }}</span></li>
            <li><span class="k">上次同步时间</span><span class="v">{{ sync.last }}</span></li>
            <li><span class="k">成功 / 失败</span><span class="v" style="color:#3de08c">{{ sync.success }}</span><span class="v" style="color:#ff6b6b;margin-left:12px">{{ sync.fail }}</span></li>
            <li><span class="k">同步字段</span><span class="v" style="font-weight:400">{{ (sync.fields || []).join('、') }}</span></li>
          </ul>
          <div style="margin-top:12px;font-size:13px;color:#b8c9dd;margin-bottom:6px">各单位表计在线情况</div>
          <up-chart :option="companyOpt" height="180px"></up-chart>
        </up-panel>
      </div>
    </div>

    <up-panel title="水电表台账">
      <template slot="extra">
        <el-pagination layout="total, prev, pager, next, sizes" :total="total" :page-size="size" :current-page.sync="page" :page-sizes="[10, 20, 50]" @current-change="reload" @size-change="sizeChange" small></el-pagination>
      </template>
      <el-table :data="list" class="up-el-table" size="small" style="width:100%">
        <el-table-column prop="code" label="表号" width="110"></el-table-column>
        <el-table-column prop="name" label="表名称" min-width="170"></el-table-column>
        <el-table-column prop="type" label="类型" width="70"></el-table-column>
        <el-table-column prop="kind" label="进 / 出线" width="90"></el-table-column>
        <el-table-column prop="reading" label="表底数" width="120"></el-table-column>
        <el-table-column prop="ratio" label="倍率" width="70"></el-table-column>
        <el-table-column prop="sub" label="变电所 / 节点" min-width="140"></el-table-column>
        <el-table-column prop="company" label="所属单位" min-width="130"></el-table-column>
        <el-table-column prop="berth" label="泊位" width="90"></el-table-column>
        <el-table-column label="通讯状态" width="100"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
        <el-table-column prop="sync" label="中台同步时间" width="160"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { barSeries, pieOption, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'MeterData',
  mixins: [UpMix],
  data () {
    return { type: '', sub: '', company: '', curSub: '', page: 1, size: 10, d: {}, companies: [] }
  },
  computed: {
    summary () { return this.d.summary || {} },
    list () { return this.d.list || [] },
    total () { return this.d.total || 0 },
    substations () { return this.d.substations || [] },
    sync () { return this.d.sync || {} },
    cur () { return this.substations.find((s) => s.name === this.curSub) || null },
    tree () {
      const subs = this.substations.map((s) => ({ name: s.name, sub: s.name }))
      return [{ name: '全部变电所', children: subs }, { name: '各单位（水表）', children: (this.d.byCompany || []).map((c) => ({ name: c.name + '（' + c.total + ' 块）', company: c.name })) }]
    },
    subPieOpt () {
      const loops = (this.cur && this.cur.loops) || []
      return {
        color: ['#2fb7ff', '#00d4c8', '#ffb14a', '#ff6b6b', '#8f7bff', '#3de08c', '#ffd84a', '#4f8cff', '#ff8fb1', '#6be0ff'],
        tooltip: Object.assign({}, TOOLTIP, { axisPointer: { type: 'none' } }),
        legend: { textStyle: { color: '#dfe9f5', fontSize: 11 }, type: 'scroll', orient: 'vertical', right: 0, top: 'middle', itemGap: 6 },
        series: [{ type: 'pie', radius: ['46%', '70%'], center: ['33%', '50%'], label: { show: false }, data: loops.map((l) => ({ name: l.name, value: l.ratio })), itemStyle: { borderColor: '#0a1a30', borderWidth: 2 } }]
      }
    },
    companyOpt () {
      const rows = (this.d.byCompany || []).slice().sort((a, b) => a.integ - b.integ)
      return {
        color: [COLORS.blue], tooltip: TOOLTIP, grid: Object.assign({}, GRID, { left: 110, top: 8 }),
        xAxis: Object.assign({ type: 'value', max: 100 }, AXIS),
        yAxis: Object.assign({ type: 'category', data: rows.map((r) => r.name) }, AXIS),
        series: [Object.assign(barSeries('在线率', rows.map((r) => r.integ), COLORS.blue), { barWidth: 10, label: { show: true, position: 'right', color: '#fff', formatter: '{c}%' } })]
      }
    }
  },
  watch: { '$route': 'reload' },
  mounted () { this.reload() },
  methods: {
    onNode (node) { this.company = node.company || ''; this.sub = node.sub || ''; this.page = 1; this.reload() },
    reloadSub () { this.sub = this.curSub; this.company = ''; this.page = 1; this.reload() },
    query () { this.page = 1; this.reload() },
    sizeChange (v) { this.size = v; this.page = 1; this.reload() },
    reload () {
      const q = { type: this.type, sub: this.sub, company: this.company, page: this.page, size: this.size }
      this.$post('php', 'upgrade/meters', q).then((res) => {
        if (res.status === 200) {
          this.d = res.data
          this.companies = (res.data.byCompany || []).map((c) => c.name)
          if (!this.curSub && this.substations.length) this.curSub = this.substations[0].name
        }
      })
    }
  }
}
</script>
