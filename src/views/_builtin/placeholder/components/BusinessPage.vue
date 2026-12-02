<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import * as echarts from 'echarts';
import business from '@/data/business.json';
import { PAGE_CONTENT } from '@/data/page-content';
import { buildContent, type ChartSpec } from '@/data/content-utils';

defineOptions({ name: 'BusinessPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  desc: string;
  moduleTitle: string;
}>();

type Period = 'day' | 'month' | 'year';

const period = ref<Period>('year');
const periodOptions = [
  { label: '日', value: 'day' },
  { label: '月', value: 'month' },
  { label: '年', value: 'year' }
];

const cfg = computed(() => PAGE_CONTENT[props.pageKey]);
const raw = computed(() => {
  const bag = (business as any)[period.value] || {};
  return bag[cfg.value?.handler] || {};
});
const model = computed(() => buildContent(raw.value, props.title, cfg.value?.note));

function fmtCell(v: any): string {
  if (v === null || v === undefined) return '-';
  if (typeof v === 'number' && Number.isFinite(v)) {
    const digits = Math.abs(v) >= 1000 || Number.isInteger(v) ? 0 : 2;
    return v.toLocaleString('zh-CN', { maximumFractionDigits: digits });
  }
  if (typeof v === 'boolean') return v ? '是' : '否';
  if (Array.isArray(v)) return `${v.length} 项`;
  if (typeof v === 'object') return `${Object.keys(v).length} 项`;
  return String(v);
}

const tableRows = computed(() =>
  (model.value.table?.rows || []).map(row => {
    const o: Record<string, string> = {};
    Object.entries(row).forEach(([k, v]) => {
      o[k] = fmtCell(v);
    });
    return o;
  })
);
const tableCols = computed(() =>
  (model.value.table?.columns || []).map(c => ({ title: c.title, key: c.key, ellipsis: { tooltip: true } }))
);

// ---------- 图表 ----------
const PALETTE = ['#3b9dff', '#3ce0b0', '#f5c95b', '#8f7bff', '#ff8a65', '#4dd0e1', '#a0d468'];
const chartEls = ref<(HTMLElement | null)[]>([]);
const setChartEl = (el: any, i: number) => {
  chartEls.value[i] = (el as HTMLElement) || null;
};
let instances: echarts.ECharts[] = [];
let ro: ResizeObserver | null = null;

function optionOf(spec: ChartSpec): any {
  const isPie = spec.type === 'pie';
  const base: any = {
    backgroundColor: 'transparent',
    color: PALETTE,
    tooltip: {
      trigger: isPie ? 'item' : 'axis',
      backgroundColor: '#16283f',
      borderColor: '#2c4669',
      textStyle: { color: '#dce9fb', fontSize: 12 }
    },
    legend: { top: 0, type: 'scroll', textStyle: { color: '#8ea6c6', fontSize: 11 } },
    grid: { left: 54, right: 18, top: 34, bottom: 30 }
  };

  if (isPie) {
    base.series = [
      {
        type: 'pie',
        radius: ['40%', '68%'],
        center: ['50%', '56%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#0d2038', borderWidth: 2 },
        label: { color: '#8ea6c6', fontSize: 10, formatter: '{b}\n{d}%' },
        labelLine: { lineStyle: { color: '#2c4669' } },
        data: spec.pie || []
      }
    ];
    return base;
  }

  base.xAxis = {
    type: 'category',
    data: spec.categories,
    axisLine: { lineStyle: { color: '#2c4669' } },
    axisTick: { show: false },
    axisLabel: { color: '#8ea6c6', fontSize: 10, rotate: spec.categories.length > 12 ? 32 : 0 }
  };
  base.yAxis = {
    type: 'value',
    axisLine: { show: false },
    axisLabel: { color: '#8ea6c6', fontSize: 10 },
    splitLine: { lineStyle: { color: 'rgba(60,90,130,.22)' } }
  };
  base.series = spec.series.map(s => ({
    name: s.name,
    type: spec.type,
    data: s.data,
    smooth: spec.type === 'line',
    showSymbol: false,
    barMaxWidth: 26,
    lineStyle: { width: 2 },
    areaStyle: spec.type === 'line' ? { opacity: 0.14 } : undefined,
    itemStyle: spec.type === 'bar' ? { borderRadius: [3, 3, 0, 0] } : undefined
  }));
  return base;
}

function renderCharts() {
  instances.forEach(c => c.dispose());
  instances = [];
  model.value.charts.forEach((spec, i) => {
    const el = chartEls.value[i];
    if (!el) return;
    const c = echarts.init(el, undefined, { renderer: 'canvas' });
    c.setOption(optionOf(spec), true);
    instances.push(c);
  });
}

const resize = () => instances.forEach(c => c.resize());

onMounted(() => {
  nextTick(renderCharts);
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(resize);
    chartEls.value.forEach(el => el && ro!.observe(el));
  }
  window.addEventListener('resize', resize);
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', resize);
  ro?.disconnect();
  instances.forEach(c => c.dispose());
  instances = [];
});
watch([model, () => props.pageKey], () => nextTick(renderCharts));
</script>

