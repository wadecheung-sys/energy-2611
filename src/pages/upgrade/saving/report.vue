<template>
  <div class="up-page">
    <div class="up-toolbar">
      <div class="up-desc">月、季度、年节能评估报告；页面运行时每小时自动检查本期报告并归档，已归档 {{ archive.length }} 个周期。</div>
      <div class="up-actions">
        <el-radio-group v-model="cycle" size="small" @change="load">
          <el-radio-button label="month">月报</el-radio-button>
          <el-radio-button label="quarter">季报</el-radio-button>
          <el-radio-button label="year">年报</el-radio-button>
        </el-radio-group>
        <el-button size="small" type="primary" style="margin-left:10px" @click="download">下载报告（Word）</el-button>
      </div>
    </div>

    <div class="up-grid-4" style="margin-bottom:12px">
      <up-kpi label="用电量" :value="s.elec" unit="万kWh" :sub="s.elecYoy" tone="blue"></up-kpi>
      <up-kpi label="综合能耗" :value="s.tce" unit="tce" tone="cyan"></up-kpi>
      <up-kpi label="单位吞吐量能耗变化" :value="s.perTonChange" unit="%" tone="green"></up-kpi>
      <up-kpi :label="saving.label" :value="saving.kwh" unit="kWh" :sub="saving.tce + ' tce'" tone="orange"></up-kpi>
    </div>

    <div class="up-row stretch">
      <div class="up-col" style="width:56%">
        <div class="up-report">
          <h1>{{ d.title }}</h1>
          <div class="meta">编制：能源管理部 · 自动生成于 {{ d.generated }} · 数据来源：能源综合管控平台</div>
          <h3>一、能耗概况</h3>
          <p>{{ d.period }}，公司完成吞吐量 <b>{{ s.throughput }}</b> TEU，用电量 <b>{{ s.elec }}</b> 万 kWh（同比 {{ s.elecYoy }}%），综合能耗 <b>{{ s.tce }}</b> tce，单位吞吐量综合能耗 <b>{{ s.perTon }}</b> kWh/TEU，较同期变化 {{ s.perTonChange }}%。</p>
          <table class="up-doc-table">
            <thead><tr><th>指标</th><th>数值</th><th>单位</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>用电量</td><td>{{ s.elec }}</td><td>万 kWh</td><td>同比 {{ s.elecYoy }}%</td></tr>
              <tr><td>吞吐量</td><td>{{ s.throughput }}</td><td>TEU</td><td>按各单位月度录入汇总</td></tr>
              <tr><td>单位吞吐量能耗</td><td>{{ s.perTon }}</td><td>kWh/TEU</td><td>同比 {{ s.perTonChange }}%</td></tr>
              <tr><td>空载损耗电量</td><td>{{ idle.idleKwh }}</td><td>kWh</td><td>占重点设备用电 {{ idle.ratio }}%</td></tr>
            </tbody>
          </table>
          <h3>二、节能成效</h3>
          <p>{{ saving.text }} <b>{{ saving.kwh }}</b> kWh，折合标煤 <b>{{ saving.tce }}</b> tce；{{ idle.top }}等设备的空载损耗需结合作业工况持续优化。</p>
          <h3>三、存在问题</h3>
          <ol>
            <li v-for="p in d.problems" :key="p.name"><b>{{ p.name }}</b>：{{ p.detail }}</li>
          </ol>
          <h3>四、改进建议</h3>
          <ol><li v-for="(a, i) in d.advices" :key="i">{{ a }}</li></ol>
          <div class="sign">唐山港集团能源综合管控平台 · {{ d.generated }}</div>
        </div>
      </div>
      <div class="up-col" style="width:44%">
        <up-panel title="期内用电趋势">
          <up-chart :option="trendOpt" height="240px"></up-chart>
        </up-panel>
        <up-panel title="各类设备空载损耗占比" class="up-mt12">
          <up-chart :option="idleOpt" height="230px"></up-chart>
        </up-panel>
      </div>
    </div>
  </div>
