<template>
  <div class="screen-viewport">
    <div class="energy-screen" :style="stageStyle">
      <header class="screen-header">
        <div class="brand-block">
          <span class="brand-mark"><i class="el-icon-data-analysis"></i></span>
          <div>
            <strong>智慧能源综合管控平台</strong>
            <small>首页驾驶舱 · HOME DASHBOARD</small>
          </div>
        </div>
        <div class="header-center">
          <div class="period-tabs">
            <button v-for="p in periods" :key="p.value" type="button" :class="{ active: ptype === p.value }" @click="changePeriod(p.value)">{{ p.label }}</button>
          </div>
          <span>{{ periodName }}口径 · 自动对接</span>
        </div>
        <div class="header-right">
          <div class="clock"><b>{{ clock.date }}</b><span>{{ clock.week }} {{ clock.time }}</span></div>
          <button type="button" @click="goHome"><i class="el-icon-s-home"></i> 业务首页</button>
          <button type="button" @click="toggleFullscreen"><i class="el-icon-full-screen"></i> 全屏</button>
        </div>
      </header>

      <main class="screen-body">
        <section class="screen-column left-column">
          <article class="screen-panel assessment-panel">
            <div class="panel-title"><span>能耗与碳排考核</span><small>目标值 / 完成值</small></div>
            <div class="assessment-grid">
              <div v-for="a in assessment" :key="a.name" class="assessment-card" :class="{ over: isOver(a) }">
                <div class="assessment-name">{{ a.name }}<small>{{ a.unit }}</small></div>
                <div class="assessment-values"><span>目标 <b>{{ fmt(a.target) }}</b></span><span>完成 <b>{{ fmt(a.actual) }}</b></span></div>
                <div class="assessment-bar"><i :style="{ width: barWidth(a) }"></i></div>
                <em>{{ isOver(a) ? '超出目标' : '优于目标' }} {{ delta(a) }}</em>
              </div>
            </div>
          </article>

          <article class="screen-panel energy-trend-panel">
            <div class="panel-title"><span>水电气油能源趋势</span><small>折合标准煤 · tce</small></div>
            <div class="segment-tabs">
              <button v-for="t in energyTypes" :key="t.key" type="button" :class="{ active: energyType === t.key }" @click="setEnergyType(t.key)">{{ t.name }}</button>
              <span>当期 / 以往</span>
            </div>
            <div class="energy-trend-body">
              <div class="energy-mix">
                <up-chart :option="energyMixOpt" height="112px"></up-chart>
                <ul>
                  <li v-for="(item, i) in energyMix" :key="item.key"><i :style="{ background: mixColors[i] }"></i><span>{{ item.name }}</span><b>{{ fmt(item.ratio, 1) }}%</b></li>
                </ul>
              </div>
              <up-chart :option="energyTrendOpt" height="190px"></up-chart>
            </div>
          </article>

          <article class="screen-panel">
            <div class="panel-title"><span>重点设备能耗</span><small>实际单耗 / 国标值 · kWh/TEU</small></div>
            <up-chart :option="deviceOpt" height="326px"></up-chart>
            <div class="device-foot">
              <span>接入设备 <b>{{ devices.total || 0 }}</b> 台</span>
              <span>在线 <b class="green">{{ devices.online || 0 }}</b> 台</span>
              <span>超标设备 <b class="orange">{{ warningDevices.length }}</b> 台</span>
              <span>维护中 <b>{{ devices.doing || 0 }}</b> 单</span>
            </div>
          </article>
        </section>

        <section class="screen-column center-column">
          <article class="screen-panel map-panel">
            <div class="panel-title"><span>港区态势地图</span><small><i class="status-dot"></i> 离线港区影像 · 设施分布</small></div>
            <div class="map-content">
              <div class="map-art"></div>
              <port-map class="port-map-layer"></port-map>
              <div class="map-kpis">
                <div><span>综合能耗</span><b>{{ fmt(s.elec) }}</b><small>万kWh</small></div>
                <div><span>碳排放</span><b>{{ fmt(s.carbon) }}</b><small>tCO₂</small></div>
                <div><span>绿电使用</span><b>{{ fmt(s.greenKwh) }}</b><small>万kWh</small></div>
                <div><span>绿电节碳</span><b>{{ fmt(s.greenCarbon) }}</b><small>tCO₂</small></div>
              </div>
              <div class="map-assets">
                <div v-for="item in mapAssets" :key="item.label"><span>{{ item.label }}</span><b>{{ fmt(item.value) }}<small>{{ item.unit }}</small></b></div>
              </div>
              <div class="map-caption"><span>京唐港区</span><i></i><span>曹妃甸港区</span><i></i><span>丰南港区</span></div>
            </div>
          </article>

          <article class="screen-panel">
            <div class="panel-title"><span>能源预测</span><small>实际能耗 / 预测能耗 · 万kWh</small></div>
            <up-chart :option="forecastOpt" height="188px"></up-chart>
          </article>

          <div class="center-bottom-grid">
            <article class="screen-panel">
              <div class="panel-title"><span>碳排放趋势</span><small>本期 / 同期 · tCO₂</small></div>
              <up-chart :option="carbonTrendOpt" height="270px"></up-chart>
            </article>

            <article class="screen-panel warning-panel">
              <div class="panel-title"><span>能耗预警</span><small>负面指标 · 超出指标即预警</small></div>
              <div class="warning-head">
                <span>共 <b>{{ warningDevices.length }}</b> 台设备超标</span>
                <select class="warning-select" v-model="warningId" :disabled="!warningDevices.length" aria-label="选择超标设备">
                  <option v-for="w in warningDevices" :key="w.id" :value="w.id">{{ w.device }}（超标 +{{ fmt(w.exceed, 1) }}%）</option>
                </select>
              </div>
              <div class="warning-detail" v-if="selectedWarning">
                <div><span>实际单耗</span><b class="orange">{{ fmt(selectedWarning.actual) }}</b><small>kWh/TEU</small></div>
                <div><span>指标值</span><b>{{ fmt(selectedWarning.target) }}</b><small>kWh/TEU</small></div>
                <div><span>超标幅度</span><b class="orange">+{{ fmt(selectedWarning.exceed, 1) }}%</b><small class="lv-tag">预警等级 {{ selectedWarning.level }}</small></div>
              </div>
              <div class="warning-advice" v-if="selectedWarning">{{ selectedWarning.cause }} · {{ selectedWarning.advice }}</div>
              <up-chart :option="warningOpt" height="118px"></up-chart>
            </article>
          </div>
        </section>

        <section class="screen-column right-column">
          <article class="screen-panel green-overview-panel">
            <div class="panel-title"><span>绿电概览</span><small>清洁能源与减碳折算</small></div>
            <div class="green-overview-body">
              <div class="green-ring" :style="greenRateStyle"><div><b>{{ fmt(greenOverview.cleanRate, 1) }}%</b><span>清洁能源使用率</span></div></div>
              <div class="green-metrics">
                <div><span>累计减少碳排放</span><b>{{ fmt(greenOverview.carbonReduction) }}<small>tCO₂</small></b></div>
                <div><span>等效植树</span><b>{{ fmt(greenOverview.trees) }}<small>{{ greenOverview.treesUnit || '颗' }}</small></b></div>
                <div><span>装机容量</span><b>{{ fmt(greenOverview.capacityKw) }}<small>kW</small></b></div>
                <div><span>实时功率</span><b>{{ fmt(greenOverview.realtimeKw) }}<small>kW</small></b></div>
              </div>
            </div>
          </article>

          <article class="screen-panel generation-panel">
            <div class="panel-title"><span>绿电总发电量</span><small>光伏 · 风电等清洁能源</small></div>
            <div class="green-total"><span>年度累计（kWh）</span><strong>{{ fmt(greenOverview.totalGeneration) }}</strong></div>
            <div class="facility-table">
              <div class="facility-tr facility-th"><span>设施</span><span>昨日</span><span>当月</span><span>当年</span><span>累计</span></div>
              <div v-for="row in greenOverview.facilities" :key="row.key" class="facility-tr">
                <span>{{ row.name }}</span><span>{{ fmt(row.yesterday) }}</span><span>{{ fmt(row.month) }}</span><span>{{ fmt(row.year) }}</span><span>{{ fmt(row.cumulative) }}</span>
              </div>
            </div>
          </article>

          <article class="screen-panel green-trend-panel">
            <div class="panel-title"><span>绿电趋势</span><small>发电量 / 同比 · 万kWh</small></div>
            <div class="green-tabs">
              <button v-for="t in greenTabs" :key="t.key" type="button" :class="{ active: greenTab === t.key }" @click="setGreenTab(t.key)">{{ t.name }}</button>
            </div>
            <up-chart :option="greenTrendOpt" height="360px"></up-chart>
          </article>
        </section>
      </main>

      <footer class="screen-footer">
        <span>数据更新时间 {{ d.updated || '—' }} · 自动对接 · 人工录入</span>
        <span>绿电减排仅折算光伏与风电 · 能耗预警按实际单耗超过指标值判定</span>
      </footer>
    </div>
  </div>
