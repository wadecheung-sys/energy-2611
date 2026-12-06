<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import * as echarts from 'echarts';
import {
  buildCurve,
  buildDevices,
  buildPeriodStats,
  CURVE_METRICS,
  CURVE_RANGES,
  isUnder,
  METER_MEDIUMS,
  mediumOf,
  ORG_OPTIONS,
  type CurveMetric,
  type CurveRange,
  type MeterDevice
} from '@/data/monitor-card';
import { pad2 } from '@/data/org-energy';

defineOptions({ name: 'MeterCardPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const medium = computed(() => mediumOf(props.pageKey) || METER_MEDIUMS[0]);
const now = new Date();

const orgId = ref('all');
const statusFilter = ref('all');
const period = ref(`${now.getFullYear()}-${pad2(now.getMonth() + 1)}`);
const year = computed(() => Number(period.value.slice(0, 4)));
const month = computed(() => Number(period.value.slice(5, 7)));
const periodOptions = computed(() => Array.from({ length: 6 }, (_, i) => {
  const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
  return { value: `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`, label: `${d.getFullYear()} 年 ${d.getMonth() + 1} 月` };
}));

const devices = ref<MeterDevice[]>([]);
const active = ref<MeterDevice | null>(null);
const refresh = ref(0);
const loading = ref(false);
const updatedAt = ref('');
let loadTimer = 0;

function load() {
  window.clearTimeout(loadTimer);
  loading.value = true;
  loadTimer = window.setTimeout(() => {
    devices.value = buildDevices(medium.value, year.value, month.value, refresh.value);
    updatedAt.value = new Date().toLocaleTimeString('zh-CN', { hour12: false });
    loading.value = false;
  }, 320);
}

function onRefresh() {
  refresh.value += 1;
  load();
}

onMounted(load);
watch([medium, period], () => {
  orgId.value = 'all';
  statusFilter.value = 'all';
  active.value = null;
  refresh.value = 0;
  load();
});

const filtered = computed(() => devices.value.filter(d => {
  const orgOK = orgId.value === 'all' || isUnder(d.orgId, orgId.value);
  const statusOK = statusFilter.value === 'all' || d.status === statusFilter.value;
  return orgOK && statusOK;
}));

const stats = computed(() => {
  const list = filtered.value;
  const online = list.filter(d => d.status === '在线').length;
  const offline = list.filter(d => d.status === '离线').length;
  const abnormal = list.filter(d => d.status === '异常').length;
  return {
    online,
    offline,
    abnormal,
    onlineRate: list.length ? Math.round((online / list.length) * 100) : 0,
    reading: list.reduce((s, d) => s + d.reading, 0),
    delta: list.reduce((s, d) => s + d.delta24h, 0)
  };
});

const currentOrgName = computed(() => {
  if (orgId.value === 'all') return '全部组织';
  return ORG_OPTIONS.find(o => o.id === orgId.value)?.label.replace(/[　└ ]/g, '') || '全部组织';
});

function fmt(v: number) {
  return Number(v || 0).toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}
function fmtAxis(v: number) {
  const n = Number(v);
  return n >= 10000 ? `${(n / 10000).toFixed(1)}万` : String(Math.round(n));
}
function statusClass(s: string) {
  return s === '在线' ? 'st-online' : s === '离线' ? 'st-offline' : 'st-warn';
}

/* ---------------- 设备弹窗与曲线 ---------------- */
const curveRange = ref<CurveRange>('24h');
const curveMetric = ref<CurveMetric>('usage');
const chartEl = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;
let ro: ResizeObserver | null = null;

const infoItems = computed(() => {
  const d = active.value;
  if (!d) return [];
  return [
    { label: '表计编号', value: d.code, cls: '' },
    { label: '表计类型', value: d.type, cls: '' },
    { label: '通讯状态', value: d.status, cls: statusClass(d.status) },
    { label: '表底数', value: `${fmt(d.reading)} ${d.unit}`, cls: '' },
    { label: '倍率', value: String(d.ratio), cls: '' },
    { label: '近 24 小时', value: `↑ ${fmt(d.delta24h)} ${d.unit}`, cls: 'is-delta' },
    { label: '所属组织', value: d.orgFull, cls: 'is-wide' },
    { label: '安装位置', value: d.location, cls: 'is-wide' },
    { label: '采集时间', value: d.collectTime, cls: 'is-wide' }
  ];
});

const periodStats = computed(() => active.value ? buildPeriodStats(active.value, refresh.value) : []);

function rgba(hex: string, alpha: number) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function renderChart() {
  if (!chartEl.value || !active.value) return;
  if (!chart) chart = echarts.init(chartEl.value);
  const c = buildCurve(active.value, curveRange.value, curveMetric.value, refresh.value);
  const metricLabel = CURVE_METRICS.find(m => m.key === curveMetric.value)?.label || '用量';
  const color = medium.value.color;
  const rangeKey = curveRange.value;
  chart.setOption({
    backgroundColor: 'transparent',
    animationDuration: 320,
    grid: { left: 72, right: 24, top: 24, bottom: 36 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#132441',
      borderColor: '#3b9dff',
      textStyle: { color: '#dbe7ff', fontSize: 12 },
      formatter: (p: any) => {
        const it = Array.isArray(p) ? p[0] : p;
        return `${it.name}<br/>${metricLabel} <b>${fmt(Number(it.value))}</b> ${c.unit}`;
      }
    },
    xAxis: {
      type: 'category',
      data: c.labels,
      boundaryGap: false,
      axisLine: { lineStyle: { color: '#2d4a7a' } },
      axisTick: { show: false },
      axisLabel: { color: '#8ea6cc', fontSize: 11, interval: rangeKey === '30d' ? 4 : rangeKey === '24h' ? 3 : 0 }
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#8ea6cc', fontSize: 11, formatter: (v: number) => fmtAxis(v) },
      splitLine: { lineStyle: { color: '#20365c', type: 'dashed' } }
    },
    series: [{
      type: 'line',
      smooth: true,
      showSymbol: false,
      symbol: 'circle',
      symbolSize: 6,
      data: c.values,
      lineStyle: { color, width: 2 },
      itemStyle: { color },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: rgba(color, 0.4) },
          { offset: 1, color: rgba(color, 0.02) }
        ])
      }
    }]
  }, true);
  chart.resize();
}

