<template>
  <div class="screen-viewport">
    <div class="energy-screen" :style="stageStyle">
      <header class="screen-header">
        <div class="header-side header-left">
          <span class="date-text">{{ clock.date }}</span>
          <span>{{ clock.week }} {{ clock.time }}</span>
        </div>
        <div class="screen-title">
          <span class="title-wing left-wing"></span>
          <h1>唐山港集团智慧能源综合管控平台</h1>
          <span class="title-wing right-wing"></span>
        </div>
        <div class="header-side header-actions">
          <button type="button" @click="goHome"><i class="el-icon-s-home"></i> 业务首页</button>
          <button type="button" @click="toggleFullscreen"><i class="el-icon-full-screen"></i> 全屏</button>
        </div>
      </header>

      <main class="screen-body">
        <section class="screen-column left-column">
          <div class="screen-panel overview-panel">
            <div class="panel-title">
              <span>能源概况</span>
              <div class="period-tabs">
                <button v-for="p in periods" :key="p.value" type="button" :class="{ active: ptype === p.value }" @click="changePeriod(p.value)">{{ p.label }}</button>
              </div>
            </div>
            <div class="overview-main">
              <div class="hero-metric">
                <span>综合能耗</span>
                <strong>{{ fmt(s.tce) }}<small>tce</small></strong>
                <em>同比 {{ signed(s.yoy) }}%</em>
              </div>
              <div class="hero-metric">
                <span>用电目标完成率</span>
                <strong :class="{ warning: s.rate > 100 }">{{ fmt(s.rate) }}<small>%</small></strong>
                <em>{{ fmt(s.elec) }} / {{ fmt(s.target) }} 万kWh</em>
              </div>
            </div>
            <div class="overview-mini">
              <div><span>吞吐量</span><b>{{ fmt(s.throughput) }}</b><small>TEU</small></div>
              <div><span>单位吞吐量能耗</span><b>{{ fmt(s.perTon) }}</b><small>kWh/TEU</small></div>
              <div><span>碳排放</span><b>{{ fmt(s.carbon) }}</b><small>tCO₂</small></div>
              <div><span>当前总负荷</span><b>{{ fmt(s.currentLoad) }}</b><small>MW</small></div>
            </div>
          </div>

          <div class="screen-panel">
            <div class="panel-title"><span>能耗趋势</span><small>{{ periodName }}用电量与同期对比</small></div>
            <up-chart :option="energyTrendOpt" height="274px"></up-chart>
          </div>

          <div class="screen-panel">
            <div class="panel-title"><span>重点设备能耗</span><small>单耗与国标对照 · kWh/TEU</small></div>
            <up-chart :option="deviceOpt" height="306px"></up-chart>
            <div class="device-foot">
              <span>接入设备 <b>{{ devices.total || 0 }}</b> 台</span>
              <span>在线 <b class="green">{{ devices.online || 0 }}</b> 台</span>
              <span>能耗预警 <b class="orange">{{ devices.warnings || 0 }}</b> 项</span>
              <span>维护中 <b>{{ devices.doing || 0 }}</b> 单</span>
            </div>
          </div>
        </section>

        <section class="screen-column center-column">
          <div class="screen-panel map-panel">
            <div class="panel-title">
              <span>港区能源地图</span>
              <small><i class="status-dot"></i> 离线影像 · 港区点位</small>
            </div>
            <div class="map-content">
              <port-map></port-map>
              <div class="map-summary">
                <div><span>综合能耗</span><b>{{ fmt(s.tce) }}</b><small>tce</small></div>
                <div><span>绿电电量</span><b>{{ fmt(s.greenKwh) }}</b><small>万kWh</small></div>
                <div><span>绿电节碳</span><b>{{ fmt(s.greenCarbon) }}</b><small>tCO₂</small></div>
                <div><span>绿电当前功率</span><b>{{ fmt(s.currentPower) }}</b><small>kW</small></div>
              </div>
              <div class="map-caption">
                <span>京唐港区</span><i></i><span>曹妃甸港区</span><i></i><span>丰南港区</span>
              </div>
            </div>
          </div>

          <div class="screen-panel center-trend-panel">
            <div class="panel-title"><span>综合能耗趋势</span><small>本期 / 同期 · 万kWh</small></div>
            <up-chart :option="centerTrendOpt" height="224px"></up-chart>
          </div>
        </section>

        <section class="screen-column right-column">
          <div class="screen-panel green-overview-panel">
            <div class="panel-title"><span>绿色能源概况</span><small>光伏 · 风电 · 储能 · 岸电</small></div>
            <div class="green-overview">
              <div class="green-ring" :style="greenRateStyle">
                <div><b>{{ fmt(s.greenRatio) }}%</b><span>当前负荷占比</span></div>
              </div>
              <div class="green-metrics">
                <div><span>当前总功率</span><b>{{ fmt(s.currentPower) }}<small>kW</small></b></div>
                <div><span>当日绿电电量</span><b>{{ fmt(s.todayGreen) }}<small>kWh</small></b></div>
                <div><span>累计绿电电量</span><b>{{ fmt(s.greenKwh) }}<small>万kWh</small></b></div>
                <div><span>累计绿电节碳</span><b>{{ fmt(s.greenCarbon) }}<small>tCO₂</small></b></div>
              </div>
            </div>
          </div>

          <div class="screen-panel facility-panel">
            <div class="panel-title"><span>绿电设施运行</span><small>当前功率 / 当日电量</small></div>
            <div class="green-total">
              <span>清洁能源设施</span>
              <div><b v-for="(n, i) in facilityDigits" :key="i">{{ n }}</b><small>类</small></div>
            </div>
            <div class="facility-list">
              <div v-for="row in facilities" :key="row.key" class="facility-row">
                <span class="facility-icon" :class="'icon-' + row.key">{{ facilityCode(row.key) }}</span>
                <div class="facility-name"><b>{{ row.name }}</b><small>{{ row.cap }} {{ row.capUnit }}</small></div>
                <div class="facility-value"><b>{{ fmt(row.output) }}</b><small>kW</small></div>
                <div class="facility-value today"><b>{{ fmt(row.today) }}</b><small>kWh</small></div>
                <span class="run-status">运行中</span>
              </div>
            </div>
          </div>

          <div class="screen-panel">
            <div class="panel-title"><span>绿电发电与节碳趋势</span><small>年度 · 光伏与风电</small></div>
            <up-chart :option="greenTrendOpt" height="318px"></up-chart>
          </div>
        </section>
      </main>

      <footer class="screen-footer">
        <span>数据时间 {{ d.updated || '—' }}</span>
        <span>能源数据自动对接 · 绿电减排仅折算光伏与风电</span>
      </footer>
    </div>
  </div>