</template>
<script>
import UpMix, { barSeries, AXIS, TOOLTIP, GRID, COLORS } from '../mixin'

export default {
  name: 'SavingReport',
  mixins: [UpMix],
  data () { return { cycle: 'month', d: {}, idleRows: [], timer: null } },
  computed: {
    s () { return this.d.summary || {} },
    archive () { return this.d.archive || [] },
    idle () { return this.d.idle || {} },
    trend () { return this.d.trend || { labels: [], cur: [], prev: [] } },
    saving () {
      const kwh = Number(this.s.savedKwh) || 0; const tce = Number(this.s.savedTce) || 0
      return { label: kwh < 0 ? '评估增电量' : '评估节电量', kwh: Math.abs(kwh), tce: Math.abs(tce), text: kwh < 0 ? '本期单位吞吐量能耗同比上升，按同期强度折算增电量约' : '通过优化作业调度与待机策略，评估期内实现节电量约' }
    },
    months () { return this.trend.labels || [] },
    trendOpt () {
      const cur = this.trend.cur; const prev = this.trend.prev
      return { color: [COLORS.blue, COLORS.orange], tooltip: TOOLTIP, legend: { textStyle: { color: '#dfe9f5' }, top: 0 }, grid: Object.assign({}, GRID, { bottom: 24 }), xAxis: Object.assign({ type: 'category', data: this.months }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS), series: [Object.assign(barSeries('本期用电', cur, COLORS.blue), { barMaxWidth: 26 }), Object.assign(barSeries('同期用电', prev, COLORS.orange), { barMaxWidth: 26 })] }
    },
    idleOpt () { return { color: [COLORS.orange], tooltip: TOOLTIP, grid: GRID, xAxis: Object.assign({ type: 'category', data: this.idleRows.map((x) => x.type) }, AXIS), yAxis: Object.assign({ type: 'value' }, AXIS), series: [Object.assign(barSeries('空载占比（%）', this.idleRows.map((x) => x.idleEnergyRatio), COLORS.orange), { barWidth: 22 })] } }
  },
  watch: { '$route': 'load' },
  mounted () { this.load(); this.timer = setInterval(this.load, 3600000) },
  beforeDestroy () { if (this.timer) clearInterval(this.timer) },
  methods: {
    load () {
      this.$post('php', 'upgrade/saving_report', { cycle: this.cycle }).then((res) => {
        if (res.status !== 200) return
        this.d = res.data
      })
      this.$post('php', 'upgrade/idle', {}).then((res) => { if (res.status === 200) this.idleRows = res.data.rows })
    },
    download () {
      const s = this.s
      const html = '<html><head><meta charset="utf-8"></head><body style="font-family:Microsoft YaHei">' +
        '<h2 style="text-align:center">' + this.d.title + '</h2><p>编制：能源管理部 · 自动生成于 ' + this.d.generated + '</p>' +
        '<h3>一、能耗概况</h3><p>本期完成吞吐量 ' + s.throughput + ' TEU，用电量 ' + s.elec + ' 万 kWh（同比 ' + s.elecYoy + '%），综合能耗 ' + s.tce + ' tce，单位吞吐量综合能耗 ' + s.perTon + ' kWh/TEU（' + s.perTonChange + '%）。</p>' +
        '<h3>二、节能成效</h3><p>' + this.saving.text + ' ' + this.saving.kwh + ' kWh，折合标煤 ' + this.saving.tce + ' tce。</p>' +
        '<h3>三、存在问题</h3><ol>' + (this.d.problems || []).map((p) => '<li><b>' + p.name + '</b>：' + p.detail + '</li>').join('') + '</ol>' +
        '<h3>四、改进建议</h3><ol>' + (this.d.advices || []).map((a) => '<li>' + a + '</li>').join('') + '</ol></body></html>'
      const blob = new Blob(['\ufeff' + html], { type: 'application/msword' })
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = this.d.title + '.doc'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }
  }
}
</script>