function openDevice(d: MeterDevice) {
  active.value = d;
  curveRange.value = '24h';
  curveMetric.value = 'usage';
}

function closeDevice() {
  active.value = null;
}

watch(active, async d => {
  if (!d) {
    if (ro) { ro.disconnect(); ro = null; }
    if (chart) { chart.dispose(); chart = null; }
    return;
  }
  await nextTick();
  renderChart();
  if (chartEl.value && !ro) {
    ro = new ResizeObserver(() => chart?.resize());
    ro.observe(chartEl.value);
  }
});

watch([curveRange, curveMetric, refresh], () => {
  if (active.value) renderChart();
});

onBeforeUnmount(() => {
  window.clearTimeout(loadTimer);
  if (ro) ro.disconnect();
  if (chart) chart.dispose();
});
</script>

<template>
  <div class="mc-page" :data-page-title="title">
    <div class="mc-toolbar">
      <label class="mc-field">
        <span class="mc-label">组织架构</span>
        <select v-model="orgId" class="mc-select mc-org-select">
          <option value="all">全部组织</option>
          <option v-for="o in ORG_OPTIONS" :key="o.id" :value="o.id">{{ o.label }}</option>
        </select>
      </label>
      <label class="mc-field">
        <span class="mc-label">通讯状态</span>
        <select v-model="statusFilter" class="mc-select">
          <option value="all">全部状态</option>
          <option value="在线">在线</option>
          <option value="离线">离线</option>
          <option value="异常">异常</option>
        </select>
      </label>
      <label class="mc-field">
        <span class="mc-label">统计期</span>
        <select v-model="period" class="mc-select">
          <option v-for="p in periodOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
        </select>
      </label>
      <button type="button" class="mc-btn is-primary" :disabled="loading" @click="onRefresh">
        {{ loading ? '加载中…' : '刷新采集' }}
      </button>
      <div class="mc-current">
        <span class="mc-current-title">{{ medium.fullName }} · {{ title }}</span>
        <span>{{ currentOrgName }} / 已筛选 {{ filtered.length }} 台设备 · 更新于 {{ updatedAt || '—' }}</span>
      </div>
    </div>

    <div class="mc-cards" :class="{ 'is-loading': loading }">
      <div
        v-for="d in filtered"
        :key="d.id"
        class="mc-card"
        role="button"
        tabindex="0"
        :style="{ '--meter-color': medium.color }"
        @click="openDevice(d)"
        @keydown.enter="openDevice(d)"
      >
        <div class="mc-icon">
          <svg class="mc-svg" viewBox="0 0 64 64" aria-hidden="true">
            <circle class="mc-ring" cx="32" cy="30" r="23" />
            <circle class="mc-ring-inner" cx="32" cy="30" r="17" />
            <path class="mc-tick" d="M32 7v5 M32 48v5 M9 30h5 M50 30h5 M16 14l3.5 3.5 M44.5 42.5 48 46 M48 14l-3.5 3.5 M19.5 42.5 16 46" />
            <path class="mc-needle" d="M32 30 43 19" />
            <circle class="mc-hub" cx="32" cy="30" r="3.2" />
            <path class="mc-base" d="M23 55h18 M26 50h12" />
          </svg>
          <span class="mc-icon-label">计量表</span>
        </div>
        <div class="mc-body">
          <div class="mc-row1">
            <span class="mc-name">{{ d.name }}</span>
            <span class="mc-status" :class="statusClass(d.status)">{{ d.status }}</span>
          </div>
          <div class="mc-org">{{ d.orgShort }}</div>
          <div class="mc-metrics">
            <div class="mc-metric">
              <span class="mc-metric-label">表底数</span>
              <strong>{{ fmt(d.reading) }}<i>{{ d.unit }}</i></strong>
            </div>
            <div class="mc-metric">
              <span class="mc-metric-label">近 24 小时</span>
              <strong class="mc-delta">↑ {{ fmt(d.delta24h) }}<i>{{ d.unit }}</i></strong>
            </div>
          </div>
          <div class="mc-foot">
            <span>{{ d.code }}</span>
            <span>{{ d.collectTime }}</span>
            <span class="mc-more">查看曲线 ›</span>
          </div>
        </div>
      </div>
      <div v-if="!filtered.length && !loading" class="mc-empty">当前筛选条件下没有设备</div>
    </div>

    <div class="mc-statbar">
      <span class="mc-stat-title">当前筛选设备统计</span>
      <span class="mc-stat-item">设备 <b>{{ filtered.length }}</b> 台</span>
      <span class="mc-stat-item">在线 <b class="is-online">{{ stats.online }}</b></span>
      <span class="mc-stat-item">离线 <b>{{ stats.offline }}</b></span>
      <span class="mc-stat-item">异常 <b class="is-warn">{{ stats.abnormal }}</b></span>
      <span class="mc-stat-item">在线率 <b>{{ stats.onlineRate }}%</b></span>
      <span class="mc-stat-item">表底数合计 <b>{{ fmt(stats.reading) }}</b> {{ medium.unit }}</span>
      <span class="mc-stat-total">近 24 小时合计 <b>{{ fmt(stats.delta) }}</b> {{ medium.unit }}</span>
    </div>

    <div v-if="active" class="mc-overlay" @click.self="closeDevice">
      <div class="mc-modal">
        <div class="mc-modal-head">
          <div>
            <div class="mc-modal-title">{{ active.name }}</div>
            <div class="mc-modal-sub">{{ active.code }} · {{ active.orgFull }}</div>
          </div>
          <button type="button" class="mc-close" @click="closeDevice">×</button>
        </div>

        <div class="mc-modal-info">
          <div v-for="it in infoItems" :key="it.label" class="mc-info-item" :class="it.cls">
            <span>{{ it.label }}</span>
            <strong>{{ it.value }}</strong>
          </div>
        </div>

        <div class="mc-chart-bar">
          <span class="mc-chart-title">数据曲线</span>
          <select v-model="curveRange" class="mc-select is-sm">
            <option v-for="r in CURVE_RANGES" :key="r.key" :value="r.key">{{ r.label }}</option>
          </select>
          <select v-model="curveMetric" class="mc-select is-sm">
            <option v-for="m in CURVE_METRICS" :key="m.key" :value="m.key">{{ m.label }}</option>
          </select>
          <span class="mc-chart-unit">单位：{{ active.unit }}</span>
        </div>
        <div ref="chartEl" class="mc-chart"></div>

        <div class="mc-period">
          <div v-for="p in periodStats" :key="p.label" class="mc-period-item">
            <span class="mc-period-label">{{ p.label }}</span>
            <strong>{{ fmt(p.value) }}<i>{{ p.unit }}</i></strong>
            <span class="mc-period-compare">{{ p.compare }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mc-page {
  position: relative;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 178px);
  min-height: 520px;
  background: #0d1b2e;
  color: #dbe7ff;
  border: 1px solid #20365c;
  border-radius: 8px;
  overflow: hidden;
  font-size: 13px;
}
.mc-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  flex-wrap: wrap;
  gap: 12px;
  padding: 10px 16px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.mc-field {
  display: flex;
  align-items: center;
  gap: 8px;
}
.mc-label {
  color: #8ea6cc;
  font-size: 12px;
  white-space: nowrap;
}
.mc-select {
  min-width: 118px;
  padding: 6px 10px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: #0f2039;
  color: #dbe7ff;
  font-size: 12px;
  cursor: pointer;
}
.mc-org-select { min-width: 232px; }
.mc-select.is-sm { min-width: 120px; padding: 5px 8px; }
.mc-btn {
  padding: 7px 16px;
  border: 1px solid #376cf2;
  border-radius: 4px;
  background: #376cf2;
  color: #ffffff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.mc-btn:hover:not(:disabled) { background: #3b9dff; }
.mc-btn:disabled { opacity: 0.6; cursor: default; }
.mc-current {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-left: auto;
  color: #8ea6cc;
  font-size: 11px;
  text-align: right;
  line-height: 1.5;
}
.mc-current-title { color: #4da3ff; font-size: 12px; }

.mc-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(288px, 1fr));
  align-content: start;
  flex: 1 1 auto;
  gap: 14px;
  min-height: 180px;
  padding: 16px;
  overflow-y: auto;
  transition: opacity 0.2s ease;
}
.mc-cards.is-loading { opacity: 0.45; }
.mc-card {
  display: flex;
  align-items: stretch;
  gap: 14px;
  min-height: 138px;
  padding: 14px;
  border: 1px solid #20365c;
  border-left: 3px solid var(--meter-color, #3b9dff);
  border-radius: 8px;
  background: #132441;
  color: #dbe7ff;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease;
}
.mc-card:hover {
  border-color: var(--meter-color, #3b9dff);
  box-shadow: 0 6px 20px rgba(4, 12, 28, 0.55);
  transform: translateY(-2px);
}
.mc-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 0 0 72px;
  gap: 4px;
  border: 1px solid #2d4a7a;
  border-radius: 6px;
  background: #0f2039;
  color: var(--meter-color, #3b9dff);
}
.mc-svg { width: 52px; height: 52px; }
.mc-ring { fill: none; stroke: currentColor; stroke-width: 2; opacity: 0.75; }
.mc-ring-inner { fill: none; stroke: currentColor; stroke-width: 1; opacity: 0.28; }
.mc-tick { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; opacity: 0.6; }
.mc-needle { fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; }
.mc-hub { fill: currentColor; }
.mc-base { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; opacity: 0.65; }
.mc-icon-label { color: #8ea6cc; font-size: 11px; letter-spacing: 1px; }
.mc-body { display: flex; flex-direction: column; flex: 1 1 auto; min-width: 0; gap: 7px; }
.mc-row1 { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.mc-name {
  color: #eaf3ff;
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mc-status {
  flex: 0 0 auto;
  padding: 2px 9px;
  border-radius: 10px;
  font-size: 11px;
}
.mc-status.st-online { background: rgba(74, 222, 128, 0.14); color: #4ade80; }
.mc-status.st-offline { background: rgba(142, 166, 204, 0.14); color: #8ea6cc; }
.mc-status.st-warn { background: rgba(255, 180, 84, 0.14); color: #ffb454; }
.mc-org {
  color: #8ea6cc;
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mc-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 2px; }
.mc-metric {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 7px 9px;
  border: 1px solid #20365c;
  border-radius: 5px;
  background: #0f2039;
}
.mc-metric-label { color: #8ea6cc; font-size: 11px; }
.mc-metric strong { color: #eaf3ff; font-size: 15px; font-weight: 600; }
.mc-metric strong i { margin-left: 4px; color: #8ea6cc; font-size: 11px; font-style: normal; font-weight: 400; }
.mc-metric strong.mc-delta { color: #ffb454; }
.mc-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  color: #6f88ae;
  font-size: 10px;
}
.mc-more { color: #4da3ff; white-space: nowrap; }
.mc-empty { grid-column: 1 / -1; padding: 48px 0; color: #8ea6cc; text-align: center; }

.mc-statbar {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  flex-wrap: wrap;
  gap: 16px;
  padding: 11px 16px;
  background: #101f38;
  border-top: 2px solid #376cf2;
  box-shadow: 0 -8px 20px rgba(4, 12, 28, 0.45);
  font-size: 12px;
}
.mc-stat-title, .mc-stat-total { color: #4da3ff; font-weight: 500; }
.mc-stat-item { color: #8ea6cc; }
.mc-stat-item b { color: #dbe7ff; font-weight: 600; }
.mc-stat-item b.is-online { color: #4ade80; }
.mc-stat-item b.is-warn { color: #ffb454; }
.mc-stat-total { margin-left: auto; }
.mc-stat-total b { color: #ffffff; font-size: 15px; }

.mc-overlay {
  position: fixed;
  z-index: 2000;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(4, 12, 28, 0.72);
}
.mc-modal {
  display: flex;
  flex-direction: column;
  width: min(880px, 96vw);
  max-height: 90vh;
  border: 1px solid #376cf2;
  border-radius: 8px;
  background: #0d1b2e;
  box-shadow: 0 20px 60px rgba(2, 8, 20, 0.8);
  overflow: hidden;
}
.mc-modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.mc-modal-title { color: #4da3ff; font-size: 17px; font-weight: 600; }
.mc-modal-sub { margin-top: 4px; color: #8ea6cc; font-size: 11px; }
.mc-close {
  width: 28px;
  height: 28px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
}
.mc-close:hover { border-color: #3b9dff; color: #ffffff; }
.mc-modal-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid #20365c;
}
.mc-info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 10px;
  border: 1px solid #20365c;
  border-radius: 5px;
  background: #132441;
  min-width: 0;
}
.mc-info-item span { color: #8ea6cc; font-size: 11px; }
.mc-info-item strong {
  color: #eaf3ff;
  font-size: 13px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mc-info-item.is-wide { grid-column: span 1; }
.mc-info-item.is-delta strong { color: #ffb454; }
.mc-info-item.st-online strong { color: #4ade80; }
.mc-info-item.st-offline strong { color: #8ea6cc; }
.mc-info-item.st-warn strong { color: #ffb454; }
.mc-chart-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px 4px;
}
.mc-chart-title { color: #4da3ff; font-size: 13px; font-weight: 600; }
.mc-chart-unit { margin-left: auto; color: #8ea6cc; font-size: 11px; }
.mc-chart { height: 240px; margin: 0 12px; }
.mc-period {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  padding: 12px 18px 18px;
}
.mc-period-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 12px 14px;
  border: 1px solid #20365c;
  border-top: 2px solid #376cf2;
  border-radius: 5px;
  background: #132441;
}
.mc-period-label { color: #8ea6cc; font-size: 12px; }
.mc-period-item strong { color: #ffffff; font-size: 20px; font-weight: 600; }
.mc-period-item strong i { margin-left: 5px; color: #8ea6cc; font-size: 12px; font-style: normal; font-weight: 400; }
.mc-period-compare { color: #4da3ff; font-size: 11px; }

@media (max-width: 900px) {
  .mc-modal-info { grid-template-columns: repeat(2, 1fr); }
  .mc-current { display: none; }
}
</style>