</template>

<script>
import UpChart from '@/pages/upgrade/components/Chart.vue'
import PortMap from '@/components/map.vue'
import { AXIS, TOOLTIP, COLORS } from '@/pages/upgrade/mixin'

const sum = (list) => list.reduce((a, b) => a + (Number(b) || 0), 0)

export default {
  name: 'EnergyScreen',
  components: { UpChart, PortMap },
  data () {
    return {
      ptype: 'year',
      periods: [{ label: '日', value: 'day' }, { label: '月', value: 'month' }, { label: '年', value: 'year' }],
      d: { summary: {}, devices: {}, energyTrend: { x: [], cur: [], prev: [] }, green: { facilities: [], generation: [], carbon: [], months: [] } },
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
    facilityDigits () { return String(this.facilities.length).split('') },
    periodName () { return (this.periods.find((p) => p.value === this.ptype) || {}).label || '' },
    greenRateStyle () {
      const rate = Math.max(0, Math.min(100, Number(this.s.greenRatio) || 0))
      return { background: 'conic-gradient(#32e6a0 0 ' + rate + '%, rgba(41,113,141,.28) ' + rate + '% 100%)' }
    },
    energyTrendOpt () {
      const t = this.d.energyTrend || { x: [], cur: [], prev: [] }
      return this.trendOption(t, false)
    },
    centerTrendOpt () {
      const t = this.d.energyTrend || { x: [], cur: [], prev: [] }
      return this.trendOption(t, true)
    },
    deviceOpt () {
      const rows = this.devices.list || []
      return {
        color: [COLORS.cyan, COLORS.orange],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis', axisPointer: { type: 'shadow' } }),
        legend: { top: 4, right: 8, textStyle: { color: '#a9c6dc' }, itemWidth: 16, itemHeight: 8 },
        grid: { left: 82, right: 42, top: 40, bottom: 30 },
        xAxis: Object.assign({}, AXIS, { type: 'value', name: 'kWh/TEU', nameTextStyle: { color: '#7594ae' } }),
        yAxis: Object.assign({}, AXIS, { type: 'category', data: rows.map((r) => r.type), axisLabel: { color: '#d3e8f6', fontSize: 13 } }),
        series: [
          { name: '实际单耗', type: 'bar', data: rows.map((r) => r.perTon), barWidth: 12, label: { show: true, position: 'right', color: '#71e7f4', fontSize: 11 }, itemStyle: { color: '#16bdd0', borderRadius: [0, 3, 3, 0] } },
          { name: '国标值', type: 'bar', data: rows.map((r) => r.gb), barWidth: 5, itemStyle: { color: '#e9a23b', borderRadius: [0, 3, 3, 0] } }
        ]
      }
    },
    greenTrendOpt () {
      const g = this.d.green || {}
      return {
        color: ['#35d7aa', '#ffd05b'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 4, textStyle: { color: '#b8d8df' } },
        grid: { left: 58, right: 58, top: 46, bottom: 32 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: g.months || [] }),
        yAxis: [
          Object.assign({}, AXIS, { type: 'value', name: '万kWh', nameTextStyle: { color: '#77a5b6' } }),
          Object.assign({}, AXIS, { type: 'value', name: 'tCO₂', splitLine: { show: false }, nameTextStyle: { color: '#77a5b6' } })
        ],
        series: [
          { name: '绿电发电量', type: 'bar', data: g.generation || [], barWidth: 14, itemStyle: { color: '#20bda1', borderRadius: [3, 3, 0, 0] } },
          { name: '绿电节碳量', type: 'line', yAxisIndex: 1, data: g.carbon || [], smooth: true, showSymbol: false, lineStyle: { width: 3, color: '#ffd05b' }, areaStyle: { color: 'rgba(255,174,61,.16)' } }
        ]
      }
    }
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
    fmt (value) {
      const n = Number(value)
      if (!Number.isFinite(n)) return '—'
      return n.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
    },
    signed (value) {
      const n = Number(value) || 0
      return (n > 0 ? '+' : '') + n.toFixed(2)
    },
    facilityCode (key) {
      return ({ pv: 'PV', wind: 'WG', storage: 'ES', shore: 'SP', charge: 'EV' })[key] || 'GE'
    },
    fitScreen () {
      this.scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080)
    },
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
    load () {
      return this.$post('php', 'upgrade/energy_screen', { ptype: this.ptype }).then((res) => {
        if (res.status === 200) this.d = res.data
      })
    },
    goHome () { this.$router.push('/summarySituation').catch(function () {}) },
    toggleFullscreen () {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(function () {})
      } else if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {})
      }
    },
    trendOption (t, area) {
      const cur = (t.cur || []).map((v) => Number((v / 10000).toFixed(2)))
      const prev = (t.prev || []).map((v) => Number((v / 10000).toFixed(2)))
      return {
        color: ['#20c8dc', '#e7a33e'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 4, textStyle: { color: '#b8cede' } },
        grid: { left: 56, right: 22, top: 42, bottom: 32 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: t.x || [], boundaryGap: true }),
        yAxis: Object.assign({}, AXIS, { type: 'value', name: '万kWh', nameTextStyle: { color: '#7899b1' } }),
        series: [
          { name: '本期', type: 'bar', data: cur, barWidth: area ? 22 : 12, itemStyle: { color: '#16b5ca', borderRadius: [3, 3, 0, 0] } },
          { name: '同期', type: 'line', data: prev, smooth: true, showSymbol: false, lineStyle: { width: 2, color: '#e7a33e' }, areaStyle: area ? { color: 'rgba(230,159,52,.22)' } : undefined }
        ]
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
  background:
    radial-gradient(ellipse at 50% 42%, rgba(10,74,113,.25), transparent 48%),
    linear-gradient(180deg, #041426 0%, #020b18 100%);
}
.energy-screen::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: .18;
  background-image: linear-gradient(rgba(45,133,174,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(45,133,174,.08) 1px, transparent 1px);
  background-size: 36px 36px;
}
.screen-header {
  position: relative;
  z-index: 2;
  height: 82px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-sizing: border-box;
  background: linear-gradient(180deg, rgba(7,42,71,.95), rgba(3,19,36,.25));
  border-bottom: 1px solid rgba(31,170,218,.4);
}
.screen-header::after {
  content: "";
  position: absolute;
  left: 23%;
  right: 23%;
  bottom: -2px;
  height: 3px;
  background: linear-gradient(90deg, transparent, #1bc3e4, transparent);
}
.header-side { width: 360px; color: #89b4cc; font-size: 15px; }
.header-left { display: flex; gap: 18px; }
.date-text { color: #d6edf9; }
.header-actions { display: flex; justify-content: flex-end; gap: 10px; }
.header-actions button {
  height: 34px;
  padding: 0 15px;
  color: #bfeaff;
  background: rgba(12,61,90,.55);
  border: 1px solid rgba(50,172,213,.5);
  border-radius: 3px;
  cursor: pointer;
}
.header-actions button:hover { color: #fff; border-color: #41d6f4; background: rgba(20,103,139,.65); }
.screen-title { position: relative; display: flex; align-items: center; justify-content: center; min-width: 880px; }
.screen-title h1 {
  margin: 0;
  padding: 0 34px;
  font-size: 34px;
  letter-spacing: 5px;
  font-weight: 600;
  color: #8eeaff;
  text-shadow: 0 0 18px rgba(35,192,236,.45);
}
.title-wing { width: 140px; height: 18px; border-top: 2px solid #1a9fc5; opacity: .8; }
.left-wing { transform: skewX(38deg); border-left: 2px solid #1a9fc5; }
.right-wing { transform: skewX(-38deg); border-right: 2px solid #1a9fc5; }
.screen-body {
  position: relative;
  z-index: 1;
  height: calc(100% - 108px);
  padding: 12px 18px 0;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 464px minmax(0, 1fr) 464px;
  gap: 14px;
}
.screen-column { min-width: 0; min-height: 0; display: grid; gap: 12px; }
.left-column { grid-template-rows: 226px 330px minmax(0, 1fr); }
.center-column { grid-template-rows: 660px minmax(0, 1fr); }
.right-column { grid-template-rows: 246px 330px minmax(0, 1fr); }
.screen-panel {
  position: relative;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;
  background: linear-gradient(145deg, rgba(7,35,58,.94), rgba(4,20,38,.9));
  border: 1px solid rgba(28,131,179,.65);
  box-shadow: inset 0 0 24px rgba(12,96,141,.1), 0 0 12px rgba(0,0,0,.18);
}
.screen-panel::before, .screen-panel::after {
  content: "";
  position: absolute;
  z-index: 3;
  width: 22px;
  height: 22px;
  pointer-events: none;
}
.screen-panel::before { left: -1px; top: -1px; border-left: 2px solid #35cbe9; border-top: 2px solid #35cbe9; }
.screen-panel::after { right: -1px; bottom: -1px; border-right: 2px solid #35cbe9; border-bottom: 2px solid #35cbe9; }
.panel-title {
  height: 42px;
  padding: 0 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  background: linear-gradient(90deg, rgba(17,91,130,.5), rgba(7,36,62,.12));
  border-bottom: 1px solid rgba(38,130,169,.28);
}
.panel-title > span { color: #72ddf5; font-size: 17px; font-weight: 600; letter-spacing: 1px; }
.panel-title > span::before { content: ""; display: inline-block; width: 3px; height: 15px; margin-right: 9px; vertical-align: -2px; background: #2bd2e9; box-shadow: 0 0 8px #2bd2e9; }
.panel-title > small { color: #729bb4; font-size: 12px; }
.period-tabs { display: flex; gap: 4px; }
.period-tabs button {
  width: 40px;
  height: 24px;
  padding: 0;
  color: #8db7cd;
  background: rgba(8,48,77,.5);
  border: 1px solid rgba(43,122,158,.5);
  cursor: pointer;
}
.period-tabs button.active { color: #fff; background: #147c9e; border-color: #42cee9; }
.overview-main { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 10px 12px 8px; }
.hero-metric { padding: 7px 12px; background: rgba(12,66,93,.28); border-left: 2px solid rgba(33,187,218,.6); }
.hero-metric > span { display: block; color: #91b3c7; font-size: 12px; }
.hero-metric strong { display: block; margin-top: 3px; color: #71e8f5; font-size: 28px; font-family: DIN Alternate, Arial, sans-serif; }
.hero-metric strong.warning { color: #ffb45d; }
.hero-metric strong small { margin-left: 6px; color: #8eb2c4; font-size: 12px; font-weight: 400; }
.hero-metric em { display: block; margin-top: 2px; color: #799eb5; font-size: 11px; font-style: normal; }
.overview-mini { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; padding: 0 14px; }
.overview-mini > div { display: flex; align-items: baseline; min-width: 0; border-bottom: 1px dashed rgba(69,133,159,.22); }
.overview-mini span { flex: 1; color: #8baabd; font-size: 12px; }
.overview-mini b { color: #e4f5ff; font-size: 16px; }
.overview-mini small { width: 62px; margin-left: 4px; text-align: right; color: #648da5; font-size: 10px; }
.device-foot { position: absolute; left: 0; right: 0; bottom: 0; height: 38px; display: flex; align-items: center; justify-content: space-around; background: rgba(11,57,81,.4); color: #89aabd; font-size: 12px; }
.device-foot b { color: #d7f5ff; font-size: 15px; }
.device-foot b.green { color: #42dfa0; }
.device-foot b.orange { color: #ffaf56; }
.map-panel { background: #06182b; }
.map-content { position: relative; height: calc(100% - 42px); }
.map-content::after { content: ""; position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 55px rgba(0,17,34,.45); }
.map-summary {
  position: absolute;
  z-index: 5;
  left: 14px;
  top: 14px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  width: calc(100% - 28px);
  background: rgba(3,23,42,.86);
  border: 1px solid rgba(38,156,192,.5);
  backdrop-filter: blur(4px);
}
.map-summary > div { padding: 10px 14px; border-right: 1px solid rgba(54,134,163,.3); }
.map-summary > div:last-child { border-right: 0; }
.map-summary span { display: block; color: #8aacc1; font-size: 12px; }
.map-summary b { display: inline-block; margin-top: 4px; color: #7be9f5; font-size: 24px; }
.map-summary small { margin-left: 6px; color: #7d9eb2; font-size: 11px; }
.map-caption { position: absolute; z-index: 4; left: 16px; bottom: 42px; display: flex; align-items: center; gap: 8px; padding: 6px 10px; color: #b6d8e9; background: rgba(3,23,42,.72); font-size: 12px; }
.map-caption i { width: 3px; height: 3px; border-radius: 50%; background: #35d5e9; }
.status-dot { display: inline-block; width: 7px; height: 7px; margin-right: 5px; border-radius: 50%; background: #36d99b; box-shadow: 0 0 7px #36d99b; }
.green-overview { height: 202px; display: grid; grid-template-columns: 150px 1fr; align-items: center; padding: 10px 14px; box-sizing: border-box; }
.green-ring { width: 126px; height: 126px; padding: 8px; border-radius: 50%; box-sizing: border-box; box-shadow: 0 0 18px rgba(39,211,158,.12); }
.green-ring > div { width: 100%; height: 100%; border-radius: 50%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #08263a; border: 1px solid rgba(54,196,160,.4); }
.green-ring b { color: #54e7b2; font-size: 25px; }
.green-ring span { margin-top: 5px; color: #8fb9bd; font-size: 11px; }
.green-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 10px; }
.green-metrics > div { padding-left: 10px; border-left: 1px solid rgba(45,157,138,.35); }
.green-metrics span { display: block; color: #8caeb9; font-size: 11px; }
.green-metrics b { display: block; margin-top: 5px; color: #dcf9f2; font-size: 18px; }
.green-metrics small { margin-left: 4px; color: #72a99e; font-size: 10px; font-weight: 400; }
.green-total { height: 52px; display: flex; align-items: center; justify-content: space-between; padding: 5px 14px; box-sizing: border-box; }
.green-total > span { color: #83a9b7; font-size: 12px; }
.green-total > div { display: flex; align-items: center; gap: 4px; }
.green-total b { width: 28px; height: 34px; line-height: 34px; text-align: center; color: #6de8c1; background: rgba(22,92,87,.45); border: 1px solid rgba(47,174,146,.45); font-size: 22px; }
.green-total small { margin-left: 5px; color: #82aaa9; }
.facility-list { padding: 0 12px; }
.facility-row { height: 43px; display: grid; grid-template-columns: 36px 1.35fr .85fr .85fr 52px; gap: 7px; align-items: center; border-top: 1px solid rgba(55,126,137,.2); }
.facility-icon { width: 30px; height: 30px; line-height: 30px; text-align: center; color: #68e5ba; background: rgba(25,122,96,.25); border: 1px solid rgba(48,184,143,.35); border-radius: 50%; font-size: 10px; }
.facility-name b { display: block; color: #d7ede9; font-size: 12px; font-weight: 500; }
.facility-name small { display: block; margin-top: 2px; color: #729b9c; font-size: 10px; }
.facility-value { text-align: right; }
.facility-value b { color: #63dcb7; font-size: 14px; }
.facility-value small { margin-left: 3px; color: #739d9b; font-size: 9px; }
.facility-value.today b { color: #b7d8df; }
.run-status { color: #4ad69d; font-size: 10px; text-align: right; }
.screen-footer { position: relative; z-index: 2; height: 26px; padding: 0 20px; display: flex; align-items: center; justify-content: space-between; color: #567f98; font-size: 11px; }
</style>
