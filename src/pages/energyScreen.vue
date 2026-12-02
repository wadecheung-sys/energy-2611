<template>
  <div class="screen-viewport">
    <div class="energy-screen" :class="{ 'is-light': !heavyMotion }" :style="stageStyle">
      <!-- 底层：本地全量视频 + 模板网格底图；Pages 只用静态底图与 CSS 光效 -->
      <video v-if="heavyMotion" class="screen-video" autoplay muted loop playsinline :src="mediaBase + 'bg.mp4'"></video>
      <div class="screen-grid" :style="gridStyle"></div>
      <div class="screen-vignette"></div>

      <header class="screen-header">
        <div class="hdr-deco">
          <screen-frames v-if="heavyMotion" name="piaodai" :count="125" :interval="110" :step="frameStep" />
          <screen-frames v-if="heavyMotion" name="liuguang" :count="125" :interval="95" :step="frameStep" />
        </div>
        <div class="hdr-topbg" :style="topStyle"></div>
        <div class="brand-block">
          <span class="brand-mark"><i class="el-icon-data-analysis"></i></span>
          <div><strong>智慧能源综合管控平台</strong><small>ENERGY MANAGEMENT DASHBOARD</small></div>
        </div>
        <div class="header-center">
          <div class="period-tabs">
            <button v-for="p in periods" :key="p.value" type="button" :class="{ active: ptype === p.value }" @click="changePeriod(p.value)">{{ p.label }}</button>
          </div>
          <span>{{ periodName }}口径 · 分类能耗 / 绿电产能 · 自动对接</span>
        </div>
        <div class="header-right">
          <div class="clock"><b>{{ clock.date }}</b><span>{{ clock.week }} {{ clock.time }}</span></div>
          <button type="button" @click="goHome"><i class="el-icon-s-home"></i> 业务首页</button>
          <button type="button" @click="toggleFullscreen"><i class="el-icon-full-screen"></i> 全屏</button>
        </div>
      </header>
      <div class="hdr-titleline"><screen-frames name="titleline" :count="125" :interval="120" :step="frameStep" /></div>

      <main class="screen-body">
        <!-- ============ 左翼：分类能耗 ============ -->
        <section class="screen-column left-column">
          <article class="screen-panel">
            <div class="panel-title"><span>分类用能构成</span><small>折合标准煤 · tce</small></div>
            <div class="energy-summary" v-if="assessment.length">
              <span>综合能耗</span>
              <span>目标 <b>{{ fmt(assessment[0].target) }}</b></span>
              <span>完成 <b class="cyan">{{ fmt(assessment[0].actual) }}</b> {{ assessment[0].unit }}</span>
              <em :class="isOver(assessment[0]) ? 'orange' : 'green'">{{ isOver(assessment[0]) ? '超出目标' : '优于目标' }} {{ delta(assessment[0]) }}</em>
            </div>
            <div class="energy-bars">
              <div v-for="(b, i) in energyBars" :key="b.key" class="energy-bar-row" :title="b.caption">
                <div class="eb-head">
                  <span class="eb-name"><i :style="{ background: barColors[i] }"></i>{{ b.name }}</span>
                  <span class="eb-raw">{{ fmt(b.value) }} {{ b.unit }}</span>
                  <b class="eb-tce">{{ fmt(b.tce) }}<small> tce</small></b>
                  <b class="eb-ratio">{{ fmt(b.ratio, 1) }}%</b>
                </div>
                <div class="eb-track"><i :style="{ width: barPct(b) + '%', background: 'linear-gradient(90deg, ' + barColors[i] + '44, ' + barColors[i] + ')' }"></i></div>
                <div class="eb-factor">折标系数 {{ b.factorLabel }}</div>
              </div>
            </div>
          </article>

          <article class="screen-panel">
            <div class="panel-title"><span>分类用能趋势</span><small>{{ axis.name || '周期' }} · 当期 / 以往 · tce</small></div>
            <div class="segment-tabs">
              <button v-for="t in energyTypes" :key="t.key" type="button" :class="{ active: energyType === t.key }" @click="setEnergyType(t.key)">{{ t.name }}</button>
              <span>当期 / 以往</span>
            </div>
            <up-chart :option="energyTrendOpt" height="226px"></up-chart>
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
            <up-chart :option="warningOpt" height="108px"></up-chart>
          </article>
        </section>

        <!-- ============ 中轴：核心指标 / 港区地图 / 双主线总览 ============ -->
        <section class="screen-column center-column">
          <div class="kpi-strip">
            <div class="kpi-pedestal"><screen-frames v-if="heavyMotion" name="pedestal" :count="75" :interval="100" :step="frameStep" /></div>
            <div v-for="(k, i) in kpis" :key="k.label" class="kpi-card">
              <span class="kpi-label">{{ k.label }}</span>
              <b class="kpi-value">{{ fmt(k.value) }}<small>{{ k.unit }}</small></b>
              <i :style="{ background: kpiColors[i] }"></i>
            </div>
          </div>

          <article class="screen-panel map-panel">
            <div class="panel-title"><span>港区态势地图</span><small><i class="status-dot"></i> 离线港区影像 · 绿电设施分布</small></div>
            <div class="map-frame" :style="mapFrameStyle"></div>
            <div class="map-content">
              <div class="map-art"></div>
              <div class="map-tree"><screen-frames name="tree" :count="125" :interval="70" :step="frameStep" /></div>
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

          <article class="screen-panel overview-panel">
            <div class="panel-title"><span>能耗与绿电总览</span><small>{{ axis.name }} · 双主线同框对照</small></div>
            <div class="panel-titleline"><screen-frames v-if="heavyMotion" name="titlelineBig" :count="125" :interval="115" :step="frameStep" /></div>
            <up-chart :option="overviewOpt" height="188px"></up-chart>
          </article>
        </section>

        <!-- ============ 右翼：绿电产能 ============ -->
        <section class="screen-column right-column">
          <article class="screen-panel green-mix-panel">
            <div class="panel-title"><span>绿电构成</span><small>自发 + 外购 · 点击图例筛选</small></div>
            <div class="green-mix-body">
              <div class="green-ring-wrap">
                <div class="green-ring-art"><screen-frames name="crystal" :count="75" :interval="70" :step="frameStep" /></div>
                <up-chart :option="greenMixOpt" height="188px"></up-chart>
                <div class="green-ring-center">
                  <span>绿电供应总量</span><b>{{ fmt(greenSupply.total) }}</b><small>kWh</small>
                </div>
              </div>
              <ul class="green-legend">
                <li v-for="x in visibleComposition" :key="x.key" @click="toggleGreen(x.key)" :title="x.basis">
                  <i :style="{ background: x.color1 }"></i><span>{{ x.name }}</span>
                  <b>{{ fmt1(x.displayRatio) }}%</b><em>{{ fmt(x.value) }} kWh</em>
                </li>
                <li v-for="x in hiddenComposition" :key="x.key" class="is-hidden" @click="toggleGreen(x.key)">
                  <i></i><span>{{ x.name }}</span><b>—</b><em>已隐藏 · 点击恢复</em>
                </li>
              </ul>
            </div>
            <div class="green-basis">外购绿电占比 {{ fmt1(greenSupply.purchasedRatio) }}% · {{ greenSupply.basis }}</div>
          </article>

          <article class="screen-panel">
            <div class="panel-title"><span>分类绿电产能</span><small>{{ axis.name }} · 发电量 / 同比</small></div>
            <div class="green-tabs">
              <button v-for="t in greenTabs" :key="t.key" type="button" :class="{ active: greenTab === t.key }" @click="setGreenTab(t.key)">{{ t.name }}</button>
            </div>
            <up-chart :option="greenPeriodOpt" height="216px"></up-chart>
          </article>

          <article class="screen-panel">
            <div class="panel-title"><span>绿电设施明细</span><small>日 / 月 / 年 / 累计 · kWh</small></div>
            <div class="facility-table">
              <div class="facility-tr facility-th"><span>设施</span><span>日</span><span>月</span><span>年</span><span>累计</span></div>
              <div v-for="row in greenFacilities" :key="row.key" class="facility-tr" :class="{ 'is-purchase': row.key === 'purchase' }">
                <span>{{ row.name }}</span><span>{{ fmt(row.day) }}</span><span>{{ fmt(row.month) }}</span><span>{{ fmt(row.year) }}</span><span>{{ fmt(row.cumulative) }}</span>
              </div>
            </div>
          </article>
        </section>
      </main>

      <footer class="screen-footer">
        <span>数据更新时间 {{ d.updated || '—' }} · 自动对接 · 人工录入</span>
        <span>能耗按折标系数折算 tce；外购绿电计入供应构成、不计自发电与装机；能耗预警按实际单耗超过指标值判定</span>
      </footer>
    </div>
  </div>
