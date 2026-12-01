<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">电、水、油、气表计数据的实时采集展示，页面运行时每 5 分钟自动刷新，含实时负荷、当日用量与通讯状态。采集时间 {{ s.time }}。</div>
      <div class="up-actions"><el-button size="small" disabled>自动刷新已开启</el-button><el-button size="small" icon="el-icon-refresh" :loading="loading" @click="load">立即刷新</el-button></div>
    </div>

    <el-tabs v-model="query.type" type="card" class="up-tabs" @tab-click="load" style="margin-bottom:12px">
      <el-tab-pane v-for="t in TYPES" :key="t.key" :label="t.name" :name="t.key"></el-tab-pane>
    </el-tabs>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi :label="(d.name || '') + '实时负荷'" :value="s.load" :unit="s.loadUnit" tone="blue" size="30px"></up-kpi>
      <up-kpi label="当日用量" :value="s.today" :unit="s.todayUnit" tone="cyan"></up-kpi>
      <up-kpi label="当日峰值" :value="s.peak" :unit="s.loadUnit" :sub="s.peakTime" tone="orange"></up-kpi>
      <up-kpi label="表计在线率" :value="s.rate" unit="%" :sub="(s.online || 0) + '/' + (s.total || 0) + ' 在线'" tone="green"></up-kpi>
    </div>

    <up-panel :title="(d.name || '') + '24 小时负荷曲线'">
      <template slot="extra"><span>{{ s.loadUnit }}</span></template>
      <up-chart :option="chartOpt" height="280px"></up-chart>
    </up-panel>

    <up-panel :title="(d.name || '') + '表计采集数据'" class="up-mt12">
      <template slot="extra"><span>采集周期 {{ s.cycle }}</span></template>
      <el-table :data="rows" class="up-el-table" size="small" style="width:100%">
        <el-table-column type="index" label="序号" width="70"></el-table-column>
        <el-table-column prop="code" label="表计编号" width="120"></el-table-column>
        <el-table-column prop="name" label="表计名称" min-width="170"></el-table-column>
        <el-table-column prop="company" label="所属单位" min-width="130"></el-table-column>
        <el-table-column prop="sub" label="安装位置" min-width="130"></el-table-column>
        <el-table-column label="实时读数" min-width="120">
          <template slot-scope="s"><span class="up-num" style="color:#fff;font-weight:600">{{ s.row.reading }}</span> {{ s.row.unit }}</template>
        </el-table-column>
        <el-table-column label="通讯状态" width="100"><template slot-scope="s"><up-tag :text="s.row.status"></up-tag></template></el-table-column>
        <el-table-column prop="time" label="更新时间" width="160"></el-table-column>
      </el-table>
    </up-panel>
  </div>
</template>
<script>
import UpMix, { AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

const TYPES = [{ key: 'elec', name: '电' }, { key: 'water', name: '水' }, { key: 'oil', name: '油' }, { key: 'gas', name: '气' }]
export default {
  name: 'EnergyCollect',
  mixins: [UpMix],
  data () { return { query: { type: 'elec' }, TYPES, d: { hours: [], list: [], summary: {} }, loading: false, timer: null } },
  computed: {
    s () { return this.d.summary || {} },
    rows () { return this.d.list || [] },
    chartOpt () {
      const h = this.d.hours || []
      return {
        color: [COLORS.blue], tooltip: Object.assign({}, TOOLTIP, { formatter: (ps) => ps[0].axisValue + ':00<br/>负荷：' + ps[0].value + ' ' + (this.s.loadUnit || '') }),
        grid: GRID, xAxis: Object.assign({ type: 'category', data: h.map((_, i) => i + ':00') }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS),
        series: [{
          name: '负荷', type: 'line', data: h, smooth: true, symbol: 'none', areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(47,183,255,0.45)' }, { offset: 1, color: 'rgba(47,183,255,0.02)' }] } },
          lineStyle: { width: 2, color: COLORS.blue }, itemStyle: { color: COLORS.blue }
        }]
      }
    }
  },
  watch: { '$route': 'load' },
  mounted () { this.load(); this.timer = setInterval(this.load, 300000) },
  beforeDestroy () { if (this.timer) clearInterval(this.timer) },
  methods: {
    load () {
      if (this.loading) return
      this.loading = true
      this.$post('php', 'upgrade/collect', this.query).then((res) => {
        this.loading = false
        if (res.status === 200) this.d = res.data
      }).catch(() => { this.loading = false })
    }
  }
}
</script>
