<script setup lang="ts">
/**
 * 能源采集 —— 原系统「用电分析」页版式还原
 * ------------------------------------------------------------------
 * 版式、控件、图例、图表配色与下载/打印交互均还原自原始项目
 * E:/otherProject/energy/test/src/components/analysisPage.vue，
 * 数据来自 src/data/collection-legacy.ts（原系统截图 + 既有业务层口径）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import * as echarts from 'echarts';
import {
  LEGACY_AREAS,
  LEGACY_CHART_COLORS,
  LEGACY_DRILL,
  LEGACY_PIE_COLORS,
  MEDIA,
  MEDIA_ORDER,
  buildLegacyModel,
  type LegacyPeriod,
  type LegacyRow,
  type LegacySlice,
  type MediumKey
} from '@/data/collection-legacy';

defineOptions({ name: 'CollectionLegacyPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  desc: string;
  moduleTitle: string;
  /** 能耗分析·能源占比：水/电/油/气在同一页面内切换，不跳转路由 */
  standalone?: boolean;
}>();

const router = useRouter();

/** 合并页的当前介质由页内 Tab 维护；独立页仍按路由 pageKey 推导 */
const innerMedium = ref<MediumKey>('electric');
const medium = computed<MediumKey>(() => {
  if (props.standalone) return innerMedium.value;
  const key = props.pageKey.replace('collection_', '');
  return (MEDIA_ORDER as string[]).includes(key) ? (key as MediumKey) : 'electric';
});

const period = ref<LegacyPeriod>('month');
const PERIODS: LegacyPeriod[] = ['day', 'month', 'year'];
const periodLabels: Record<LegacyPeriod, string> = { day: '日', month: '月', year: '年' };
const area = ref(LEGACY_AREAS[0]);
const dateText = ref('2020-10');
const drill = ref<string | null>(null);
const refreshKey = ref(0);
const toast = ref('');

const model = computed(() => buildLegacyModel(medium.value, period.value));
const meta = computed(() => model.value.meta);

const pieItems = computed<LegacySlice[]>(() => {
  if (!drill.value) return model.value.pie;
  const children = LEGACY_DRILL[drill.value] || [];
  const total = children.reduce((s, i) => s + i.value, 0) || 1;
  return children.map(i => ({ ...i, value: Math.round((i.value / total) * 10000) / 100 }));
});

const rows = computed<LegacyRow[]>(() => model.value.rows);

function fmt(v: number): string {
  if (!Number.isFinite(v)) return '-';
  return v.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
}

function pct(v: number): string {
  return `${Number(v || 0).toFixed(2)}`;
}

function colorOf(i: number): string {
  return LEGACY_PIE_COLORS[i % LEGACY_PIE_COLORS.length];
}

function switchMedium(m: MediumKey) {
  if (m === medium.value) return;
  drill.value = null;
  if (props.standalone) {
    innerMedium.value = m;
    return;
  }
  router.push({ name: `collection_${m}` });
}

function setPeriod(p: LegacyPeriod) {
  period.value = p;
  dateText.value = p === 'day' ? '2020-10-07' : p === 'year' ? '2020' : '2020-10';
}

function clearDrill() {
  drill.value = null;
}

function refresh() {
  refreshKey.value += 1;
  toast.value = '已按当前条件更新';
  window.setTimeout(() => (toast.value = ''), 1800);
}

function showToast(text: string) {
  toast.value = text;
  window.setTimeout(() => (toast.value = ''), 1800);
}

// ---------- ECharts ----------
const pieEl = ref<HTMLElement | null>(null);
const barEl = ref<HTMLElement | null>(null);
const lineEl = ref<HTMLElement | null>(null);
let instances: echarts.ECharts[] = [];
let ro: ResizeObserver | null = null;

const axisText = { color: '#c8d6ea', fontSize: 11 };

