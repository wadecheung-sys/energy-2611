<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import * as echarts from 'echarts';

defineOptions({ name: 'EnergyControlPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

interface DeviceRow {
  id: number;
  company: string;
  device: string;
  power: number;
  workload: number;
  unit: number;
  lastUnit: number;
  diff: number;
  reason: string;
  reasonGroup: string;
  measure: string;
  measureGroup: string;
}

/** 装卸设备用电情况：公司 / 原因 / 控制措施按连续分组跨行合并 */
const RAW_ROWS: DeviceRow[] = [
  { id: 1, company: '一公司', device: '门机', power: 402.17, workload: 2293.28, unit: 0.18, lastUnit: 0.20, diff: -0.02, reason: '货种结构发生变化', reasonGroup: 'r1', measure: '合理安排卸车流程，降低空转时间，提升作业效率', measureGroup: 'm1' },
  { id: 2, company: '二公司', device: '门机', power: 220.25, workload: 884.62, unit: 0.25, lastUnit: 0.22, diff: 0.03, reason: '货种结构发生变化', reasonGroup: 'r2', measure: '合理安排卸车流程，降低空转时间，提升作业效率', measureGroup: 'm1' },
  { id: 3, company: '三公司', device: '门机', power: 61.68, workload: 648.55, unit: 0.10, lastUnit: 0.08, diff: 0.01, reason: '货种结构发生变化', reasonGroup: 'r3', measure: '合理安排卸车流程，降低空转时间，提升作业效率', measureGroup: 'm1' },
  { id: 4, company: '专煤公司', device: '卸车线', power: 1429.03, workload: 1818.92, unit: 0.79, lastUnit: 0.78, diff: 0.01, reason: '较同期等流程时间增加0.99分钟，有效作业时间增加1.64分钟', reasonGroup: 'r4', measure: '研究专用排水装置，减少皮带排水时间。', measureGroup: 'm2' },
  { id: 5, company: '专煤公司', device: '装船线', power: 2167.41, workload: 1846.91, unit: 1.17, lastUnit: 1.15, diff: 0.02, reason: '较同期等流程时间增加0.99分钟，有效作业时间增加1.64分钟', reasonGroup: 'r4', measure: '研究专用排水装置，减少皮带排水时间。', measureGroup: 'm2' },
  { id: 6, company: '专煤公司矿石码头', device: '卸船线', power: 2165.59, workload: 2278.83, unit: 0.95, lastUnit: 0.99, diff: -0.04, reason: '装船线万吨排水停时0.46小时，同比增加0.06小时，同时分层作业能耗384.6万度，同比增加150.8万度，因分层装船流程增加。', reasonGroup: 'r5', measure: '合理安排堆取料机作业配合，提升装车线作业效率。', measureGroup: 'm3' },
  { id: 7, company: '专煤公司矿石码头', device: '卸船线', power: 2476.33, workload: 2766.43, unit: 0.90, lastUnit: 0.93, diff: -0.03, reason: '装船线万吨排水停时0.46小时，同比增加0.06小时，同时分层作业能耗384.6万度，同比增加150.8万度，因分层装船流程增加。', reasonGroup: 'r5', measure: '合理安排堆取料机作业配合，提升装车线作业效率。', measureGroup: 'm3' },
  { id: 8, company: '矿石码头', device: '装车线', power: 345.80, workload: 311.35, unit: 1.11, lastUnit: 1.08, diff: 0.03, reason: '空一线、空二线作业效率均低于同期。', reasonGroup: 'r6', measure: '合理安排堆取料机作业配合，提升装车线作业效率。', measureGroup: 'm3' },
  { id: 9, company: '煤炭公司', device: '门机', power: 222.82, workload: 890.66, unit: 0.25, lastUnit: 0.26, diff: -0.01, reason: '', reasonGroup: 'r7', measure: '', measureGroup: 'm4' },
  { id: 10, company: '煤炭公司', device: '门机', power: 109.23, workload: 594.48, unit: 0.18, lastUnit: 0.19, diff: -0.01, reason: '', reasonGroup: 'r7', measure: '', measureGroup: 'm4' }
];

const COMPANIES = ['一公司', '二公司', '三公司', '专煤公司', '专煤公司矿石码头', '矿石码头', '煤炭公司'];

const month = ref('2026-06');
const cycle = ref('月');
const cycles = ['日', '月', '年'];
const company = ref('all');
const onlyOver = ref(false);
const sortDir = ref(0);
const refresh = ref(0);
const selectedId = ref<number | null>(null);
const toastText = ref('');
let toastTimer: number | undefined;

function toast(msg: string) {
  toastText.value = msg;
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toastText.value = ''; }, 1800);
}