<template>
  <div class="biz">
    <NCard :bordered="false" class="card-wrapper">
      <div class="biz-head-row">
        <div>
          <div class="biz-crumb">{{ moduleTitle }} <span>/</span> <b>{{ title }}</b></div>
          <p class="biz-desc">{{ desc }}</p>
        </div>
        <NRadioGroup v-model:value="period" size="small">
          <NRadioButton v-for="o in periodOptions" :key="o.value" :value="o.value">{{ o.label }}</NRadioButton>
        </NRadioGroup>
      </div>
    </NCard>

    <div v-if="model.kpis.length" class="biz-kpis">
      <NCard v-for="k in model.kpis" :key="k.label" :bordered="false" class="card-wrapper biz-kpi">
        <div class="biz-kpi-inner">
          <span class="biz-kpi-label">{{ k.label }}</span>
          <strong class="biz-kpi-value">{{ k.value }}</strong>
        </div>
      </NCard>
    </div>

    <div v-if="model.charts.length" class="biz-charts">
      <NCard
        v-for="(c, i) in model.charts"
        :key="i"
        :bordered="false"
        class="card-wrapper"
        :title="c.title"
      >
        <div :ref="el => setChartEl(el, i)" class="biz-chart"></div>
      </NCard>
    </div>

    <NCard v-if="model.table" :bordered="false" class="card-wrapper" :title="`${title} · 明细`">
      <NDataTable
        :columns="tableCols"
        :data="tableRows"
        size="small"
        :bordered="false"
        :max-height="360"
        :pagination="{ pageSize: 10 }"
      />
    </NCard>

    <NCard :bordered="false" class="card-wrapper biz-note">
      <p v-if="model.note">{{ model.note }}</p>
      <p>数据口径沿用既有业务层；采集通道：自动对接 / 人工录入；真实中台与权限联调属后续边界。</p>
    </NCard>
  </div>
</template>

<style scoped>
.biz {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.biz-head-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.biz-crumb {
  font-size: 13px;
  color: #8ea6c6;
}
.biz-crumb span {
  margin: 0 8px;
  opacity: 0.45;
}
.biz-crumb b {
  font-size: 18px;
  font-weight: 600;
  color: #3b9dff;
}
.biz-desc {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 22px;
  color: #a9c0dc;
}
.biz-kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}
.biz-kpi-inner {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.biz-kpi-label {
  font-size: 12px;
  color: #8ea6c6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.biz-kpi-value {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.2;
  color: #eaf4ff;
  word-break: break-all;
}
.biz-charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
  gap: 16px;
}
.biz-chart {
  width: 100%;
  height: 260px;
}
.biz-note p {
  margin: 0 0 6px;
  font-size: 12px;
  line-height: 20px;
  color: #7f9dbb;
}
</style>