function pieOption(): any {
  return {
    backgroundColor: 'transparent',
    color: LEGACY_PIE_COLORS,
    tooltip: {
      trigger: 'item',
      formatter: '{b} : {c} ({d}%)',
      backgroundColor: '#16283f',
      borderColor: '#2c4669',
      textStyle: { color: '#dce9fb', fontSize: 12 }
    },
    series: [
      {
        type: 'pie',
        radius: ['50%', '70%'],
        center: ['32%', '50%'],
        avoidLabelOverlap: false,
        label: { show: false },
        labelLine: { show: false },
        emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold', color: '#fff' } },
        data: pieItems.value.map(i => ({ name: i.name, value: i.value, childLen: i.childLen }))
      }
    ]
  };
}

function barOption(): any {
  const C = LEGACY_CHART_COLORS;
  const gradient = (top: string, bottom: string) => ({
    type: 'linear',
    x: 0,
    y: 0,
    x2: 0,
    y2: 1,
    colorStops: [
      { offset: 0, color: top },
      { offset: 1, color: bottom }
    ]
  });
  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#16283f',
      borderColor: '#2c4669',
      textStyle: { color: '#dce9fb', fontSize: 12 }
    },
    legend: {
      top: 6,
      icon: 'circle',
      data: [meta.value.nowLabel, meta.value.lastLabel],
      textStyle: { color: '#fff', fontSize: 11 }
    },
    grid: { left: 62, right: 20, top: 42, bottom: 32 },
    xAxis: {
      type: 'category',
      boundaryGap: true,
      data: model.value.categories,
      axisLine: { lineStyle: { color: '#2c4669' } },
      axisTick: { show: false },
      axisLabel: { ...axisText, interval: model.value.categories.length > 16 ? 1 : 0 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: axisText,
      splitLine: { show: true, lineStyle: { width: 1, color: C.splitLine } }
    },
    dataZoom: [{ type: 'inside' }],
    series: [
      {
        name: meta.value.nowLabel,
        type: 'bar',
        barWidth: 8,
        itemStyle: { color: gradient(C.nowBarTop, C.nowBarBottom), borderRadius: [5, 5, 0, 0] },
        data: model.value.now,
        animation: false
      },
      {
        name: meta.value.lastLabel,
        type: 'bar',
        barWidth: 8,
        barCategoryGap: '10%',
        itemStyle: { color: gradient(C.lastBarTop, C.lastBarBottom), borderRadius: [5, 5, 0, 0] },
        data: model.value.last
      }
    ]
  };
}

function lineOption(): any {
  const C = LEGACY_CHART_COLORS;
  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#16283f',
      borderColor: '#2c4669',
      textStyle: { color: '#dce9fb', fontSize: 12 }
    },
    legend: {
      top: 6,
      icon: 'circle',
      data: [meta.value.nowLabel, meta.value.lastLabel],
      textStyle: { color: '#fff', fontSize: 11 }
    },
    grid: { left: 62, right: 20, top: 42, bottom: 32 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: model.value.categories,
      axisLine: { lineStyle: { color: '#2c4669' } },
      axisTick: { show: false },
      axisLabel: { ...axisText, interval: model.value.categories.length > 16 ? 1 : 0 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...axisText, color: '#ccc' },
      splitLine: { show: true, lineStyle: { width: 1, color: C.splitLine } }
    },
    series: [
      {
        name: meta.value.nowLabel,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        itemStyle: { color: C.nowLine },
        lineStyle: { color: C.nowLine, width: 2 },
        data: model.value.now
      },
      {
        name: meta.value.lastLabel,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        itemStyle: { color: C.lastLine },
        lineStyle: { color: C.lastLine, width: 2 },
        data: model.value.last
      }
    ]
  };
}

