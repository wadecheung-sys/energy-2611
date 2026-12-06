<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import * as echarts from 'echarts';
import {
  LOSS_PERIODS,
  LOSS_SCOPES,
  LOSS_TARGET,
  buildLossModel,
  lossComposition,
  scopeLoss,
  scopeRate,
  type LossPeriod,
  type LossScope,
  type LossStage
} from '@/data/line-loss';

defineOptions({ name: 'LineLossPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const period = ref<LossPeriod>('day');
const scope = ref<LossScope>('stat');
const date = ref('2026-10-07');
const refreshSeq = ref(0);
const selectedUnit = ref('');
const toast = ref('');
let toastTimer: ReturnType<typeof setTimeout> | null = null;

const model = computed(() => buildLossModel(period.value, date.value, refreshSeq.value, scope.value));
const scopeLabel = computed(() => LOSS_SCOPES.find(s => s.key === scope.value)?.label || '统计线损');

function fmt(v: number, digits = 2): string {
  return v.toLocaleString('zh-CN', { maximumFractionDigits: digits });
}

/** 四级链路聚合：集团关口 → 变电所 → 配电室 → 末端出线，逐级递减 */
interface FlowStage {
  name: string;
  count: number;
  inbound: number;
  outbound: number;
  loss: number;
  rate: number;
}
const stages = computed<FlowStage[]>(() => {
  const m = model.value;
  const agg = (list: LossStage[], name: string): FlowStage => {
    const inbound = list.reduce((s, x) => s + x.inbound, 0);
    const outbound = list.reduce((s, x) => s + x.outbound, 0);
    const loss = list.reduce((s, x) => s + x.loss, 0);
    return {
      name,
      count: list.length,
      inbound: Math.round(inbound),
      outbound: Math.round(outbound),
      loss: Math.round(loss),
      rate: inbound ? Math.round((loss / inbound) * 1000) / 10 : 0
    };
  };
  return [
    agg([m.root], '集团关口'),
    agg(m.stations, '变电所'),
    agg(m.rooms, '配电室'),
    agg(m.leaves, '末端出线')
  ];
});

const kpis = computed(() => [
  { label: '总供电量', value: fmt(model.value.root.inbound, 0), unit: 'kWh', sub: '进线关口表', warn: false },
  { label: '总售电量', value: fmt(model.value.sale, 0), unit: 'kWh', sub: '末端出线表', warn: false },
  { label: '线损电量', value: fmt(model.value.lossTotal, 0), unit: 'kWh', sub: '无效损耗', warn: true },
  {
    label: '综合线损率',
    value: fmt(model.value.rateTotal),
    unit: '%',
    sub: `目标 ${LOSS_TARGET}%`,
    warn: model.value.rateTotal > LOSS_TARGET
  }
]);

const currentUnits = computed(() =>
  selectedUnit.value ? model.value.units.filter(u => u.id === selectedUnit.value) : model.value.units
);
const composition = computed(() => lossComposition(currentUnits.value));
const overUnits = computed(() => model.value.units.filter(u => u.status === '超限'));

const statbar = computed(() => {
  const m = model.value;
  const scopeSum = m.units.reduce((s, u) => s + scopeLoss(u, scope.value), 0);
  return {
    nodes: 1 + m.stations.length + m.rooms.length + m.leaves.length,
    scopeSum: Math.round(scopeSum * 100) / 100,
    over: m.overCount,
    rate: m.rateTotal
  };
});

/** 明细表表尾合计 */
const tableTotals = computed(() => {
  const units = model.value.units;
  const inbound = units.reduce((s, u) => s + u.inbound, 0);
  const outbound = units.reduce((s, u) => s + u.outbound, 0);
  const loss = units.reduce((s, u) => s + scopeLoss(u, scope.value), 0);
  return {
    inbound,
    outbound,
    loss,
    rate: inbound ? (loss / inbound) * 100 : 0
  };
});

function setPeriod(p: LossPeriod) {
  period.value = p;
  selectedUnit.value = '';
}
function setScope(s: LossScope) {
  scope.value = s;
  selectedUnit.value = '';
}
function query() {
  refreshSeq.value += 1;
  selectedUnit.value = '';
  showToast('已刷新采集数据');
}
function showToast(text: string) {
  toast.value = text;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.value = '';
  }, 1800);
}
function pickUnit(id: string) {
  selectedUnit.value = selectedUnit.value === id ? '' : id;
}
function download() {
  const head = ['配电室', '所属变电所', '进线电量(kWh)', '出线电量(kWh)', '线损电量(kWh)', '线损率(%)', '目标值(%)', '较上期(%)', '状态', '固定损耗', '可变损耗', '管理线损'];
  const body = model.value.units.map(u => [
    u.name,
    u.station,
    u.inbound,
    u.outbound,
    scopeLoss(u, scope.value),
    scopeRate(u, scope.value),
    u.target,
    u.prevRate,
    u.status,
    u.fixed,
    u.variable,
    u.unknown
  ].join(','));
  const blob = new Blob([`\ufeff${[head.join(','), ...body].join('\n')}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${props.title}_${scopeLabel.value}_${period.value}_${date.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('已生成下载文件');
}

/* ---------------- 逐期趋势 ECharts ---------------- */
const chartEl = ref<HTMLDivElement | null>(null);
let chart: any = null;
function renderChart() {
  if (!chartEl.value) return;
  if (!chart) chart = echarts.init(chartEl.value);
  const t = model.value.trend;
  chart.setOption(
    {
      backgroundColor: 'transparent',
      animationDuration: 320,
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#132441',
        borderColor: '#2c4d86',
        textStyle: { color: '#dbe7ff', fontSize: 12 }
      },
      legend: {
        data: ['进线电量', '出线电量', '线损率'],
        textStyle: { color: '#9db6dc', fontSize: 11 },
        top: 0,
        itemWidth: 14,
        itemHeight: 8
      },
      grid: { left: 74, right: 58, top: 32, bottom: 26 },
      xAxis: {
        type: 'category',
        data: t.labels,
        axisLine: { lineStyle: { color: '#2c4d86' } },
        axisTick: { show: false },
        axisLabel: { color: '#8ea6cc', fontSize: 11 }
      },
      yAxis: [
        {
          type: 'value',
          name: 'kWh',
          nameTextStyle: { color: '#8ea6cc', fontSize: 11 },
          axisLabel: { color: '#8ea6cc', fontSize: 11 },
          splitLine: { lineStyle: { color: '#20365c' } }
        },
        {
          type: 'value',
          name: '%',
          min: 0,
          max: 8,
          nameTextStyle: { color: '#8ea6cc', fontSize: 11 },
          axisLabel: { color: '#8ea6cc', fontSize: 11 },
          splitLine: { show: false }
        }
      ],
      series: [
        { name: '进线电量', type: 'bar', data: t.inbound, barMaxWidth: 16, itemStyle: { color: '#3b9dff', borderRadius: [2, 2, 0, 0] } },
        { name: '出线电量', type: 'bar', data: t.outbound, barMaxWidth: 16, itemStyle: { color: '#22c55e', borderRadius: [2, 2, 0, 0] } },
        {
          name: '线损率',
          type: 'line',
          yAxisIndex: 1,
          data: t.rate,
          smooth: true,
          symbolSize: 5,
          itemStyle: { color: '#ff7b7d' },
          lineStyle: { color: '#ff7b7d', width: 2 }
        }
      ]
    },
    true
  );
  chart.resize();
}
function onResize() {
  chart?.resize();
}
onMounted(() => {
  nextTick(renderChart);
  window.addEventListener('resize', onResize);
});
watch([period, scope, date, refreshSeq], () => nextTick(renderChart));
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize);
  chart?.dispose();
  chart = null;
});
</script>

<template>
  <div class="ll-page" :data-page-title="props.title">
    <!-- 工具栏 -->
    <div class="ll-toolbar">
      <div class="ll-tabs">
        <button
          v-for="p in LOSS_PERIODS"
          :key="p.key"
          type="button"
          class="ll-tab"
          :class="{ 'is-active': period === p.key }"
          :data-period="p.key"
          @click="setPeriod(p.key)"
        >{{ p.label }}</button>
      </div>
      <span class="ll-sep"></span>
      <div class="ll-tabs">
        <button
          v-for="s in LOSS_SCOPES"
          :key="s.key"
          type="button"
          class="ll-tab"
          :class="{ 'is-active': scope === s.key }"
          :data-scope="s.key"
          @click="setScope(s.key)"
        >{{ s.label }}</button>
      </div>
      <span class="ll-label">选择日期：</span>
      <input v-model="date" class="ll-date" type="date" />
      <div class="ll-actions">
        <button type="button" class="ll-btn is-primary" @click="query">刷新</button>
        <button type="button" class="ll-btn" @click="download">导出</button>
      </div>
    </div>

    <!-- KPI -->
    <div class="ll-kpis">
      <div v-for="k in kpis" :key="k.label" class="ll-kpi" :class="{ 'is-warn': k.warn }">
        <div class="ll-kpi-label">{{ k.label }}<i>{{ k.sub }}</i></div>
        <div class="ll-kpi-value" :class="{ 'is-warn': k.warn }">{{ k.value }}<span>{{ k.unit }}</span></div>
      </div>
    </div>

    <!-- 逐级流转损耗链路 -->
    <div class="ll-panel">
      <div class="ll-panel-head">
        <span class="ll-panel-title">电能流转逐级损耗</span>
        <span class="ll-panel-note">集团关口 → 变电所 → 配电室 → 末端出线</span>
      </div>
      <div class="ll-flow">
        <template v-for="(s, i) in stages" :key="s.name">
          <div class="ll-stage">
            <div class="ll-stage-cap">
              <span class="ll-stage-name">{{ s.name }}</span>
              <span class="ll-stage-count">{{ s.count }} 个</span>
            </div>
            <div class="ll-stage-bar">
              <i :style="{ width: `${Math.max(6, (s.inbound / stages[0].inbound) * 100)}%` }"></i>
            </div>
            <div class="ll-stage-nums">
              <span>进线 <b>{{ fmt(s.inbound, 0) }}</b></span>
              <span>出线 <b>{{ fmt(s.outbound, 0) }}</b></span>
            </div>
            <div class="ll-stage-loss" :class="{ 'is-zero': s.loss === 0 }">
              本段线损 <b>{{ fmt(s.loss, 0) }}</b> kWh · <b>{{ fmt(s.rate) }}</b>%
            </div>
          </div>
          <div v-if="i < stages.length - 1" class="ll-loss-link">
            <span class="ll-loss-line"></span>
            <span class="ll-loss-tag">{{ fmt(stages[i].loss, 0) }} kWh<br />{{ fmt(stages[i].rate) }}%</span>
            <span class="ll-loss-arrow">›</span>
          </div>
        </template>
      </div>
    </div>

    <div class="ll-mid">
      <!-- 线损构成 -->
      <div class="ll-panel ll-comp">
        <div class="ll-panel-head">
          <span class="ll-panel-title">线损构成</span>
          <span class="ll-panel-note">{{ selectedUnit ? model.units.find(u => u.id === selectedUnit)?.name : '全部配电室' }}</span>
        </div>
        <div class="ll-comp-total">
          <span>统计线损合计</span><b>{{ fmt(composition.total, 0) }}</b> kWh
        </div>
        <div v-for="c in [
          { label: '固定损耗', value: composition.fixed, color: '#ffc266', hint: '铁损 / 电晕 / 绝缘' },
          { label: '可变损耗', value: composition.variable, color: '#3b9dff', hint: '导线铜损 · 随电流平方变化' },
          { label: '管理线损', value: composition.unknown, color: '#ff7b7d', hint: '不明损失 = 统计 − 理论' }
        ]" :key="c.label" class="ll-comp-row">
          <div class="ll-comp-line">
            <span class="ll-comp-label">{{ c.label }}</span>
            <span class="ll-comp-hint">{{ c.hint }}</span>
            <b class="ll-comp-value">{{ fmt(c.value, 0) }}</b>
            <span class="ll-comp-pct">{{ composition.total ? fmt((c.value / composition.total) * 100, 1) : '0.0' }}%</span>
          </div>
          <div class="ll-comp-bar">
            <i :style="{ width: `${composition.total ? (c.value / composition.total) * 100 : 0}%`, background: c.color }"></i>
          </div>
        </div>
        <div class="ll-comp-foot">理论线损（固定 + 可变）<b>{{ fmt(composition.fixed + composition.variable, 0) }}</b> kWh</div>
      </div>

      <!-- 逐期趋势 -->
      <div class="ll-panel ll-trend">
        <div class="ll-panel-head">
          <span class="ll-panel-title">进线 / 出线 / 线损率趋势</span>
          <span class="ll-panel-note">{{ LOSS_PERIODS.find(p => p.key === period)?.label }} · {{ scopeLabel }}</span>
        </div>
        <div ref="chartEl" class="ll-chart"></div>
      </div>

      <!-- 异常线路 -->
      <div class="ll-panel ll-over">
        <div class="ll-panel-head">
          <span class="ll-panel-title">超限线路</span>
          <span class="ll-panel-note">目标 {{ LOSS_TARGET }}%</span>
        </div>
        <div v-if="!overUnits.length" class="ll-over-empty">全部配电室线损率正常</div>
        <div v-else class="ll-over-list">
          <div v-for="u in overUnits" :key="u.id" class="ll-over-item" @click="pickUnit(u.id)">
            <span class="ll-over-name">{{ u.name }}</span>
            <span class="ll-over-rate">{{ fmt(u.rate) }}%</span>
            <span class="ll-over-delta">超目标 {{ fmt(u.rate - u.target) }}%</span>
          </div>
        </div>
        <div class="ll-over-foot">超限 <b>{{ overUnits.length }}</b> / {{ model.units.length }} 个配电室</div>
      </div>
    </div>

    <!-- 进线 - 出线对比明细 -->
    <div class="ll-panel ll-table-panel">
      <div class="ll-panel-head">
        <span class="ll-panel-title">进线 − 出线对比明细</span>
        <span class="ll-panel-note">以配电室为单位 · 当前口径：{{ scopeLabel }}（{{ LOSS_SCOPES.find(s => s.key === scope)?.short }}）</span>
      </div>
      <div class="ll-tablewrap">
        <table class="ll-table">
          <thead>
            <tr>
              <th>配电室</th>
              <th>所属变电所</th>
              <th>进线电量 (kWh)</th>
              <th>出线电量 (kWh)</th>
              <th>线损电量 (kWh)</th>
              <th>线损率 (%)</th>
              <th>目标值 (%)</th>
              <th>较上期 (%)</th>
              <th>状态</th>
              <th>固定 / 可变 / 管理</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="u in model.units"
              :key="u.id"
              :data-unit="u.name"
              :class="{ 'is-over': u.status === '超限', 'is-picked': selectedUnit === u.id }"
              @click="pickUnit(u.id)"
            >
              <td class="ll-name">{{ u.name }}</td>
              <td>{{ u.station }}</td>
              <td class="ll-num">{{ fmt(u.inbound, 0) }}</td>
              <td class="ll-num">{{ fmt(u.outbound, 0) }}</td>
              <td class="ll-num is-loss">{{ fmt(scopeLoss(u, scope), 0) }}</td>
              <td class="ll-num" :class="{ 'is-over-num': scopeRate(u, scope) > u.target }">{{ fmt(scopeRate(u, scope)) }}</td>
              <td class="ll-num">{{ fmt(u.target) }}</td>
              <td class="ll-num">{{ fmt(u.prevRate) }}</td>
              <td><span class="ll-status" :class="{ 'is-over': u.status === '超限' }">{{ u.status }}</span></td>
              <td class="ll-num ll-split">{{ fmt(u.fixed, 0) }} / {{ fmt(u.variable, 0) }} / {{ fmt(u.unknown, 0) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2">以上总计</td>
              <td class="ll-num">{{ fmt(tableTotals.inbound, 0) }}</td>
              <td class="ll-num">{{ fmt(tableTotals.outbound, 0) }}</td>
              <td class="ll-num is-loss">{{ fmt(tableTotals.loss, 0) }}</td>
              <td class="ll-num">{{ fmt(tableTotals.rate) }}</td>
              <td class="ll-num">{{ fmt(LOSS_TARGET) }}</td>
              <td colspan="3"></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>

    <!-- 底部常驻统计 -->
    <div class="ll-statbar">
      <span class="ll-stat-title">当前筛选统计</span>
      <span class="ll-stat-item">链路节点 <b>{{ statbar.nodes }}</b> 个</span>
      <span class="ll-stat-item">{{ scopeLabel }}合计 <b>{{ fmt(statbar.scopeSum, 0) }}</b> kWh</span>
      <span class="ll-stat-item">综合线损率 <b :class="{ 'is-warn': statbar.rate > LOSS_TARGET }">{{ fmt(statbar.rate) }}</b>%</span>
      <span class="ll-stat-item">超限配电室 <b class="is-warn">{{ statbar.over }}</b> 个</span>
      <span class="ll-stat-total">{{ title }} · {{ LOSS_PERIODS.find(p => p.key === period)?.label }} · {{ scopeLabel }}</span>
    </div>

    <div v-if="toast" class="ll-toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.ll-page {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 4px;
  min-height: calc(100vh - 180px);
  background: #0b1526;
  color: #dbe7ff;
  font-size: 12px;
}
.ll-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 14px;
  background: #0e1b31;
  border: 1px solid #1e3358;
  border-radius: 6px;
}
.ll-tabs {
  display: flex;
  gap: 6px;
}
.ll-tab {
  height: 26px;
  padding: 0 14px;
  border: 1px solid #24406e;
  border-radius: 3px;
  background: #152742;
  color: #9db6dc;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.ll-tab:hover {
  color: #bfe0ff;
  border-color: #3b7fdc;
}
.ll-tab.is-active {
  background: #2f6bff;
  border-color: #2f6bff;
  color: #fff;
}
.ll-sep {
  width: 1px;
  height: 20px;
  background: #2c4d86;
}
.ll-label {
  color: #8ea6cc;
  white-space: nowrap;
}
.ll-date {
  height: 28px;
  padding: 0 8px;
  color: #dbe7ff;
  background: #132441;
  border: 1px solid #2c4d86;
  border-radius: 3px;
  outline: none;
  font-size: 12px;
}
.ll-date:focus {
  border-color: #3b9dff;
}
.ll-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.ll-btn {
  height: 28px;
  padding: 0 14px;
  border: 1px solid #2c4d86;
  border-radius: 3px;
  background: #152742;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.ll-btn:hover {
  border-color: #3b9dff;
  color: #fff;
}
.ll-btn.is-primary {
  border-color: #376cf2;
  background: #2f6bff;
  color: #fff;
}
.ll-btn.is-primary:hover {
  background: #3b9dff;
}
.ll-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}
.ll-kpi {
  padding: 12px 16px;
  background: #101f38;
  border: 1px solid #20365c;
  border-left: 3px solid #3b9dff;
  border-radius: 5px;
}
.ll-kpi.is-warn {
  border-left-color: #ff4d4f;
}
.ll-kpi-label {
  color: #8ea6cc;
  font-size: 12px;
}
.ll-kpi-label i {
  margin-left: 8px;
  color: #6f8db8;
  font-style: normal;
  font-size: 11px;
}
.ll-kpi-value {
  margin-top: 6px;
  color: #dbe7ff;
  font-size: 23px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}
.ll-kpi-value.is-warn {
  color: #ff7b7d;
}
.ll-kpi-value span {
  margin-left: 6px;
  color: #8ea6cc;
  font-size: 12px;
  font-weight: 400;
}
.ll-panel {
  padding: 12px 14px;
  background: #0e1b31;
  border: 1px solid #1e3358;
  border-radius: 6px;
}
.ll-panel-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid #1b2c4a;
}
.ll-panel-title {
  color: #4da3ff;
  font-size: 13px;
  font-weight: 600;
}
.ll-panel-note {
  margin-left: auto;
  color: #6f8db8;
  font-size: 11px;
}

/* 逐级流转损耗 */
.ll-flow {
  display: flex;
  align-items: stretch;
  gap: 0;
  padding: 4px 0;
}
.ll-stage {
  flex: 1 1 0;
  min-width: 0;
  padding: 10px 12px;
  background: #132441;
  border: 1px solid #2c4d86;
  border-radius: 5px;
}
.ll-stage-cap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.ll-stage-name {
  color: #dbe7ff;
  font-size: 13px;
  font-weight: 600;
}
.ll-stage-count {
  color: #6fb4ff;
  font-size: 11px;
  white-space: nowrap;
}
.ll-stage-bar {
  height: 8px;
  margin: 10px 0 8px;
  background: #20365c;
  border-radius: 4px;
  overflow: hidden;
}
.ll-stage-bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #2f6bff, #3b9dff);
  border-radius: 4px;
}
.ll-stage-nums {
  display: flex;
  justify-content: space-between;
  gap: 6px;
  color: #8ea6cc;
  font-size: 11px;
  white-space: nowrap;
}
.ll-stage-nums b {
  color: #dbe7ff;
  font-weight: 500;
}
.ll-stage-loss {
  margin-top: 8px;
  padding: 5px 8px;
  background: rgba(255, 77, 79, 0.12);
  border: 1px solid rgba(255, 77, 79, 0.35);
  border-radius: 3px;
  color: #ff9b9d;
  font-size: 11px;
  white-space: nowrap;
}
.ll-stage-loss b {
  color: #ff7b7d;
  font-weight: 600;
}
.ll-stage-loss.is-zero {
  background: rgba(59, 157, 255, 0.1);
  border-color: rgba(59, 157, 255, 0.3);
  color: #8ea6cc;
}
.ll-stage-loss.is-zero b {
  color: #6fb4ff;
}
.ll-loss-link {
  position: relative;
  flex: 0 0 74px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.ll-loss-line {
  width: 100%;
  height: 3px;
  background: linear-gradient(90deg, #ff4d4f, #ff8a6b);
  border-radius: 2px;
}
.ll-loss-tag {
  padding: 2px 6px;
  background: rgba(255, 77, 79, 0.14);
  border: 1px solid rgba(255, 77, 79, 0.32);
  border-radius: 3px;
  color: #ff9b9d;
  font-size: 10px;
  line-height: 1.35;
  text-align: center;
  white-space: nowrap;
}
.ll-loss-arrow {
  position: absolute;
  right: -2px;
  top: 8px;
  color: #4da3ff;
  font-size: 18px;
}

/* 三栏：构成 / 趋势 / 超限 */
.ll-mid {
  display: grid;
  grid-template-columns: 1fr 1.5fr 0.8fr;
  gap: 12px;
}
.ll-comp-total {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 8px 10px;
  margin-bottom: 10px;
  background: #132441;
  border-radius: 4px;
  color: #8ea6cc;
  font-size: 11px;
}
.ll-comp-total b {
  color: #ff9b9d;
  font-size: 17px;
  font-variant-numeric: tabular-nums;
}
.ll-comp-row {
  margin-bottom: 10px;
}
.ll-comp-line {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
}
.ll-comp-label {
  color: #dbe7ff;
  white-space: nowrap;
}
.ll-comp-hint {
  color: #6f8db8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ll-comp-value {
  margin-left: auto;
  color: #dbe7ff;
  font-variant-numeric: tabular-nums;
}
.ll-comp-pct {
  width: 42px;
  color: #8ea6cc;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.ll-comp-bar {
  height: 5px;
  margin-top: 4px;
  background: #20365c;
  border-radius: 3px;
  overflow: hidden;
}
.ll-comp-bar i {
  display: block;
  height: 100%;
  border-radius: 3px;
}
.ll-comp-foot {
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid #1b2c4a;
  color: #8ea6cc;
  font-size: 11px;
}
.ll-comp-foot b {
  color: #6fb4ff;
  font-size: 14px;
}
.ll-chart {
  height: 218px;
  width: 100%;
}
.ll-over-empty {
  padding: 22px 8px;
  color: #4ade80;
  font-size: 12px;
  text-align: center;
}
.ll-over-list {
  max-height: 178px;
  overflow-y: auto;
  padding-right: 2px;
}
.ll-over-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 9px;
  margin-bottom: 6px;
  background: rgba(255, 77, 79, 0.1);
  border: 1px solid rgba(255, 77, 79, 0.28);
  border-radius: 4px;
  cursor: pointer;
}
.ll-over-item:hover {
  background: rgba(255, 77, 79, 0.2);
}
.ll-over-name {
  color: #dbe7ff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ll-over-rate {
  margin-left: auto;
  color: #ff7b7d;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.ll-over-delta {
  color: #ff9b9d;
  font-size: 10px;
  white-space: nowrap;
}
.ll-over-foot {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid #1b2c4a;
  color: #8ea6cc;
  font-size: 11px;
}
.ll-over-foot b {
  color: #ff7b7d;
  font-size: 14px;
}

/* 明细表 */
.ll-tablewrap {
  overflow: auto;
  border: 1px solid #20365c;
  border-radius: 4px;
}
.ll-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}
.ll-table thead th {
  padding: 8px 10px;
  background: #2f6bff;
  color: #fff;
  font-weight: 500;
  text-align: center;
  border-right: 1px solid rgba(255, 255, 255, 0.18);
  white-space: nowrap;
}
.ll-table tbody td {
  padding: 7px 10px;
  color: #c8d6ea;
  text-align: center;
  border-right: 1px solid #1b2c4a;
  border-bottom: 1px solid #1b2c4a;
}
.ll-table tbody tr:nth-child(even) {
  background: rgba(19, 36, 65, 0.55);
}
.ll-table tbody tr:hover {
  background: rgba(59, 157, 255, 0.1);
}
.ll-table tbody tr.is-picked {
  background: rgba(59, 157, 255, 0.18);
}
.ll-table tbody tr.is-over .ll-name {
  color: #ff9b9d;
}
.ll-name {
  color: #dbe7ff;
  text-align: left !important;
}
.ll-num {
  font-variant-numeric: tabular-nums;
}
.ll-num.is-loss {
  color: #ff9b9d;
}
.ll-num.is-over-num {
  color: #ff7b7d;
  font-weight: 600;
}
.ll-split {
  color: #8ea6cc;
}
.ll-status {
  display: inline-block;
  padding: 2px 9px;
  border-radius: 3px;
  background: rgba(74, 222, 128, 0.14);
  color: #4ade80;
  font-size: 11px;
}
.ll-status.is-over {
  background: rgba(255, 77, 79, 0.16);
  color: #ff7b7d;
}
.ll-table tfoot td {
  padding: 8px 10px;
  color: #7fd4ff;
  font-weight: 600;
  text-align: center;
  background: #101f38;
  border-top: 1px solid #2c4d86;
  border-right: 1px solid #1b2c4a;
  font-variant-numeric: tabular-nums;
}
.ll-statbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  padding: 10px 14px;
  background: #101f38;
  border: 1px solid #2c4d86;
  border-radius: 5px;
}
.ll-stat-title,
.ll-stat-total {
  color: #4da3ff;
  font-weight: 500;
}
.ll-stat-total {
  margin-left: auto;
}
.ll-stat-item {
  color: #8ea6cc;
}
.ll-stat-item b {
  color: #dbe7ff;
  font-weight: 600;
}
.ll-stat-item b.is-warn {
  color: #ff7b7d;
}
.ll-toast {
  position: absolute;
  right: 20px;
  top: 8px;
  padding: 8px 16px;
  background: #132441;
  border: 1px solid #3b9dff;
  border-radius: 4px;
  color: #7fd4ff;
  font-size: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
</style>