function hash32(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

const isBase = computed(() => month.value === '2026-06' && cycle.value === '月' && refresh.value === 0);

function factor(key: string, amp = 0.05): number {
  if (isBase.value) return 1;
  const h = hash32(`${key}|${month.value}|${cycle.value}|${refresh.value}`);
  return 1 + ((h % 1000) / 1000 - 0.5) * 2 * amp;
}

const monthNum = computed(() => Number(month.value.slice(5)) || 6);
const curYear = computed(() => Number(month.value.slice(0, 4)) || 2026);
const lastYear = computed(() => curYear.value - 1);
const powerHead = computed(() => `1-${monthNum.value}月耗电（万度）`);

/** （二）用电情况总体分析：总量 / 主要作业单位，去年同期与本期同比 */
const bars = computed(() => {
  const f = (k: string) => factor(`bar-${k}`, 0.045);
  return [
    +(0.795 * f('total-last')).toFixed(3),
    +(0.847 * f('total-cur')).toFixed(3),
    +(0.771 * f('unit-last')).toFixed(3),
    +(0.822 * f('unit-cur')).toFixed(3)
  ];
});

const volume = computed(() => +(1785.41 * factor('volume', 0.04)).toFixed(2));
const volumeYoy = computed(() => +(64.48 * factor('volume-yoy', 0.08)).toFixed(2));

const conclusion = computed(() => {
  const b = bars.value;
  const d1 = +(b[1] - b[0]).toFixed(3);
  const d2 = +(b[3] - b[2]).toFixed(3);
  const word = (v: number) => (v >= 0 ? '增加' : '减少');
  const trend = (v: number) => (v >= 0 ? '增长' : '下降');
  return `${monthNum.value}月份，全港区（不含充电桩）用电量为${volume.value}万度，同比${word(volumeYoy.value)}${Math.abs(volumeYoy.value)}万度；电耗${b[1]}度/吨，同比${trend(d1)}${Math.abs(d1)}度/吨。各生产单位耗电${b[3]}度/吨，同比${word(d2)}${Math.abs(d2)}度/吨。`;
});

const rows = computed<DeviceRow[]>(() =>
  RAW_ROWS.map((r, i) => {
    const f = (k: string) => factor(`row-${i}-${k}`, 0.055);
    const power = +(r.power * f('p')).toFixed(2);
    const workload = +(r.workload * f('w')).toFixed(2);
    const lastUnit = +(r.lastUnit * f('lu')).toFixed(2);
    // 节超量保持原符号做小幅扰动，超耗/节约状态不随统计期微调翻转；单耗由同期单耗 + 节超量推导，保证自洽
    const jitter = isBase.value ? 1 : 0.9 + (hash32(`row-${i}-d|${month.value}|${cycle.value}|${refresh.value}`) % 25) / 100;
    const diff = +(r.diff * jitter).toFixed(2);
    const unit = isBase.value ? r.unit : +(lastUnit + diff).toFixed(2);
    return { ...r, power, workload, unit, lastUnit, diff };
  })
);

const overCount = computed(() => rows.value.filter(r => r.diff > 0).length);

const visibleRows = computed(() => {
  let list = rows.value.filter(r => company.value === 'all' || r.company === company.value);
  if (onlyOver.value) list = list.filter(r => r.diff > 0);
  if (sortDir.value !== 0) list = [...list].sort((a, b) => (a.diff - b.diff) * sortDir.value);
  return list;
});

function spansOf(list: DeviceRow[], key: keyof DeviceRow): number[] {
  const spans = new Array<number>(list.length).fill(0);
  let i = 0;
  while (i < list.length) {
    let j = i + 1;
    while (j < list.length && list[j][key] === list[i][key]) j++;
    spans[i] = j - i;
    i = j;
  }
  return spans;
}

const companySpans = computed(() => spansOf(visibleRows.value, 'company'));
const reasonSpans = computed(() => spansOf(visibleRows.value, 'reasonGroup'));
const measureSpans = computed(() => spansOf(visibleRows.value, 'measureGroup'));

const totalPower = computed(() => +visibleRows.value.reduce((s, r) => s + r.power, 0).toFixed(2));
const totalWorkload = computed(() => +visibleRows.value.reduce((s, r) => s + r.workload, 0).toFixed(2));
const avgUnit = computed(() => visibleRows.value.length ? +(visibleRows.value.reduce((s, r) => s + r.unit, 0) / visibleRows.value.length).toFixed(2) : 0);
const avgLast = computed(() => visibleRows.value.length ? +(visibleRows.value.reduce((s, r) => s + r.lastUnit, 0) / visibleRows.value.length).toFixed(2) : 0);
const sumDiff = computed(() => +visibleRows.value.reduce((s, r) => s + r.diff, 0).toFixed(2));

const selected = computed(() => visibleRows.value.find(r => r.id === selectedId.value) || null);

function setCycle(c: string) {
  if (c === cycle.value) refresh.value += 1;
  else cycle.value = c;
}

function doQuery() {
  refresh.value += 1;
  toast('已按当前统计期重新汇总');
}

function toggleSort() {
  sortDir.value = sortDir.value === 0 ? -1 : sortDir.value === -1 ? 1 : 0;
}

function doExport() {
  const head = ['公司', '作业设备/作业线', powerHead.value, '作业量', '单耗耗电', '同期单耗', '节超量', '原因分析', '控制措施'];
  const lines = visibleRows.value.map(r => [
    r.company, r.device, r.power, r.workload, r.unit, r.lastUnit, r.diff, r.reason, r.measure
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
  const csv = '\ufeff' + [head.join(','), ...lines].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `装卸设备用电情况_${month.value}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`已导出 ${visibleRows.value.length} 条记录`);
}

function doPrint() {
  toast('已调起打印');
  try { window.setTimeout(() => window.print(), 60); } catch (e) { /* 打印由浏览器接管 */ }
}

// ---------- 同比柱状图 ----------
const chartEl = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;
let ro: ResizeObserver | null = null;

function cyanGradient() {
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: '#3f9fc9' },
    { offset: 1, color: '#d3ecf5' }
  ]);
}
function orangeGradient() {
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: '#f5911e' },
    { offset: 1, color: '#ffe0b2' }
  ]);
}

function renderChart() {
  if (!chart || !chartEl.value) return;
  const v = bars.value;
  chart.setOption({
    backgroundColor: 'transparent',
    animationDuration: 320,
    grid: { left: 66, right: 22, top: 22, bottom: 12 },
    tooltip: {
      trigger: 'item',
      backgroundColor: '#ffffff',
      borderColor: '#9dbbe0',
      textStyle: { color: '#20365c', fontSize: 12 },
      formatter: (p: any) => `${p.name}<br/>单耗 <b>${Number(p.value).toFixed(3)}</b> 度/吨`
    },
    xAxis: {
      type: 'category',
      data: [`${lastYear.value}年${monthNum.value}月`, `${curYear.value}年${monthNum.value}月`, `${lastYear.value}年${monthNum.value}月`, `${curYear.value}年${monthNum.value}月`],
      axisLine: { lineStyle: { color: '#b9c9dd' } },
      axisTick: { show: false },
      axisLabel: { show: false }
    },
    yAxis: {
      type: 'value',
      min: 0.72,
      max: 0.86,
      interval: 0.02,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#5b6f8c', fontSize: 11, formatter: (x: number) => x.toFixed(3) },
      splitLine: { lineStyle: { color: '#dce6f2', width: 1 } }
    },
    series: [{
      type: 'bar',
      barWidth: 46,
      data: [
        { value: v[0], itemStyle: { color: cyanGradient() } },
        { value: v[1], itemStyle: { color: orangeGradient() } },
        { value: v[2], itemStyle: { color: cyanGradient() } },
        { value: v[3], itemStyle: { color: orangeGradient() } }
      ],
      label: { show: true, position: 'top', color: '#1f2f4a', fontSize: 13, fontWeight: 600, formatter: (p: any) => Number(p.value).toFixed(3) }
    }]
  }, true);
}

onMounted(async () => {
  await nextTick();
  if (chartEl.value) {
    chart = echarts.init(chartEl.value);
    renderChart();
    ro = new ResizeObserver(() => chart?.resize());
    ro.observe(chartEl.value);
  }
});

watch([bars, month, cycle, refresh], async () => {
  await nextTick();
  renderChart();
});

onBeforeUnmount(() => {
  if (ro) ro.disconnect();
  if (chart) chart.dispose();
  if (toastTimer) window.clearTimeout(toastTimer);
});

const fmt = (v: number) => v.toFixed(2);
</script>

<template>
  <div class="ec-page" :data-page-title="title">
    <!-- 页头 -->
    <div class="ec-head">
      <div class="ec-crumb">
        <span>{{ moduleTitle }}</span>
        <span class="ec-sep">/</span>
        <span class="ec-cur">{{ title }}</span>
      </div>
      <div class="ec-chapter">二、能源消耗管控</div>
    </div>

    <!-- 工具条 -->
    <div class="ec-toolbar">
      <label class="ec-field">
        <span class="ec-label">统计期</span>
        <input v-model="month" class="ec-input ec-month" type="month" />
      </label>
      <div class="ec-field ec-cycle">
        <span class="ec-label">对比粒度</span>
        <button
          v-for="c in cycles"
          :key="c"
          class="n-radio-button ec-cycle-btn"
          :class="{ 'is-active': cycle === c }"
          type="button"
          @click="setCycle(c)"
        >{{ c }}</button>
      </div>
      <label class="ec-field">
        <span class="ec-label">公司</span>
        <select v-model="company" class="ec-input ec-select">
          <option value="all">全部公司</option>
          <option v-for="c in COMPANIES" :key="c" :value="c">{{ c }}</option>
        </select>
      </label>
      <label class="ec-check">
        <input v-model="onlyOver" type="checkbox" />
        <span>只看超耗</span>
      </label>
      <div class="ec-actions">
        <button class="ec-btn is-primary" type="button" @click="doQuery">查询</button>
        <button class="ec-btn" type="button" @click="doExport">导出</button>
        <button class="ec-btn" type="button" @click="doPrint">打印</button>
      </div>
      <div class="ec-scope">{{ curYear }}年{{ monthNum }}月 · 共 {{ visibleRows.length }} 条 · 超耗 {{ overCount }} 条</div>
    </div>

    <!-- KPI -->
    <div class="ec-kpis">
      <div class="ec-kpi">
        <div class="ec-kpi-label">全港区用电量</div>
        <div class="ec-kpi-value biz-kpi-value">{{ volume }}<small>万度</small></div>
        <div class="ec-kpi-sub">同比 {{ volumeYoy >= 0 ? '+' : '' }}{{ volumeYoy }} 万度</div>
      </div>
      <div class="ec-kpi">
        <div class="ec-kpi-label">全港区电耗</div>
        <div class="ec-kpi-value biz-kpi-value">{{ bars[1] }}<small>度/吨</small></div>
        <div class="ec-kpi-sub">总量口径</div>
      </div>
      <div class="ec-kpi">
        <div class="ec-kpi-label">主要作业单位电耗</div>
        <div class="ec-kpi-value biz-kpi-value">{{ bars[3] }}<small>度/吨</small></div>
        <div class="ec-kpi-sub">生产单位口径</div>
      </div>
      <div class="ec-kpi">
        <div class="ec-kpi-label">超耗作业线</div>
        <div class="ec-kpi-value biz-kpi-value">{{ overCount }}<small>条</small></div>
        <div class="ec-kpi-sub">节超量大于 0</div>
      </div>
    </div>

    <!-- （二）用电情况总体分析 -->
    <section class="ec-section">
      <div class="ec-section-head">
        <h2 class="ec-section-title">（二）用电情况总体分析</h2>
        <div class="ec-legend">
          <span class="ec-legend-item"><i class="ec-dot is-cyan"></i>{{ lastYear }}年{{ monthNum }}月</span>
          <span class="ec-legend-item"><i class="ec-dot is-orange"></i>{{ curYear }}年{{ monthNum }}月</span>
        </div>
      </div>
      <div class="ec-card ec-chart-card">
        <div ref="chartEl" class="biz-chart ec-chart"></div>
        <div class="ec-groupbar">
          <div class="ec-group">
            <span class="ec-group-year">{{ lastYear }}年{{ monthNum }}月</span>
            <span class="ec-group-year">{{ curYear }}年{{ monthNum }}月</span>
          </div>
          <div class="ec-group">
            <span class="ec-group-year">{{ lastYear }}年{{ monthNum }}月</span>
            <span class="ec-group-year">{{ curYear }}年{{ monthNum }}月</span>
          </div>
        </div>
        <div class="ec-groupnames">
          <span>总量</span>
          <span>主要作业单位</span>
        </div>
        <p class="ec-conclusion">{{ conclusion }}</p>
      </div>
    </section>

    <!-- （三）装卸设备用电情况 -->
    <section class="ec-section">
      <div class="ec-section-head">
        <h2 class="ec-section-title">（三）装卸设备用电情况</h2>
        <div class="ec-section-tip">点击行查看原因与控制措施 · 点击「节超量」排序</div>
      </div>
      <div class="ec-card ec-table-card">
        <div class="ec-tablewrap">
          <table class="ec-table">
            <thead>
              <tr>
                <th class="ec-th-company">公司</th>
                <th class="ec-th-device">作业设备/作业线</th>
                <th>{{ powerHead }}</th>
                <th>作业量</th>
                <th>单耗耗电</th>
                <th>同期单耗</th>
                <th class="ec-th-sort" @click="toggleSort">节超量<span class="ec-sort">{{ sortDir === -1 ? '↓' : sortDir === 1 ? '↑' : '↕' }}</span></th>
                <th class="ec-th-reason">原因分析</th>
                <th class="ec-th-measure">控制措施</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="(r, i) in visibleRows"
                :key="r.id"
                class="n-data-table-tr ec-row"
                :class="{ 'is-selected': selectedId === r.id, 'is-over': r.diff > 0 }"
                @click="selectedId = r.id"
              >
                <td v-if="companySpans[i] > 0" class="ec-company" :rowspan="companySpans[i]">{{ r.company }}</td>
                <td class="ec-device">{{ r.device }}</td>
                <td class="ec-num" :class="{ 'ec-up': r.diff > 0 }">{{ fmt(r.power) }}</td>
                <td class="ec-num">{{ fmt(r.workload) }}</td>
                <td class="ec-num" :class="{ 'ec-up': r.diff > 0 }">{{ fmt(r.unit) }}</td>
                <td class="ec-num">{{ fmt(r.lastUnit) }}</td>
                <td class="ec-num ec-diff" :class="r.diff > 0 ? 'ec-up' : 'ec-down'">{{ r.diff > 0 ? '+' : '' }}{{ fmt(r.diff) }}</td>
                <td v-if="reasonSpans[i] > 0" class="ec-reason" :rowspan="reasonSpans[i]">{{ r.reason }}</td>
                <td v-if="measureSpans[i] > 0" class="ec-measure" :rowspan="measureSpans[i]">{{ r.measure }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td class="ec-total-label" colspan="2">合计 / 平均</td>
                <td class="ec-num">{{ fmt(totalPower) }}</td>
                <td class="ec-num">{{ fmt(totalWorkload) }}</td>
                <td class="ec-num">{{ fmt(avgUnit) }}</td>
                <td class="ec-num">{{ fmt(avgLast) }}</td>
                <td class="ec-num" :class="sumDiff > 0 ? 'ec-up' : 'ec-down'">{{ sumDiff > 0 ? '+' : '' }}{{ fmt(sumDiff) }}</td>
                <td colspan="2" class="ec-total-note">超耗 {{ visibleRows.filter(r => r.diff > 0).length }} 条 · 节约 {{ visibleRows.filter(r => r.diff < 0).length }} 条</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div v-if="selected" class="ec-detail">
          <span class="ec-detail-tag">{{ selected.company }} · {{ selected.device }}</span>
          <span class="ec-detail-item"><b>原因分析：</b>{{ selected.reason || '本期无异常' }}</span>
          <span class="ec-detail-item"><b>控制措施：</b>{{ selected.measure || '保持现有作业组织' }}</span>
          <button class="ec-detail-close" type="button" @click="selectedId = null">关闭</button>
        </div>
      </div>
    </section>

    <div class="ec-foot">管理提升<span>·</span>服务生产<span>·</span>引领创新</div>
    <div v-if="toastText" class="ec-toast">{{ toastText }}</div>
  </div>
</template>

<style scoped>
.ec-page {
  position: relative;
  height: calc(100vh - 168px);
  min-height: 620px;
  overflow-y: auto;
  padding: 16px 18px 20px;
  background: #0d1b2e;
  color: #dbe7ff;
  font-size: 13px;
}
.ec-head {
  display: flex;
  align-items: center;
  gap: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #20365c;
}
.ec-crumb { display: flex; align-items: center; gap: 8px; color: #8ea6cc; font-size: 12px; }
.ec-sep { opacity: 0.45; }
.ec-cur { color: #4da3ff; font-size: 17px; font-weight: 600; }
.ec-chapter { margin-left: auto; color: #6f8db8; font-size: 12px; letter-spacing: 1px; }

.ec-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 14px;
  margin: 14px 0;
  background: #132441;
  border: 1px solid #20365c;
  border-radius: 6px;
}
.ec-field { display: flex; align-items: center; gap: 7px; }
.ec-label { color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.ec-input {
  height: 28px;
  padding: 0 8px;
  color: #dbe7ff;
  background: #0f2039;
  border: 1px solid #2c4d86;
  border-radius: 4px;
  outline: none;
  font-size: 12px;
  color-scheme: dark;
}
.ec-input:focus { border-color: #3b9dff; }
.ec-month { width: 146px; }
.ec-select { width: 150px; }
.ec-cycle { gap: 0; }
.ec-cycle .ec-label { margin-right: 6px; }
.ec-cycle-btn {
  height: 28px;
  min-width: 36px;
  padding: 0 12px;
  border: 1px solid #2c4d86;
  border-right: 0;
  background: #0f2039;
  color: #9db2d2;
  font-size: 12px;
  cursor: pointer;
}
.ec-cycle-btn:last-child { border-right: 1px solid #2c4d86; border-radius: 0 4px 4px 0; }
.ec-cycle-btn:first-of-type { border-radius: 4px 0 0 4px; }
.ec-cycle-btn:hover { color: #dbe7ff; border-color: #3b9dff; }
.ec-cycle-btn.is-active { background: #2f6bff; color: #fff; border-color: #2f6bff; }
.ec-check { display: flex; align-items: center; gap: 6px; color: #b9cbe6; font-size: 12px; cursor: pointer; }
.ec-check input { accent-color: #2f6bff; }
.ec-actions { display: flex; gap: 8px; }
.ec-btn {
  height: 28px;
  padding: 0 14px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
}
.ec-btn:hover { border-color: #3b9dff; color: #fff; }
.ec-btn.is-primary { background: #2f6bff; border-color: #2f6bff; color: #fff; }
.ec-btn.is-primary:hover { background: #3b9dff; }
.ec-scope { margin-left: auto; color: #6f8db8; font-size: 12px; white-space: nowrap; }

.ec-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px; }
.ec-kpi {
  padding: 12px 16px;
  background: #132441;
  border: 1px solid #20365c;
  border-left: 3px solid #2f6bff;
  border-radius: 6px;
}
.ec-kpi-label { color: #8ea6cc; font-size: 12px; }
.ec-kpi-value { margin-top: 6px; color: #7dc0ff; font-size: 25px; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1.2; }
.ec-kpi-value small { margin-left: 6px; color: #8ea6cc; font-size: 12px; font-weight: 400; }
.ec-kpi-sub { margin-top: 4px; color: #6f8db8; font-size: 11px; }

.ec-section { margin-bottom: 18px; }
.ec-section-head { display: flex; align-items: center; gap: 14px; padding-bottom: 9px; }
.ec-section-title { margin: 0; color: #4da3ff; font-size: 16px; font-weight: 600; }
.ec-legend { display: flex; gap: 14px; margin-left: auto; color: #b9cbe6; font-size: 12px; }
.ec-legend-item { display: flex; align-items: center; gap: 6px; }
.ec-dot { width: 11px; height: 11px; border-radius: 2px; display: inline-block; }
.ec-dot.is-cyan { background: linear-gradient(#3f9fc9, #d3ecf5); }
.ec-dot.is-orange { background: linear-gradient(#f5911e, #ffe0b2); }
.ec-section-tip { margin-left: auto; color: #6f8db8; font-size: 11px; }

.ec-card { background: #f4f8fe; border: 1px solid #2c4d86; border-radius: 6px; color: #1f2f4a; }
.ec-chart-card { padding: 10px 16px 12px; }
.ec-chart { height: 258px; width: 100%; }
.ec-groupbar { display: flex; margin-left: 66px; margin-right: 22px; border: 1px solid #8fa5bf; border-bottom: 0; }
.ec-group { flex: 1; display: flex; min-width: 0; }
.ec-group + .ec-group { border-left: 1px solid #8fa5bf; }
.ec-group-year { flex: 1; text-align: center; padding: 6px 0; font-size: 12px; color: #1f2f4a; white-space: nowrap; }
.ec-group-year + .ec-group-year { border-left: 1px solid #cbd8e8; }
.ec-groupnames { display: flex; margin-left: 66px; margin-right: 22px; border: 1px solid #8fa5bf; border-top: 0; }
.ec-groupnames span { flex: 1; text-align: center; padding: 5px 0 6px; font-size: 13px; color: #1f2f4a; }
.ec-groupnames span + span { border-left: 1px solid #8fa5bf; }
.ec-conclusion { margin: 12px 2px 2px; color: #1f2f4a; font-size: 13px; line-height: 1.85; }

.ec-table-card { overflow: hidden; }
.ec-tablewrap { overflow-x: auto; }
.ec-table { width: 100%; border-collapse: collapse; font-size: 12px; color: #1f2f4a; }
.ec-table thead th {
  padding: 9px 8px;
  background: #2f6bff;
  color: #fff;
  font-weight: 500;
  text-align: center;
  white-space: nowrap;
  border: 1px solid #5b8cf0;
}
.ec-th-company { min-width: 92px; }
.ec-th-device { min-width: 104px; }
.ec-th-reason { min-width: 250px; }
.ec-th-measure { min-width: 190px; }
.ec-th-sort { cursor: pointer; user-select: none; }
.ec-th-sort:hover { background: #2455d6; }
.ec-sort { margin-left: 5px; opacity: 0.8; }
.ec-table tbody td {
  padding: 7px 8px;
  text-align: center;
  border: 1px solid #c9d7e9;
  vertical-align: middle;
  background: #ffffff;
}
.ec-table tbody tr:nth-child(even) td { background: #f7faff; }
.ec-table tbody tr.ec-row { cursor: pointer; }
.ec-table tbody tr.ec-row:hover td { background: #e8f2ff; }
.ec-table tbody tr.is-selected td { background: #dcecff; box-shadow: inset 0 0 0 1px #7fb2ff; }
.ec-company { font-weight: 600; color: #17365f; white-space: nowrap; }
.ec-device { white-space: nowrap; }
.ec-num { font-variant-numeric: tabular-nums; white-space: nowrap; }
.ec-up { color: #d0362c !important; font-weight: 600; }
.ec-down { color: #14875c !important; }
.ec-diff { font-weight: 600; }
.ec-reason, .ec-measure { color: #c22f26; text-align: left !important; line-height: 1.7; font-size: 12px; }
.ec-table tfoot td {
  padding: 8px;
  text-align: center;
  background: #e4eefc;
  color: #17365f;
  font-weight: 600;
  border: 1px solid #c9d7e9;
  font-variant-numeric: tabular-nums;
}
.ec-total-note { font-weight: 400; color: #4b6488; text-align: left !important; }
.ec-detail {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding: 10px 14px;
  background: #eaf2ff;
  border-top: 1px solid #c9d7e9;
  color: #1f2f4a;
  font-size: 12px;
}
.ec-detail-tag { padding: 3px 9px; background: #2f6bff; color: #fff; border-radius: 3px; white-space: nowrap; }
.ec-detail-item { line-height: 1.6; }
.ec-detail-item b { color: #17365f; }
.ec-detail-close { margin-left: auto; border: 0; background: transparent; color: #4b6488; cursor: pointer; font-size: 12px; }
.ec-detail-close:hover { color: #d0362c; }

.ec-foot {
  padding: 12px 0 4px;
  text-align: right;
  color: #6f8db8;
  font-size: 12px;
  letter-spacing: 2px;
}
.ec-foot span { margin: 0 8px; opacity: 0.6; }
.ec-toast {
  position: absolute;
  right: 24px;
  top: 12px;
  z-index: 5;
  padding: 8px 16px;
  background: #132441;
  border: 1px solid #3b9dff;
  border-radius: 4px;
  color: #7fd4ff;
  font-size: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
</style>