function renderCharts() {
  instances.forEach(c => c.dispose());
  instances = [];
  const pairs: Array<[HTMLElement | null, () => any]> = [
    [pieEl.value, pieOption],
    [barEl.value, barOption],
    [lineEl.value, lineOption]
  ];
  pairs.forEach(([el, option]) => {
    if (!el) return;
    const c = echarts.init(el, undefined, { renderer: 'canvas' });
    c.setOption(option(), true);
    instances.push(c);
  });
  const pie = instances[0];
  if (pie) {
    pie.off('click');
    pie.on('click', (params: any) => {
      const name = String(params.name || '');
      if (drill.value) {
        showToast('没有更多数据了哦');
        return;
      }
      if (LEGACY_DRILL[name]) {
        drill.value = name;
        showToast(`已下钻：${name}`);
      } else {
        showToast('没有更多数据了哦');
      }
    });
  }
}

const resize = () => instances.forEach(c => c.resize());

onMounted(() => {
  nextTick(renderCharts);
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(resize);
    [pieEl.value, barEl.value, lineEl.value].forEach(el => el && ro!.observe(el));
  }
  window.addEventListener('resize', resize);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize);
  ro?.disconnect();
  instances.forEach(c => c.dispose());
  instances = [];
});

watch([model, pieItems, refreshKey, () => props.pageKey], () => nextTick(renderCharts));

// ---------- 下载 / 打印 ----------
function saveBlob(content: BlobPart, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadChart(index: number, title: string) {
  const chart = instances[index];
  if (!chart) return;
  const url = chart.getDataURL({ type: 'png', pixelRatio: 2, backgroundColor: '#0d1b2e' });
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title}-${meta.value.tab}-${dateText.value}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast(`${title} 已导出`);
}

function downloadTable() {
  const header = ['类型', meta.value.amountLabel, '占比(%)', meta.value.prevLabel, '环比(%)'];
  const lines = [
    header.join(','),
    ...rows.value.map(r =>
      [r.name, fmt(r.current), pct(r.ratio), fmt(r.previous), pct(r.chain)].join(',')
    )
  ];
  saveBlob(`\ufeff${lines.join('\r\n')}`, `${meta.value.tab}-明细表-${dateText.value}.csv`, 'text/csv;charset=utf-8');
  showToast('明细表已导出 CSV');
}

function printPage() {
  window.print();
}
</script>