</template>

<script>
import UpChart from '@/pages/upgrade/components/Chart.vue'
import PortMap from '@/components/map.vue'
import { AXIS, TOOLTIP } from '@/pages/upgrade/mixin'

export default {
  name: 'EnergyScreen',
  components: { UpChart, PortMap },
  data () {
    return {
      ptype: 'year',
      periods: [{ label: '日', value: 'day' }, { label: '月', value: 'month' }, { label: '年', value: 'year' }],
      energyType: 'total',
      greenTab: 'pv',
      warningId: null,
      mixColors: ['#30c9e2', '#38dfb4', '#f6b955', '#a48bfa', '#4b9dff'],
      d: {
        summary: {}, devices: {}, energyMix: [], energyTrendByType: {}, assessment: [],
        forecast: { x: [], actual: [], predicted: [] }, carbonTrend: { x: [], cur: [], prev: [] },
        warningDevices: [], mapAssets: [], greenOverview: { treesUnit: '颗', facilities: [] },
        greenTrend: { months: [], generation: [], yoy: [], carbon: [] }, greenTrendByType: {},
        energyTrend: { x: [], cur: [], prev: [] }, green: { facilities: [], generation: [], carbon: [], months: [] }
      },
      scale: 1,
      clock: { date: '', week: '', time: '' },
      timer: null,
      clockTimer: null
    }
  },
  computed: {
    stageStyle () { return { transform: 'translate(-50%, -50%) scale(' + this.scale + ')' } },
    s () { return this.d.summary || {} },
    devices () { return this.d.devices || {} },
    facilities () { return (this.d.green && this.d.green.facilities) || [] },
    assessment () { return this.d.assessment || [] },
    energyMix () { return this.d.energyMix || [] },
    warningDevices () { return this.d.warningDevices || [] },
    mapAssets () { return this.d.mapAssets || [] },
    greenOverview () { return this.d.greenOverview || { treesUnit: '颗', facilities: [] } },
    forecast () { return this.d.forecast || { x: [], actual: [], predicted: [] } },
    carbonTrend () { return this.d.carbonTrend || { x: [], cur: [], prev: [] } },
    periodName () { return (this.periods.find((p) => p.value === this.ptype) || {}).label || '' },
    energyTypes () {
      const map = this.d.energyTrendByType || {}
      return Object.keys(map).map((key) => ({ key, name: map[key].name || key }))
    },
    greenTabs () {
      const map = this.d.greenTrendByType || {}
      return Object.keys(map).map((key) => ({ key, name: map[key].name || key }))
    },
    greenTrendData () {
      const map = this.d.greenTrendByType || {}
      return map[this.greenTab] || this.d.greenTrend || { months: [], generation: [], yoy: [], carbon: [] }
    },
    selectedWarning () {
      const list = this.warningDevices
      return list.find((w) => String(w.id) === String(this.warningId)) || list[0] || null
    },
    greenRateStyle () {
      const rate = Math.max(0, Math.min(100, Number(this.greenOverview.cleanRate) || 0))
      return { background: 'conic-gradient(#34e0a4 0 ' + rate + '%, rgba(39,117,145,.28) ' + rate + '% 100%)' }
    },
    energyMixOpt () {
      const items = this.energyMix
      return {
        color: this.mixColors,
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'item', formatter: '{b}: {c}%' }),
        legend: { show: false },
        series: [{
          name: '能源占比', type: 'pie', radius: ['54%', '76%'], center: ['32%', '52%'],
          avoidLabelOverlap: true, label: { show: false }, labelLine: { show: false },
          data: items.map((x) => ({ name: x.name, value: Number(x.ratio) || 0 }))
        }]
      }
    },
    energyTrendOpt () {
      const t = (this.d.energyTrendByType || {})[this.energyType] || { x: [], cur: [], prev: [] }
      return {
        color: ['#20c8dc', '#e7a33e'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 2, right: 4, textStyle: { color: '#a9c6dc', fontSize: 10 }, itemWidth: 12, itemHeight: 7, data: ['当期', '以往'] },
        grid: { left: 44, right: 12, top: 32, bottom: 26 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: t.x || [], axisLabel: { color: '#7899b1', fontSize: 10, interval: Math.max(0, Math.floor((t.x || []).length / 6) - 1) } }),
        yAxis: Object.assign({}, AXIS, { type: 'value', name: 'tce', nameTextStyle: { color: '#7899b1', fontSize: 10 } }),
        series: [
          { name: '当期', type: 'bar', data: t.cur || [], barWidth: 8, itemStyle: { color: '#18b9d2', borderRadius: [3, 3, 0, 0] } },
          { name: '以往', type: 'line', data: t.prev || [], smooth: true, showSymbol: false, lineStyle: { width: 2, color: '#e7a33e' }, areaStyle: { color: 'rgba(231,163,62,.16)' } }
        ]
      }
    },
    deviceOpt () {
      const rows = this.devices.list || []
      return {
        color: ['#20c8dc', '#e7a33e'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis', axisPointer: { type: 'shadow' } }),
        legend: { top: 4, right: 8, textStyle: { color: '#a9c6dc' }, itemWidth: 14, itemHeight: 8 },
        grid: { left: 72, right: 36, top: 40, bottom: 24 },
        xAxis: Object.assign({}, AXIS, { type: 'value', name: 'kWh/TEU', nameTextStyle: { color: '#7594ae', fontSize: 10 } }),
        yAxis: Object.assign({}, AXIS, { type: 'category', data: rows.map((r) => r.type), axisLabel: { color: '#d3e8f6', fontSize: 12 } }),
        series: [
          { name: '实际单耗', type: 'bar', data: rows.map((r) => r.perTon), barWidth: 11, label: { show: true, position: 'right', color: '#71e7f4', fontSize: 10 }, itemStyle: { color: '#16bdd0', borderRadius: [0, 3, 3, 0] } },
          { name: '国标值', type: 'bar', data: rows.map((r) => r.gb), barWidth: 5, itemStyle: { color: '#e9a23b', borderRadius: [0, 3, 3, 0] } }
        ]
      }
    },
    forecastOpt () {
      const f = this.forecast
      return {
        color: ['#20c8dc', '#4fe0a5'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 4, textStyle: { color: '#b8cede' }, itemWidth: 14, itemHeight: 8, data: ['实际能耗', '预测能耗'] },
        grid: { left: 52, right: 18, top: 38, bottom: 26 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: f.x || [], boundaryGap: false }),
        yAxis: Object.assign({}, AXIS, { type: 'value', name: '万kWh', nameTextStyle: { color: '#7899b1' } }),
        series: [
          {
            name: '实际能耗', type: 'line', data: f.actual || [], smooth: true, showSymbol: false,
            lineStyle: { width: 3, color: '#20c8dc' }, areaStyle: { color: 'rgba(32,200,220,.14)' },
            markArea: {
              silent: true,
              data: [[{ xAxis: f.splitLabel, itemStyle: { color: 'rgba(44,133,188,.10)' }, label: { show: true, formatter: '预测区间', color: '#75a9c2', fontSize: 10 } }, { xAxis: f.lastLabel }]]
            }
          },
          { name: '预测能耗', type: 'line', data: f.predicted || [], smooth: true, showSymbol: false, lineStyle: { width: 2, type: 'dashed', color: '#4fe0a5' } }
        ]
      }
    },
    carbonTrendOpt () {
      const t = this.carbonTrend
      return {
        color: ['#20c8dc', '#e7a33e'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 4, textStyle: { color: '#b8cede' }, itemWidth: 14, itemHeight: 8, data: ['本期', '同期'] },
        grid: { left: 48, right: 14, top: 38, bottom: 26 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: t.x || [] }),
        yAxis: Object.assign({}, AXIS, { type: 'value', name: 'tCO₂', nameTextStyle: { color: '#7899b1', fontSize: 10 } }),
        series: [
          { name: '本期', type: 'bar', data: t.cur || [], barWidth: 10, itemStyle: { color: '#18b9d2', borderRadius: [3, 3, 0, 0] } },
          { name: '同期', type: 'line', data: t.prev || [], smooth: true, showSymbol: false, lineStyle: { width: 2, color: '#e7a33e' }, areaStyle: { color: 'rgba(231,163,62,.15)' } }
        ]
      }
    },
    warningOpt () {
      const rows = this.warningDevices.slice(0, 8)
      const activeId = this.warningId
      return {
        color: ['#20c8dc', '#ffb25b'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis', axisPointer: { type: 'shadow' } }),
        legend: { top: 2, right: 4, textStyle: { color: '#a9c6dc', fontSize: 10 }, itemWidth: 12, itemHeight: 7, data: ['实际单耗', '指标值'] },
        grid: { left: 40, right: 12, top: 28, bottom: 30 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: rows.map((r) => r.device), axisLabel: { color: '#7899b1', fontSize: 9, rotate: 22 } }),
        yAxis: Object.assign({}, AXIS, { type: 'value', name: 'kWh/TEU', nameTextStyle: { color: '#7899b1', fontSize: 9 } }),
        series: [
          {
            name: '实际单耗', type: 'bar', barWidth: 12,
            data: rows.map((r) => ({ value: r.actual, itemStyle: { color: String(r.id) === String(activeId) ? '#ffb25b' : '#20c8dc' } })),
            itemStyle: { borderRadius: [3, 3, 0, 0] }
          },
          { name: '指标值', type: 'line', data: rows.map((r) => r.target), smooth: false, showSymbol: false, lineStyle: { width: 2, type: 'dashed', color: '#ffb25b' } }
        ]
      }
    },
    greenTrendOpt () {
      const g = this.greenTrendData
      return {
        color: ['#35d7aa', '#ffd05b'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 4, textStyle: { color: '#b8d8df' }, itemWidth: 14, itemHeight: 8, data: ['发电量', '同比'] },
        grid: { left: 48, right: 42, top: 42, bottom: 30 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: g.months || [] }),
        yAxis: [
          Object.assign({}, AXIS, { type: 'value', name: '万kWh', nameTextStyle: { color: '#77a5b6', fontSize: 10 } }),
          Object.assign({}, AXIS, { type: 'value', name: '%', splitLine: { show: false }, nameTextStyle: { color: '#77a5b6', fontSize: 10 } })
        ],
        series: [
          { name: '发电量', type: 'bar', data: g.generation || [], barWidth: 12, itemStyle: { color: '#20bda1', borderRadius: [3, 3, 0, 0] } },
          { name: '同比', type: 'line', yAxisIndex: 1, data: g.yoy || [], smooth: true, showSymbol: false, lineStyle: { width: 2, color: '#ffd05b' } }
        ]
      }
    }
  },
  watch: {
    'd.warningDevices': function () { this.syncWarning() }
  },
  mounted () {
    this.updateClock()
    this.fitScreen()
    this.load()
    window.addEventListener('resize', this.fitScreen)
    this.clockTimer = setInterval(this.updateClock, 1000)
    this.timer = setInterval(this.load, 60000)
  },
  beforeDestroy () {
    window.removeEventListener('resize', this.fitScreen)
    clearInterval(this.timer)
    clearInterval(this.clockTimer)
  },
  methods: {
    fmt (value, digits) {
      const n = Number(value)
      if (!Number.isFinite(n)) return '—'
      return n.toLocaleString('zh-CN', { maximumFractionDigits: digits === undefined ? 2 : digits })
    },
    isOver (a) { return Number(a.actual) > Number(a.target) },
    barWidth (a) {
      const t = Math.max(0.01, Number(a.target) || 0)
      const v = Math.max(0, Number(a.actual) || 0)
      return Math.min(100, Math.max(4, v / t * 100)) + '%'
    },
    delta (a) {
      const t = Math.max(0.01, Number(a.target) || 0)
      const v = Number(a.actual) || 0
      return (v > t ? '+' : '') + ((v - t) / t * 100).toFixed(1) + '%'
    },
    fitScreen () { this.scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080) },
    updateClock () {
      const d = new Date()
      const pad = (n) => String(n).padStart(2, '0')
      this.clock = {
        date: d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()),
        week: '星期' + '日一二三四五六'[d.getDay()],
        time: pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
      }
    },
    changePeriod (value) {
      if (this.ptype === value) return
      this.ptype = value
      this.load()
    },
    setEnergyType (key) { this.energyType = key },
    setGreenTab (key) { this.greenTab = key },
    syncWarning () {
      const list = this.warningDevices
      if (!list.some((w) => String(w.id) === String(this.warningId))) this.warningId = list.length ? list[0].id : null
    },
    load () {
      return this.$post('php', 'upgrade/energy_screen', { ptype: this.ptype }).then((res) => {
        if (res.status === 200) {
          this.d = res.data
          this.syncWarning()
        }
      })
    },
    goHome () { this.$router.push('/summarySituation').catch(function () {}) },
    toggleFullscreen () {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(function () {})
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {})
      }
    }
  }
}
</script>