</template>

<script>
import UpChart from '@/pages/upgrade/components/Chart.vue'
import PortMap from '@/components/map.vue'
import ScreenFrames from '@/components/screenFrames.vue'
import { AXIS, TOOLTIP } from '@/pages/upgrade/mixin'

export default {
  name: 'EnergyScreen',
  components: { UpChart, PortMap, ScreenFrames },
  data () {
    return {
      ptype: 'year',
      periods: [{ label: '日', value: 'day' }, { label: '月', value: 'month' }, { label: '年', value: 'year' }],
      energyType: 'total',
      greenTab: 'pv',
      warningId: null,
      hiddenKeys: [],
      barColors: ['#30c9e2', '#38dfb4', '#f6b955', '#a48bfa'],
      kpiColors: ['#35d8f2', '#3ce0b0', '#f5c95b', '#8fd66a'],
      d: {
        ptype: 'year', updated: '',
        summary: {}, devices: {}, energyMix: [], energyBars: [], energyTrendByType: {},
        axis: { x: [], name: '' },
        overviewTrend: { x: [], energy: { cur: [], prev: [] }, green: { cur: [], prev: [] } },
        kpis: [], assessment: [],
        forecast: { x: [], actual: [], predicted: [] },
        carbonTrend: { x: [], cur: [], prev: [] },
        warningDevices: [], mapAssets: [],
        greenOverview: { treesUnit: '颗', facilities: [] },
        greenComposition: [], greenSupply: { total: 0, self: 0, purchased: 0, purchasedRatio: 0, basis: '' },
        greenFacilities: [],
        greenTrend: { months: [], generation: [], yoy: [], carbon: [] },
        greenTrendByType: {}, greenTrendByPeriod: {},
        energyTrend: { x: [], cur: [], prev: [] },
        green: { facilities: [], generation: [], carbon: [], months: [] }
      },
      scale: 1,
      clock: { date: '', week: '', time: '' },
      timer: null,
      clockTimer: null
    }
  },
  computed: {
    stageStyle () { return { transform: 'translate(-50%, -50%) scale(' + this.scale + ')' } },
    heavyMotion () {
      const p = window.location.protocol
      return p === 'file:' || /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(window.location.hostname)
    },
    frameStep () { return this.heavyMotion ? 1 : 3 },
    assetBase () { return 'static/screen/assets/' },
    mediaBase () { return 'static/screen/media/' },
    gridStyle () { return { backgroundImage: 'url(' + this.assetBase + 'bg.png)' } },
    topStyle () { return { backgroundImage: 'url(' + this.assetBase + 'topbg.png)' } },
    mapFrameStyle () { return { backgroundImage: 'url(' + this.assetBase + 'item8biankuang.png)' } },
    s () { return this.d.summary || {} },
    devices () { return this.d.devices || {} },
    facilities () { return (this.d.green && this.d.green.facilities) || [] },
    assessment () { return this.d.assessment || [] },
    energyMix () { return this.d.energyMix || [] },
    energyBars () { return this.d.energyBars || [] },
    axis () { return this.d.axis || { x: [], name: '' } },
    kpis () { return this.d.kpis || [] },
    overviewTrend () { return this.d.overviewTrend || { x: [], energy: {}, green: {} } },
    warningDevices () { return this.d.warningDevices || [] },
    mapAssets () { return this.d.mapAssets || [] },
    greenOverview () { return this.d.greenOverview || { treesUnit: '颗', facilities: [] } },
    greenComposition () { return this.d.greenComposition || [] },
    greenSupply () { return this.d.greenSupply || { total: 0, purchasedRatio: 0, basis: '' } },
    greenFacilities () { return this.d.greenFacilities || [] },
    greenTrendByPeriod () { return this.d.greenTrendByPeriod || {} },
    periodName () { return (this.periods.find((p) => p.value === this.ptype) || {}).label || '' },
    energyTypes () {
      const map = this.d.energyTrendByType || {}
      return Object.keys(map).map((key) => ({ key, name: map[key].name || key }))
    },
    greenTabs () {
      const map = this.greenTrendByPeriod
      return Object.keys(map).map((key) => ({ key, name: map[key].name || key }))
    },
    visibleComposition () {
      const vis = this.greenComposition.filter((x) => this.hiddenKeys.indexOf(x.key) === -1)
      const total = vis.reduce((a, x) => a + (Number(x.value) || 0), 0)
      return vis.map((x) => Object.assign({}, x, { displayRatio: total ? r1((Number(x.value) || 0) / total * 100) : 0 }))
    },
    hiddenComposition () {
      return this.greenComposition.filter((x) => this.hiddenKeys.indexOf(x.key) > -1)
    },
    selectedWarning () {
      const list = this.warningDevices
      return list.find((w) => String(w.id) === String(this.warningId)) || list[0] || null
    },
    energyTrendOpt () {
      const t = (this.d.energyTrendByType || {})[this.energyType] || { x: [], cur: [], prev: [] }
      return {
        color: ['#20c8dc', '#e7a33e'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 2, right: 4, textStyle: { color: '#a9c6dc', fontSize: 10 }, itemWidth: 12, itemHeight: 7, data: ['当期', '以往'] },
        grid: { left: 48, right: 12, top: 30, bottom: 24 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: t.x || [], axisLabel: { color: '#7899b1', fontSize: 9, interval: Math.max(0, Math.floor((t.x || []).length / 6) - 1) } }),
        yAxis: Object.assign({}, AXIS, { type: 'value', name: 'tce', nameTextStyle: { color: '#7899b1', fontSize: 9 } }),
        series: [
          { name: '当期', type: 'bar', data: t.cur || [], barWidth: 8, itemStyle: { color: '#18b9d2', borderRadius: [3, 3, 0, 0] } },
          { name: '以往', type: 'line', data: t.prev || [], smooth: true, showSymbol: false, lineStyle: { width: 2, color: '#e7a33e' }, areaStyle: { color: 'rgba(231,163,62,.16)' } }
        ]
      }
    },
    warningOpt () {
      const rows = this.warningDevices.slice(0, 6)
      const activeId = this.warningId
      return {
        color: ['#20c8dc', '#ffb25b'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis', axisPointer: { type: 'shadow' } }),
        grid: { left: 38, right: 10, top: 14, bottom: 26 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: rows.map((r) => r.device), axisLabel: { color: '#7899b1', fontSize: 8, rotate: 20 } }),
        yAxis: Object.assign({}, AXIS, { type: 'value', name: 'kWh/TEU', nameTextStyle: { color: '#7899b1', fontSize: 8 } }),
        series: [
          { name: '实际单耗', type: 'bar', barWidth: 10, data: rows.map((r) => ({ value: r.actual, itemStyle: { color: String(r.id) === String(activeId) ? '#ffb25b' : '#20c8dc' } })), itemStyle: { borderRadius: [3, 3, 0, 0] } },
          { name: '指标值', type: 'line', data: rows.map((r) => r.target), smooth: false, showSymbol: false, lineStyle: { width: 2, type: 'dashed', color: '#ffb25b' } }
        ]
      }
    },
    overviewOpt () {
      const ov = this.overviewTrend
      const e = ov.energy || { cur: [], prev: [] }
      const g = ov.green || { cur: [], prev: [] }
      return {
        color: ['#25c6e6', '#e7a33e', '#35d8a6', '#f5d05b'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 2, textStyle: { color: '#b8cede', fontSize: 10 }, itemWidth: 13, itemHeight: 7, data: ['能耗当期', '能耗同期', '绿电当期', '绿电同期'] },
        grid: { left: 54, right: 54, top: 32, bottom: 24 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: ov.x || [], axisLabel: { color: '#7899b1', fontSize: 9, interval: Math.max(0, Math.floor((ov.x || []).length / 8) - 1) } }),
        yAxis: [
          Object.assign({}, AXIS, { type: 'value', name: 'tce', nameTextStyle: { color: '#7899b1', fontSize: 9 } }),
          Object.assign({}, AXIS, { type: 'value', name: '万kWh', splitLine: { show: false }, nameTextStyle: { color: '#7899b1', fontSize: 9 } })
        ],
        series: [
          { name: '能耗当期', type: 'bar', data: e.cur || [], barWidth: 9, itemStyle: { color: '#25c6e6', borderRadius: [3, 3, 0, 0] } },
          { name: '能耗同期', type: 'line', data: e.prev || [], smooth: true, showSymbol: false, lineStyle: { width: 2, color: '#e7a33e' }, areaStyle: { color: 'rgba(231,163,62,.12)' } },
          { name: '绿电当期', type: 'line', yAxisIndex: 1, data: g.cur || [], smooth: true, showSymbol: false, lineStyle: { width: 2, color: '#35d8a6' } },
          { name: '绿电同期', type: 'line', yAxisIndex: 1, data: g.prev || [], smooth: true, showSymbol: false, lineStyle: { width: 1.5, type: 'dashed', color: '#f5d05b' } }
        ]
      }
    },
    greenMixOpt () {
      const vis = this.visibleComposition
      return {
        color: vis.map((x) => x.color1),
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'item', formatter: '{b}: {c} kWh ({d}%)' }),
        legend: { show: false },
        series: [{
          name: '绿电构成', type: 'pie', radius: ['54%', '76%'], center: ['50%', '50%'],
          avoidLabelOverlap: true, label: { show: false }, labelLine: { show: false },
          itemStyle: { borderColor: 'rgba(6,20,38,.9)', borderWidth: 2 },
          data: vis.map((x) => ({ name: x.name, value: Number(x.value) || 0 }))
        }]
      }
    },
    greenPeriodOpt () {
      const g = this.greenTrendByPeriod[this.greenTab] || { x: [], generation: [], prev: [], yoy: [] }
      return {
        color: ['#2fd6ae', '#ffcf5c'],
        tooltip: Object.assign({}, TOOLTIP, { trigger: 'axis' }),
        legend: { top: 2, right: 4, textStyle: { color: '#a9c6dc', fontSize: 10 }, itemWidth: 12, itemHeight: 7, data: ['发电量', '同比'] },
        grid: { left: 46, right: 40, top: 30, bottom: 24 },
        xAxis: Object.assign({}, AXIS, { type: 'category', data: g.x || [], axisLabel: { color: '#7899b1', fontSize: 9, interval: Math.max(0, Math.floor((g.x || []).length / 6) - 1) } }),
        yAxis: [
          Object.assign({}, AXIS, { type: 'value', name: '万kWh', nameTextStyle: { color: '#77a5b6', fontSize: 9 } }),
          Object.assign({}, AXIS, { type: 'value', name: '%', splitLine: { show: false }, nameTextStyle: { color: '#77a5b6', fontSize: 9 } })
        ],
        series: [
          { name: '发电量', type: 'bar', data: g.generation || [], barWidth: 8, itemStyle: { color: '#2fd6ae', borderRadius: [3, 3, 0, 0] } },
          { name: '同比', type: 'line', yAxisIndex: 1, data: g.yoy || [], smooth: true, showSymbol: false, lineStyle: { width: 2, color: '#ffcf5c' } }
        ]
      }
    }
  },
  watch: {
    'd.warningDevices': function () { this.syncWarning() }
  },
  mounted () {
    this.injectFont()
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
    fmt1 (value) {
      const n = Number(value)
      return Number.isFinite(n) ? n.toFixed(1) : '—'
    },
    isOver (a) { return Number(a.actual) > Number(a.target) },
    delta (a) {
      const t = Math.max(0.01, Number(a.target) || 0)
      const v = Number(a.actual) || 0
      return (v > t ? '+' : '') + ((v - t) / t * 100).toFixed(1) + '%'
    },
    barPct (b) {
      const m = Math.max(0.01, ...this.energyBars.map((x) => Number(x.tce) || 0))
      return Math.min(100, (Number(b.tce) || 0) / m * 100)
    },
    toggleGreen (key) {
      const i = this.hiddenKeys.indexOf(key)
      if (i > -1) this.hiddenKeys.splice(i, 1)
      else if (this.greenComposition.length - this.hiddenKeys.length > 1) this.hiddenKeys.push(key)
    },
    injectFont () {
      if (document.getElementById('screen-num-font')) return
      const st = document.createElement('style')
      st.id = 'screen-num-font'
      st.textContent = "@font-face{font-family:'ScreenNum';src:url('static/screen/fonts/DingTalkJinBuTi.ttf') format('truetype');font-display:swap}"
      document.head.appendChild(st)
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

function r1 (n) { return Math.round(n * 10) / 10 }
</script>

<style scoped lang="scss">
$cyan: #35d8f2;
$green: #3ce0b0;
$orange: #f5b95b;
$txt: #e8f7ff;
$sub: #7fa8c2;
$panel: rgba(9, 32, 58, .74);
$line: rgba(52, 145, 195, .34);

@font-face {
  font-family: 'ScreenNumLocal';
  src: url('~@/assets/fonts/DingTalkJinBuTi.ttf') format('truetype');
  font-display: swap;
}

.screen-viewport { position: fixed; inset: 0; overflow: hidden; background: #04101f; }
.energy-screen {
  position: absolute; left: 50%; top: 50%; width: 1920px; height: 1080px;
  transform-origin: center center; overflow: hidden; color: $txt;
  background: radial-gradient(120% 90% at 50% 0%, #0b2b4c 0%, #061a31 48%, #04101f 100%);
  font-family: 'Microsoft YaHei', 'PingFang SC', Arial, sans-serif;
}
.screen-video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .32; z-index: 0; }
.screen-grid { position: absolute; inset: 0; background: center / cover no-repeat; opacity: .5; z-index: 0; }
.screen-vignette {
  position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background: radial-gradient(70% 60% at 50% 46%, rgba(20, 110, 165, .10), rgba(3, 12, 24, .62) 100%);
}
.is-light .screen-vignette { animation: breathe 7s ease-in-out infinite; }
@keyframes breathe { 0%, 100% { opacity: .72; } 50% { opacity: 1; } }

/* ---------- 顶部 ---------- */
.screen-header {
  position: relative; z-index: 3; height: 76px; display: flex; align-items: center;
  padding: 0 22px; box-sizing: border-box;
  background: linear-gradient(180deg, rgba(8, 40, 74, .95), rgba(6, 26, 48, .55));
  border-bottom: 1px solid $line;
}
.hdr-deco { position: absolute; inset: 0; z-index: 0; pointer-events: none; overflow: hidden; opacity: .8; }
.hdr-topbg { position: absolute; inset: 0; z-index: 0; background: center / 100% 100% no-repeat; opacity: .55; pointer-events: none; }
.brand-block { position: relative; z-index: 2; display: flex; align-items: center; gap: 12px; min-width: 430px; }
.brand-mark {
  width: 42px; height: 42px; display: flex; align-items: center; justify-content: center;
  border: 1px solid rgba(53, 216, 242, .55); border-radius: 8px; font-size: 24px; color: $cyan;
  background: linear-gradient(135deg, rgba(53, 216, 242, .22), rgba(53, 216, 242, .02));
  box-shadow: 0 0 16px rgba(53, 216, 242, .28) inset;
}
.brand-block strong { display: block; font-size: 24px; letter-spacing: 4px; font-weight: 800; text-shadow: 0 0 18px rgba(53, 216, 242, .5); }
.brand-block small { display: block; font-size: 10px; letter-spacing: 3px; color: $sub; margin-top: 2px; }
.header-center { position: relative; z-index: 2; flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.header-center > span { font-size: 11px; color: $sub; letter-spacing: 1px; }
.period-tabs { display: flex; gap: 8px; }
.period-tabs button {
  min-width: 62px; height: 28px; border: 1px solid rgba(53, 216, 242, .32); border-radius: 4px;
  background: rgba(10, 44, 74, .7); color: #9fc4da; font-size: 13px; cursor: pointer; letter-spacing: 2px;
  transition: all .2s;
}
.period-tabs button:hover { border-color: $cyan; color: $txt; }
.period-tabs button.active {
  background: linear-gradient(180deg, rgba(53, 216, 242, .42), rgba(24, 112, 160, .35));
  border-color: $cyan; color: #fff; box-shadow: 0 0 12px rgba(53, 216, 242, .35);
}
.header-right { position: relative; z-index: 2; display: flex; align-items: center; gap: 12px; min-width: 430px; justify-content: flex-end; }
.clock { display: flex; flex-direction: column; align-items: flex-end; margin-right: 6px; }
.clock b { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 20px; letter-spacing: 1px; color: #d9f2ff; }
.clock span { font-size: 11px; color: $sub; }
.header-right button {
  height: 30px; padding: 0 12px; border: 1px solid rgba(53, 216, 242, .3); border-radius: 4px;
  background: rgba(10, 44, 74, .7); color: #b9d8ea; font-size: 12px; cursor: pointer;
}
.header-right button:hover { border-color: $cyan; color: #fff; }
.hdr-titleline { position: relative; z-index: 3; height: 10px; overflow: hidden; opacity: .85; }

/* ---------- 主体 ---------- */
.screen-body {
  position: relative; z-index: 2; height: 950px; padding: 10px 18px 8px; box-sizing: border-box;
  display: grid; grid-template-columns: 24fr 52fr 24fr; gap: 14px;
}
.screen-column { display: grid; gap: 12px; min-width: 0; min-height: 0; }
.left-column { grid-template-rows: 1fr 1.06fr 1fr; }
.center-column { grid-template-rows: 112px minmax(0, 1fr) 244px; }
.right-column { grid-template-rows: 1.16fr 1fr .84fr; }

.screen-panel {
  position: relative; min-width: 0; min-height: 0; overflow: hidden; display: flex; flex-direction: column;
  background: linear-gradient(160deg, rgba(12, 46, 78, .82), $panel 55%, rgba(6, 24, 44, .9));
  border: 1px solid $line; border-radius: 4px; padding: 8px 12px 10px; box-sizing: border-box;
  box-shadow: 0 0 22px rgba(3, 14, 28, .55) inset;
  &::before, &::after {
    content: ''; position: absolute; width: 14px; height: 14px; pointer-events: none;
    border-color: $cyan; border-style: solid;
  }
  &::before { left: -1px; top: -1px; border-width: 2px 0 0 2px; }
  &::after { right: -1px; bottom: -1px; border-width: 0 2px 2px 0; }
}
.panel-title {
  display: flex; align-items: center; gap: 8px; height: 32px; flex: 0 0 32px;
  padding-left: 10px; border-left: 3px solid $cyan;
  background: linear-gradient(90deg, rgba(30, 125, 175, .32), rgba(30, 125, 175, 0));
  span { font-size: 16px; font-weight: 700; letter-spacing: 1px; color: #e8f7ff; }
  small { margin-left: auto; font-size: 10px; color: $sub; letter-spacing: .5px; }
}
.status-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: $green; box-shadow: 0 0 8px $green; margin-right: 4px; }

/* 左翼：用能构成横柱 */
.energy-summary {
  display: flex; align-items: center; gap: 12px; flex: 0 0 32px; margin: 6px 0 4px;
  padding: 0 8px; background: rgba(24, 94, 138, .2); border: 1px solid rgba(52, 145, 195, .22); border-radius: 3px;
  font-size: 11px; color: $sub;
  span:first-child { color: #cfe9f8; font-weight: 600; }
  b { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; color: #dff4ff; font-size: 14px; }
  b.cyan { color: $cyan; }
  em { margin-left: auto; font-style: normal; font-size: 11px; }
  em.green { color: $green; }
  em.orange { color: $orange; }
}
.energy-bars { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-around; padding: 2px 0; }
.energy-bar-row { padding: 3px 6px; border-radius: 3px; cursor: help; }
.energy-bar-row:hover { background: rgba(53, 216, 242, .06); }
.eb-head { display: flex; align-items: baseline; gap: 8px; font-size: 12px; }
.eb-name { display: flex; align-items: center; gap: 6px; color: #dcefff; font-weight: 600; min-width: 46px; }
.eb-name i { width: 8px; height: 8px; border-radius: 2px; display: inline-block; }
.eb-raw { color: $sub; font-size: 11px; flex: 1; }
.eb-tce { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 15px; color: #d5f4ff; }
.eb-tce small { font-size: 10px; color: $sub; }
.eb-ratio { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 15px; color: $cyan; min-width: 52px; text-align: right; }
.eb-track { height: 7px; margin: 5px 0 3px; background: rgba(35, 92, 130, .35); border-radius: 4px; overflow: hidden; }
.eb-track i { display: block; height: 100%; border-radius: 4px; box-shadow: 0 0 10px rgba(53, 216, 242, .35); }
.eb-factor { font-size: 10px; color: #5f89a4; }

/* 页签 */
.segment-tabs, .green-tabs { display: flex; align-items: center; gap: 5px; flex: 0 0 30px; margin: 4px 0 2px; flex-wrap: wrap; }
.segment-tabs button, .green-tabs button {
  height: 22px; padding: 0 9px; border: 1px solid rgba(53, 216, 242, .22); border-radius: 3px;
  background: rgba(10, 44, 74, .6); color: #8fb7ce; font-size: 11px; cursor: pointer;
}
.segment-tabs button.active, .green-tabs button.active { background: rgba(53, 216, 242, .24); border-color: $cyan; color: #fff; }
.segment-tabs > span { margin-left: auto; font-size: 10px; color: $sub; }

/* 能耗预警 */
.warning-head { display: flex; align-items: center; gap: 10px; flex: 0 0 34px; font-size: 12px; color: #a9c9dd; }
.warning-head b { color: $orange; font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 17px; }
.warning-select {
  flex: 1; min-width: 0; height: 28px; padding: 0 8px; border: 1px solid rgba(245, 185, 91, .45);
  border-radius: 3px; background: #0a2a46; color: #ffe0ad; font-size: 11px; cursor: pointer;
}
.warning-detail { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; flex: 0 0 62px; margin: 4px 0; }
.warning-detail > div {
  padding: 6px 8px; background: rgba(12, 48, 78, .7); border: 1px solid rgba(52, 145, 195, .25); border-radius: 3px;
  span { display: block; font-size: 10px; color: $sub; }
  b { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 20px; color: #dff4ff; }
  b.orange { color: $orange; }
  small { font-size: 9px; color: $sub; margin-left: 3px; }
  small.lv-tag {
    display: inline-block; margin: 4px 0 0; padding: 1px 6px; border: 1px solid rgba(245, 185, 91, .65);
    border-radius: 3px; color: $orange; background: rgba(245, 185, 91, .1); font-size: 10px; letter-spacing: 1px;
  }
}
.warning-advice { flex: 0 0 32px; font-size: 11px; line-height: 1.5; color: #8fb2c9; overflow: hidden; }

/* 中轴：KPI 数字带 */
.kpi-strip {
  position: relative; display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; overflow: hidden;
  border: 1px solid $line; border-radius: 4px; padding: 10px 14px; box-sizing: border-box;
  background: linear-gradient(180deg, rgba(14, 58, 96, .88), rgba(6, 26, 48, .9));
}
.kpi-pedestal { position: absolute; left: 0; right: 0; bottom: -6px; height: 46px; opacity: .55; z-index: 0; pointer-events: none; }
.kpi-card { position: relative; z-index: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; border-right: 1px solid rgba(52, 145, 195, .2); }
.kpi-card:last-child { border-right: 0; }
.kpi-label { font-size: 12px; color: #a9cbe0; letter-spacing: 1px; }
.kpi-value { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 34px; line-height: 1.25; color: #eafcff; text-shadow: 0 0 16px rgba(53, 216, 242, .45); }
.kpi-value small { font-size: 12px; color: $sub; margin-left: 5px; }
.kpi-card i { width: 46px; height: 2px; margin-top: 4px; border-radius: 2px; box-shadow: 0 0 8px currentColor; }

/* 中轴：地图 */
.map-panel { padding-bottom: 6px; }
.map-frame { position: absolute; inset: 0; background: center / 100% 100% no-repeat; opacity: .3; pointer-events: none; z-index: 0; }
.map-content { position: relative; flex: 1; min-height: 0; margin-top: 4px; overflow: hidden; border-radius: 3px; }
.map-art {
  position: absolute; inset: 0; z-index: 0;
  background: url('~@/assets/images/energy-port-map.png') center 55% / cover no-repeat;
  filter: brightness(.72) saturate(.85);
}
.map-tree { position: absolute; left: 50%; top: 50%; width: 430px; height: 430px; transform: translate(-50%, -50%); z-index: 2; opacity: .62; pointer-events: none; }
.map-content /deep/ .map-warp {
  position: absolute; inset: 0; z-index: 1; height: 100%; min-height: 0;
  opacity: .14; filter: saturate(.4) brightness(.55);
}
.map-kpis { position: absolute; left: 12px; top: 12px; z-index: 3; display: grid; grid-template-columns: repeat(2, 132px); gap: 6px; }
.map-kpis > div, .map-assets > div {
  padding: 5px 8px; background: rgba(6, 28, 50, .8); border: 1px solid rgba(52, 145, 195, .3); border-radius: 3px;
}
.map-kpis span { display: block; font-size: 10px; color: $sub; }
.map-kpis b { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 19px; color: #dff6ff; }
.map-kpis small { font-size: 9px; color: $sub; margin-left: 3px; }
.map-assets { position: absolute; right: 12px; top: 12px; z-index: 3; display: grid; gap: 6px; }
.map-assets > div { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; min-width: 172px; }
.map-assets span { font-size: 10px; color: $sub; }
.map-assets b { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 15px; color: $green; }
.map-assets small { font-size: 9px; color: $sub; margin-left: 2px; }
.map-caption {
  position: absolute; left: 0; right: 0; bottom: 10px; z-index: 3; display: flex; justify-content: center; align-items: center; gap: 14px;
  font-size: 11px; color: #9dc4da; letter-spacing: 2px;
  i { width: 26px; height: 1px; background: linear-gradient(90deg, transparent, $cyan, transparent); }
}
.panel-titleline { height: 10px; flex: 0 0 10px; overflow: hidden; opacity: .8; }

/* 右翼：绿电构成环 */
.green-mix-body { display: flex; gap: 8px; flex: 1; min-height: 0; align-items: center; }
.green-ring-wrap { position: relative; flex: 0 0 210px; height: 196px; }
.green-ring-art { position: absolute; inset: 0; z-index: 0; opacity: .3; transform: scale(.58); pointer-events: none; }
.green-ring-wrap /deep/ .up-chart { position: relative; z-index: 1; }
.green-ring-center {
  position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 2;
  width: 150px; height: 150px; border-radius: 50%;
  background: radial-gradient(circle, rgba(5, 20, 38, .95) 0%, rgba(5, 20, 38, .88) 60%, rgba(5, 20, 38, 0) 78%);
  display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none;
  span { font-size: 10px; color: $sub; }
  b { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 20px; color: #dffaf0; text-shadow: 0 0 12px rgba(60, 224, 176, .45); }
  small { font-size: 9px; color: $sub; }
}
.green-legend { flex: 1; min-width: 0; list-style: none; margin: 0; padding: 0; }
.green-legend li {
  display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 4px; cursor: pointer;
  border-bottom: 1px dashed rgba(52, 145, 195, .18); font-size: 11px;
  i { width: 8px; height: 8px; border-radius: 2px; flex: 0 0 8px; }
  span { color: #cfe9f8; flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  b { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; font-size: 13px; color: $green; }
  em { font-style: normal; font-size: 9px; color: $sub; min-width: 74px; text-align: right; }
}
.green-legend li:hover { background: rgba(60, 224, 176, .08); }
.green-legend li.is-hidden { opacity: .5; }
.green-legend li.is-hidden i { border: 1px dashed $sub; background: transparent !important; }
.green-basis { flex: 0 0 30px; margin-top: 4px; padding: 5px 8px; font-size: 10px; line-height: 1.4; color: $sub; background: rgba(24, 94, 138, .18); border-radius: 3px; }

/* 右翼：设施明细 */
.facility-table { flex: 1; min-height: 0; overflow: hidden; margin-top: 4px; }
.facility-tr { display: grid; grid-template-columns: 1.15fr 1fr 1fr 1fr 1.15fr; align-items: center; height: 27px; font-size: 11px; border-bottom: 1px solid rgba(52, 145, 195, .16); }
.facility-tr span { padding: 0 4px; color: #c7e2f2; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.facility-tr span:first-child { color: #dff4ff; font-weight: 600; }
.facility-tr span:not(:first-child) { font-family: 'ScreenNum', 'ScreenNumLocal', Arial, sans-serif; text-align: right; color: #a9d8e8; }
.facility-th { height: 26px; background: rgba(24, 94, 138, .3); }
.facility-th span { color: #8fc3dc !important; font-family: inherit !important; font-size: 10px; }
.facility-tr.is-purchase { background: rgba(245, 185, 91, .08); }
.facility-tr.is-purchase span:first-child { color: $orange; }

/* ---------- 底部 ---------- */
.screen-footer {
  position: relative; z-index: 3; height: 30px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 22px; font-size: 10px; color: #6f9ab4; border-top: 1px solid rgba(52, 145, 195, .22);
  background: linear-gradient(0deg, rgba(6, 26, 48, .9), rgba(6, 26, 48, .3));
}
.cyan { color: $cyan; }
.green { color: $green; }
.orange { color: $orange; }
</style>