<template>
  <div class="legacy">
    <!-- 原版顶部介质切换 -->
    <div class="legacy-tabs">
      <button
        v-for="m in MEDIA_ORDER"
        :key="m"
        type="button"
        :class="['legacy-tab', { 'is-active': m === medium }]"
        @click="switchMedium(m)"
      >
        {{ MEDIA[m].tab }}
      </button>
      <span class="legacy-page-title">{{ standalone ? MEDIA[medium].tab : title }}</span>
    </div>

    <!-- 原版筛选栏：区域 / 选择时间 / 选择日期 / 查询 -->
    <div class="legacy-toolbar">
      <label class="legacy-field">
        <span>区域：</span>
        <select v-model="area" class="legacy-select">
          <option v-for="a in LEGACY_AREAS" :key="a" :value="a">{{ a }}</option>
        </select>
      </label>
      <div class="legacy-field">
        <span>选择时间：</span>
        <div class="legacy-segment">
          <button
            v-for="p in PERIODS"
            :key="p"
            type="button"
            :class="['legacy-segment-btn', { 'is-active': period === p }]"
            @click="setPeriod(p)"
          >
            {{ periodLabels[p] }}
          </button>
        </div>
      </div>
      <label class="legacy-field">
        <span>选择日期：</span>
        <input v-model="dateText" class="legacy-input" type="text" />
      </label>
      <button type="button" class="legacy-query" @click="refresh">查询</button>
      <span v-if="toast" class="legacy-toast">{{ toast }}</span>
    </div>

    <!-- 第一行：总能耗饼图 + 明细表 -->
    <div class="legacy-row legacy-row--top">
      <section class="legacy-panel legacy-panel--pie">
        <header class="legacy-panel-head">
          <span class="legacy-title">总能耗</span>
          <span v-if="drill" class="legacy-drill-tag">已下钻：{{ drill }}</span>
          <div class="legacy-tools">
            <button v-if="drill" type="button" @click="clearDrill">返回上级</button>
            <button type="button" @click="downloadChart(0, '总能耗')">下载</button>
            <button type="button" @click="printPage">打印</button>
          </div>
        </header>
        <div class="legacy-pie-body">
          <div ref="pieEl" class="legacy-chart legacy-chart--pie biz-chart"></div>
          <ul class="legacy-legend">
            <li v-for="(s, i) in pieItems" :key="s.name">
              <i :style="{ backgroundColor: colorOf(i) }"></i>
              <span>{{ s.name }}({{ pct(s.value) }}%)</span>
            </li>
          </ul>
        </div>
        <div class="legacy-note">*点击饼图，可查看对应下级分类详情</div>
      </section>

      <section class="legacy-panel legacy-panel--table">
        <header class="legacy-panel-head legacy-panel-head--right">
          <div class="legacy-tools">
            <button type="button" @click="downloadTable">下载</button>
            <button type="button" @click="printPage">打印</button>
          </div>
        </header>
        <table class="legacy-table">
          <thead>
            <tr>
              <th>类型</th>
              <th>{{ meta.amountLabel }}</th>
              <th>占比(%)</th>
              <th>{{ meta.prevLabel }}</th>
              <th>环比(%)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in rows" :key="r.name">
              <td>{{ r.name }}</td>
              <td>{{ fmt(r.current) }}</td>
              <td>{{ pct(r.ratio) }}</td>
              <td>{{ fmt(r.previous) }}</td>
              <td>{{ pct(r.chain) }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>

    <!-- 第二行：能耗同比柱状图 + 曲线图 -->
    <div class="legacy-row">
      <section class="legacy-panel">
        <header class="legacy-panel-head">
          <span class="legacy-title">能耗同比</span>
          <span class="legacy-unit">({{ meta.unit }})</span>
          <div class="legacy-tools">
            <button type="button" @click="downloadChart(1, '能耗同比柱状图')">下载</button>
            <button type="button" @click="printPage">打印</button>
          </div>
        </header>
        <div ref="barEl" class="legacy-chart biz-chart"></div>
      </section>

      <section class="legacy-panel">
        <header class="legacy-panel-head">
          <span class="legacy-title">能耗同比</span>
          <span class="legacy-unit">({{ meta.unit }})</span>
          <div class="legacy-tools">
            <button type="button" @click="downloadChart(2, '能耗同比曲线')">下载</button>
            <button type="button" @click="printPage">打印</button>
          </div>
        </header>
        <div ref="lineEl" class="legacy-chart biz-chart"></div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.legacy {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #dce9fb;
  font-size: 13px;
}

.legacy-tabs {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.legacy-tab {
  min-width: 84px;
  padding: 6px 14px;
  border: 1px solid #24406b;
  border-radius: 4px;
  background: #10233d;
  color: #9fb6d4;
  font-size: 13px;
  cursor: pointer;
}
.legacy-tab:hover { border-color: #3b9dff; color: #fff; }
.legacy-tab.is-active {
  background: #2f6bff;
  border-color: #2f6bff;
  color: #fff;
  font-weight: 600;
}
.legacy-page-title {
  margin-left: auto;
  color: #8ea6c6;
  font-size: 13px;
}

.legacy-toolbar {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding: 10px 14px;
  border: 1px solid #1b2c4a;
  border-radius: 6px;
  background: #0f1f36;
}
.legacy-field {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #9fb6d4;
}
.legacy-select,
.legacy-input {
  height: 30px;
  min-width: 150px;
  padding: 0 10px;
  border: 1px solid #2a4a78;
  border-radius: 4px;
  background: #0b1a2f;
  color: #dce9fb;
  font-size: 13px;
  outline: none;
}
.legacy-select:focus,
.legacy-input:focus { border-color: #3b9dff; }
.legacy-segment {
  display: flex;
  border: 1px solid #2a4a78;
  border-radius: 4px;
  overflow: hidden;
}
.legacy-segment-btn {
  padding: 6px 14px;
  border: 0;
  background: #0b1a2f;
  color: #9fb6d4;
  cursor: pointer;
}
.legacy-segment-btn + .legacy-segment-btn { border-left: 1px solid #2a4a78; }
.legacy-segment-btn.is-active { background: #2f6bff; color: #fff; }
.legacy-query {
  padding: 7px 20px;
  border: 0;
  border-radius: 4px;
  background: #2f6bff;
  color: #fff;
  cursor: pointer;
}
.legacy-query:hover { background: #3b9dff; }
.legacy-toast { color: #3ce0b0; font-size: 12px; }

.legacy-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.legacy-row--top { grid-template-columns: 38fr 62fr; }

.legacy-panel {
  border: 1px solid #1b2c4a;
  border-radius: 6px;
  background: #0d1b2e;
  padding: 10px 12px 12px;
  min-width: 0;
}
.legacy-panel-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 28px;
  margin-bottom: 8px;
}
.legacy-panel-head--right { justify-content: flex-end; }
.legacy-title { color: #eaf3ff; font-size: 14px; font-weight: 600; }
.legacy-unit { color: #8ea6c6; font-size: 12px; }
.legacy-drill-tag { color: #3b9dff; font-size: 12px; }
.legacy-tools { margin-left: auto; display: flex; gap: 8px; }
.legacy-tools button {
  padding: 4px 12px;
  border: 1px solid #2a4a78;
  border-radius: 4px;
  background: #142844;
  color: #cfe0f7;
  font-size: 12px;
  cursor: pointer;
}
.legacy-tools button:hover { border-color: #3b9dff; color: #fff; }

.legacy-pie-body { display: flex; align-items: stretch; gap: 8px; }
.legacy-chart { width: 100%; height: 260px; }
.legacy-chart--pie { flex: 1 1 58%; height: 250px; min-width: 0; }
.legacy-legend {
  flex: 1 1 42%;
  margin: 0;
  padding: 4px 0;
  list-style: none;
  overflow-y: auto;
  max-height: 250px;
}
.legacy-legend li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px 2px;
  line-height: 1.35;
  color: #c8d6ea;
  font-size: 11px;
  white-space: nowrap;
}
.legacy-legend i {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
}
.legacy-note {
  margin-top: 6px;
  color: #7f96b5;
  font-size: 11px;
}

.legacy-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.legacy-table th {
  padding: 9px 8px;
  background: #376cf2;
  color: #fff;
  font-weight: 600;
  text-align: center;
  white-space: nowrap;
}
.legacy-table td {
  padding: 8px;
  border-bottom: 1px solid #1b2c4a;
  color: #c8d6ea;
  text-align: center;
}
.legacy-table tbody tr:nth-child(even) { background: rgba(30, 55, 92, 0.35); }
.legacy-table tbody tr:hover { background: rgba(59, 157, 255, 0.12); }

.legacy-footnote {
  margin: 0;
  padding: 8px 12px;
  border-left: 3px solid #2f6bff;
  background: #10233d;
  color: #8ea6c6;
  font-size: 12px;
  line-height: 1.7;
}

@media (max-width: 1100px) {
  .legacy-row,
  .legacy-row--top { grid-template-columns: 1fr; }
}
@media print {
  .legacy-tabs,
  .legacy-toolbar,
  .legacy-tools { display: none; }
  .legacy-panel { break-inside: avoid; background: #fff; color: #000; }
  .legacy-table th { background: #376cf2; }
  .legacy-table td { color: #000; }
  .legacy-legend li,
  .legacy-note,
  .legacy-footnote,
  .legacy-title { color: #000; }
}
</style>