<style scoped lang="scss">
.screen-viewport {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #020b18;
  font-family: "Microsoft YaHei", Arial, sans-serif;
}
.energy-screen {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 1920px;
  height: 1080px;
  transform-origin: center center;
  overflow: hidden;
  color: #d9efff;
  background: radial-gradient(ellipse at 50% 38%, rgba(10,74,113,.22), transparent 52%), linear-gradient(180deg, #041426 0%, #020b18 100%);
}
.energy-screen::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: .16;
  background-image: linear-gradient(rgba(45,133,174,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(45,133,174,.08) 1px, transparent 1px);
  background-size: 36px 36px;
}
.screen-header {
  position: relative;
  z-index: 3;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  box-sizing: border-box;
  background: rgba(5,27,48,.88);
  border-bottom: 1px solid rgba(35,158,200,.34);
}
.brand-block { display: flex; align-items: center; gap: 12px; min-width: 430px; }
.brand-mark {
  display: flex; align-items: center; justify-content: center;
  width: 38px; height: 38px; color: #75e4f5; font-size: 22px;
  background: #0d3850; border: 1px solid #34728f; border-radius: 8px;
}
.brand-block strong { display: block; color: #eefaff; font-size: 22px; font-weight: 600; letter-spacing: 2px; }
.brand-block small { display: block; margin-top: 2px; color: #5f8ea7; font-size: 10px; letter-spacing: 1.4px; }
.header-center { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.header-center > span { color: #668fa8; font-size: 10px; }
.period-tabs, .segment-tabs, .green-tabs { display: flex; gap: 4px; }
.period-tabs button, .segment-tabs button, .green-tabs button {
  border: 1px solid rgba(43,122,158,.5); background: rgba(8,48,77,.55); color: #8db7cd; cursor: pointer;
}
.period-tabs button { width: 48px; height: 26px; border-radius: 4px; }
.period-tabs button.active, .segment-tabs button.active, .green-tabs button.active { color: #fff; background: #147c9e; border-color: #42cee9; }
.header-right { display: flex; align-items: center; justify-content: flex-end; gap: 9px; min-width: 430px; }
.clock { margin-right: 8px; text-align: right; line-height: 1.25; }
.clock b { display: block; color: #d9eef8; font-size: 13px; font-weight: 500; }
.clock span { color: #759eb6; font-size: 10px; }
.header-right button { height: 30px; padding: 0 12px; color: #bfeaff; background: rgba(12,61,90,.55); border: 1px solid rgba(50,172,213,.42); border-radius: 4px; cursor: pointer; }
.header-right button:hover { color: #fff; border-color: #41d6f4; background: rgba(20,103,139,.65); }
.screen-body {
  position: relative; z-index: 2;
  height: calc(100% - 96px);
  padding: 12px 16px;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 450px minmax(0, 1fr) 450px;
  gap: 12px;
}
.screen-column { min-width: 0; min-height: 0; display: grid; gap: 12px; }
.left-column { grid-template-rows: 238px 288px minmax(0, 1fr); }
.center-column { grid-template-rows: 376px 228px minmax(0, 1fr); }
.right-column { grid-template-rows: 226px 240px minmax(0, 1fr); }
.screen-panel {
  position: relative; min-height: 0; overflow: hidden; box-sizing: border-box;
  background: linear-gradient(145deg, rgba(8,38,62,.93), rgba(4,20,38,.92));
  border: 1px solid rgba(35,132,176,.42); border-radius: 8px;
  box-shadow: inset 0 0 24px rgba(12,96,141,.08), 0 0 12px rgba(0,0,0,.16);
}
.screen-panel::before, .screen-panel::after {
  content: ""; position: absolute; z-index: 4; width: 15px; height: 15px; pointer-events: none;
}
.screen-panel::before { left: -1px; top: -1px; border-left: 2px solid #35cbe9; border-top: 2px solid #35cbe9; border-top-left-radius: 8px; }
.screen-panel::after { right: -1px; bottom: -1px; border-right: 2px solid #35cbe9; border-bottom: 2px solid #35cbe9; border-bottom-right-radius: 8px; }
.panel-title {
  height: 38px; padding: 0 13px; display: flex; align-items: center; justify-content: space-between; box-sizing: border-box;
  background: linear-gradient(90deg, rgba(17,91,130,.44), rgba(7,36,62,.08));
  border-bottom: 1px solid rgba(38,130,169,.24);
}
.panel-title > span { color: #72ddf5; font-size: 15px; font-weight: 600; letter-spacing: 1px; }
.panel-title > span::before { content: ""; display: inline-block; width: 3px; height: 14px; margin-right: 8px; vertical-align: -2px; background: #2bd2e9; box-shadow: 0 0 8px #2bd2e9; }
.panel-title > small { color: #729bb4; font-size: 11px; }
.status-dot { display: inline-block; width: 7px; height: 7px; margin-right: 5px; border-radius: 50%; background: #36d99b; box-shadow: 0 0 7px #36d99b; }

.assessment-grid { height: calc(100% - 38px); padding: 10px 12px; box-sizing: border-box; display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
.assessment-card { padding: 7px 10px; box-sizing: border-box; background: rgba(12,66,93,.22); border: 1px solid rgba(39,127,163,.22); border-radius: 5px; }
.assessment-name { color: #d7eef8; font-size: 12px; }
.assessment-name small { margin-left: 4px; color: #688fa6; font-size: 9px; }
.assessment-values { display: flex; justify-content: space-between; margin-top: 5px; color: #789db2; font-size: 10px; }
.assessment-values b { color: #e7f8ff; font-size: 14px; margin-left: 2px; }
.assessment-bar { height: 4px; margin-top: 5px; background: rgba(70,126,151,.24); border-radius: 3px; overflow: hidden; }
.assessment-bar i { display: block; height: 100%; background: linear-gradient(90deg, #19b8d0, #42e0a6); border-radius: 3px; }
.assessment-card em { display: block; margin-top: 4px; color: #42dfa0; font-size: 9px; font-style: normal; }
.assessment-card.over { border-color: rgba(240,164,74,.42); }
.assessment-card.over .assessment-bar i { background: linear-gradient(90deg, #e7933e, #ffb25b); }
.assessment-card.over em { color: #ffb45d; }

.energy-trend-panel .segment-tabs { height: 28px; padding: 4px 12px 0; box-sizing: border-box; align-items: center; }
.segment-tabs button { height: 21px; padding: 0 9px; font-size: 10px; border-radius: 3px; }
.segment-tabs > span { margin-left: auto; color: #668fa8; font-size: 9px; }
.energy-trend-body { height: calc(100% - 66px); display: grid; grid-template-columns: 145px minmax(0, 1fr); gap: 6px; padding: 2px 8px 6px; box-sizing: border-box; }
.energy-mix { min-width: 0; }
.energy-mix ul { margin: -4px 0 0; padding: 0 4px; list-style: none; }
.energy-mix li { display: flex; align-items: center; gap: 5px; height: 17px; color: #8fb0c2; font-size: 9px; }
.energy-mix li i { width: 7px; height: 7px; border-radius: 2px; }
.energy-mix li span { flex: 1; }
.energy-mix li b { color: #d8eef8; font-weight: 500; }
.device-foot { position: absolute; left: 0; right: 0; bottom: 0; height: 32px; display: flex; align-items: center; justify-content: space-around; background: rgba(11,57,81,.46); color: #89aabd; font-size: 11px; }
.device-foot b { color: #d7f5ff; font-size: 14px; }
.device-foot b.green { color: #42dfa0; }
.device-foot b.orange { color: #ffaf56; }

.map-panel { background: #06182b; }
.map-content { position: relative; height: calc(100% - 38px); overflow: hidden; }
.map-art {
  position: absolute; inset: 42px 12px 12px; z-index: 0;
  background: url('~@/assets/images/energy-port-map.png') center 55% / cover no-repeat;
  opacity: .78; filter: brightness(.82) saturate(1.08);
}
.map-content::after { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; box-shadow: inset 0 0 60px rgba(0,17,34,.58); }
.map-content /deep/ .map-warp { position: absolute; inset: 0; z-index: 1; height: 100%; min-height: 0; opacity: .14; filter: saturate(.4) brightness(.55); }
.map-content /deep/ .map-tools, .map-content /deep/ .map-hint, .map-content /deep/ .map-attrib { display: none; }
.map-kpis {
  position: absolute; z-index: 3; left: 14px; right: 14px; top: 10px;
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
}
.map-kpis > div { padding: 7px 10px; background: rgba(4,27,48,.88); border: 1px solid rgba(38,156,192,.34); border-radius: 5px; }
.map-kpis span { display: block; color: #8aacc1; font-size: 10px; }
.map-kpis b { color: #7be9f5; font-size: 20px; }
.map-kpis small { margin-left: 4px; color: #7d9eb2; font-size: 9px; }
.map-assets { position: absolute; z-index: 3; left: 14px; right: 14px; bottom: 42px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.map-assets > div { padding: 6px 9px; background: rgba(4,27,48,.78); border: 1px solid rgba(38,156,192,.24); border-radius: 5px; }
.map-assets span { display: block; color: #789db2; font-size: 9px; }
.map-assets b { color: #d8f3fb; font-size: 14px; }
.map-assets small { margin-left: 3px; color: #789db2; font-size: 9px; font-weight: 400; }
.map-caption { position: absolute; z-index: 3; left: 16px; bottom: 10px; display: flex; align-items: center; gap: 8px; padding: 5px 10px; color: #b6d8e9; background: rgba(3,23,42,.72); font-size: 10px; }
.map-caption i { width: 3px; height: 3px; border-radius: 50%; background: #35d5e9; }

.center-bottom-grid { min-height: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.warning-panel { border-color: rgba(222,151,65,.5); }
.warning-head { height: 38px; padding: 0 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; color: #90b2c6; font-size: 11px; }
.warning-head b { color: #ffb45d; font-size: 16px; }
.warning-select { width: 236px; height: 26px; padding: 0 8px; color: #e8f7ff; background: #0b2a42; border: 1px solid rgba(54,153,190,.6); border-radius: 4px; font-size: 10px; outline: none; }
.warning-select option { background: #0b2a42; color: #e8f7ff; }
.warning-detail { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 0 12px; }
.warning-detail > div { padding: 5px 7px; background: rgba(11,57,81,.34); border-left: 2px solid rgba(42,191,218,.5); border-radius: 3px; }
.warning-detail span { display: block; color: #789db2; font-size: 9px; }
.warning-detail b { color: #e8f7ff; font-size: 17px; }
.warning-detail b.orange { color: #ffb45d; }
.warning-detail small { margin-left: 3px; color: #789db2; font-size: 9px; }
.warning-detail small.lv-tag { display: inline-block; margin-left: 6px; padding: 1px 5px; color: #ffb45d; background: rgba(222,151,65,.14); border: 1px solid rgba(222,151,65,.38); border-radius: 3px; font-size: 9px; vertical-align: 2px; white-space: nowrap; }
.warning-advice { height: 26px; padding: 5px 12px 0; box-sizing: border-box; color: #a9c2cf; font-size: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.green-overview-body { height: calc(100% - 38px); display: grid; grid-template-columns: 150px 1fr; align-items: center; padding: 8px 14px; box-sizing: border-box; }
.green-ring { width: 126px; height: 126px; padding: 8px; border-radius: 50%; box-sizing: border-box; box-shadow: 0 0 18px rgba(39,211,158,.12); }
.green-ring > div { width: 100%; height: 100%; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #08263a; border: 1px solid rgba(54,196,160,.4); }
.green-ring b { color: #54e7b2; font-size: 24px; }
.green-ring span { margin-top: 4px; color: #8fb9bd; font-size: 10px; }
.green-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; }
.green-metrics > div { padding-left: 9px; border-left: 1px solid rgba(45,157,138,.35); }
.green-metrics span { display: block; color: #8caeb9; font-size: 10px; }
.green-metrics b { display: block; margin-top: 4px; color: #dcf9f2; font-size: 16px; }
.green-metrics small { margin-left: 3px; color: #72a99e; font-size: 9px; font-weight: 400; }
.green-total { height: 48px; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; }
.green-total span { color: #83a9b7; font-size: 11px; }
.green-total strong { color: #6de8c1; font-size: 28px; font-weight: 600; letter-spacing: 1px; }
.facility-table { height: calc(100% - 86px); padding: 0 12px; box-sizing: border-box; }
.facility-tr { display: grid; grid-template-columns: 1.1fr repeat(4, 1fr); align-items: center; height: 25px; color: #b8d5df; font-size: 10px; border-top: 1px solid rgba(55,126,137,.18); }
.facility-tr span { text-align: right; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.facility-tr span:first-child { text-align: left; color: #d7ede9; }
.facility-th { color: #6f9dad; background: rgba(18,76,99,.22); border-top: 0; }
.green-trend-panel .green-tabs { height: 30px; align-items: center; padding: 3px 12px 0; box-sizing: border-box; }
.green-tabs button { height: 22px; padding: 0 10px; font-size: 10px; border-radius: 3px; }
.screen-footer { position: relative; z-index: 3; height: 26px; padding: 0 22px; display: flex; align-items: center; justify-content: space-between; color: #567f98; font-size: 10px; background: rgba(3,18,34,.6); }
</style>
