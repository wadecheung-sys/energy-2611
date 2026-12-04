<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  DEFAULT_COEFFICIENTS,
  COEFF_CATEGORIES,
  usageOf,
  toTce,
  type Coefficient,
  type CoeffCategory
} from '@/data/system-pages';

defineOptions({ name: 'CoefficientPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const refresh = ref(0);
const activeCategory = ref<CoeffCategory>('全部');
const editing = ref(false);
const factorOverride = ref<Record<string, number>>({});
const statusOverride = ref<Record<string, '启用' | '停用'>>({});
const calcId = ref('c01');
const calcAmount = ref(10000);

function fmt(n: number): string {
  return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: 3 });
}

const coefficients = computed<Coefficient[]>(() =>
  DEFAULT_COEFFICIENTS.map(c => ({
    ...c,
    factor: factorOverride.value[c.id] ?? c.factor,
    status: statusOverride.value[c.id] || c.status
  }))
);

const rows = computed(() =>
  coefficients.value
    .filter(c => activeCategory.value === '全部' || c.category === activeCategory.value)
    .map(c => {
      const amount = usageOf(c.id, year.value, month.value, refresh.value);
      return { ...c, amount, tce: c.status === '启用' ? toTce(amount, c.factor) : 0 };
    })
);

const stats = computed(() => {
  const all = coefficients.value;
  const enabled = all.filter(c => c.status === '启用');
  const totalTce = all.reduce((s, c) => s + (c.status === '启用' ? toTce(usageOf(c.id, year.value, month.value, refresh.value), c.factor) : 0), 0);
  return {
    total: all.length,
    enabled: enabled.length,
    disabled: all.length - enabled.length,
    totalTce: Math.round(totalTce * 10) / 10
  };
});

const calcRow = computed(() => coefficients.value.find(c => c.id === calcId.value) || coefficients.value[0]);
const calcTce = computed(() => toTce(Number(calcAmount.value) || 0, calcRow.value.factor));

function pickCategory(c: CoeffCategory) {
  activeCategory.value = c;
}
function onFactorInput(id: string, e: Event) {
  const v = Number((e.target as HTMLInputElement).value);
  if (Number.isFinite(v) && v >= 0) factorOverride.value = { ...factorOverride.value, [id]: v };
}
function toggleStatus(c: Coefficient) {
  statusOverride.value = { ...statusOverride.value, [c.id]: c.status === '启用' ? '停用' : '启用' };
}
function resetAll() {
  factorOverride.value = {};
  statusOverride.value = {};
  editing.value = false;
}
function onSelectPeriod(e: Event) {
  const m = String((e.target as HTMLSelectElement).value).match(/(\d+)\s*年\s*(\d+)\s*月/);
  if (m) { year.value = Number(m[1]); month.value = Number(m[2]); }
}
function recalc() {
  refresh.value += 1;
}

function exportCsv() {
  const head = ['序号', '能源品种', '介质分类', '计量单位', '折标系数(kgce/单位)', '参考标准', '生效日期', '状态', '本期用量', '折标合计(tce)'];
  const lines = rows.value.map((c, i) => [i + 1, c.name, c.category, c.unit, c.factor, c.standard, c.effective, c.status, c.amount, c.tce].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '折标系数.csv';
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="sy-page">
    <div class="sy-toolbar">
      <span class="sy-label">统计期</span>
      <select class="sy-select" :value="`${year} 年 ${month} 月`" @change="onSelectPeriod">
        <option v-for="o in [year - 1 + ' 年 12 月', year + ' 年 ' + (month - 1 > 0 ? month - 1 : 12) + ' 月', year + ' 年 ' + month + ' 月']" :key="o" :value="o">{{ o }}</option>
      </select>
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="recalc">重新折算</button>
        <button type="button" class="sy-btn" :class="{ 'is-on': editing }" @click="editing = !editing">{{ editing ? '完成编辑' : '编辑系数' }}</button>
        <button type="button" class="sy-btn" @click="resetAll">恢复默认</button>
        <button type="button" class="sy-btn is-primary" @click="exportCsv">导出系数</button>
      </div>
      <span class="sy-current">{{ title }} · 各类能源消耗量按折标系数统一换算为 tce</span>
    </div>

    <div class="sy-tabs">
      <button
        v-for="c in COEFF_CATEGORIES"
        :key="c"
        type="button"
        class="sy-tab"
        :class="{ 'is-active': activeCategory === c }"
        @click="pickCategory(c)"
      >{{ c }}</button>
      <span class="sy-scope">折标结果 = 用量 × 系数 ÷ 1000（kgce → tce）</span>
    </div>

    <div class="sy-kpis">
      <div class="sy-kpi">
        <span class="sy-kpi-label">系数条目</span>
        <strong class="sy-kpi-value">{{ stats.total }}<i>项</i></strong>
      </div>
      <div class="sy-kpi is-ok">
        <span class="sy-kpi-label">已启用</span>
        <strong class="sy-kpi-value is-ok">{{ stats.enabled }}<i>项</i></strong>
      </div>
      <div class="sy-kpi is-warn">
        <span class="sy-kpi-label">已停用</span>
        <strong class="sy-kpi-value is-warn">{{ stats.disabled }}<i>项</i></strong>
      </div>
      <div class="sy-kpi">
        <span class="sy-kpi-label">本期折标合计</span>
        <strong class="sy-kpi-value">{{ fmt(stats.totalTce) }}<i>tce</i></strong>
      </div>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-panel">
          <div class="sy-panel-title">折标试算 · 输入用量即时换算</div>
          <div class="sy-panel-row">
            <span class="sy-label">能源品种</span>
            <select v-model="calcId" class="sy-select" style="min-width:180px">
              <option v-for="c in coefficients" :key="c.id" :value="c.id">{{ c.name }}（{{ c.unit }}）</option>
            </select>
            <span class="sy-label">用量</span>
            <input v-model.number="calcAmount" class="sy-input" type="number" min="0" style="min-width:120px" />
            <span class="sy-hint">{{ calcRow.unit }}</span>
            <span class="sy-label">系数</span>
            <span class="sy-tag">{{ fmt(calcRow.factor) }} kgce/{{ calcRow.unit }}</span>
            <span class="sy-label">折标结果</span>
            <span class="sy-calc-result">{{ fmt(calcTce) }}<i>tce</i></span>
          </div>
        </div>

        <div class="sy-tablewrap">
          <table class="sy-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>能源品种</th>
                <th>介质分类</th>
                <th>计量单位</th>
                <th class="is-num">折标系数 (kgce/单位)</th>
                <th>参考标准</th>
                <th>生效日期</th>
                <th>状态</th>
                <th class="is-num">本期用量</th>
                <th class="is-num">折标合计 (tce)</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(c, i) in rows" :key="c.id" :class="{ 'is-off': c.status === '停用' }">
                <td class="is-idx">{{ i + 1 }}</td>
                <td class="sy-name">{{ c.name }}</td>
                <td><span class="sy-tag">{{ c.category }}</span></td>
                <td>{{ c.unit }}</td>
                <td class="is-num">
                  <input
                    v-if="editing"
                    class="sy-cell-input"
                    type="number"
                    min="0"
                    step="0.0001"
                    :value="c.factor"
                    @input="onFactorInput(c.id, $event)"
                  />
                  <span v-else class="sy-mono">{{ fmt(c.factor) }}</span>
                </td>
                <td>{{ c.standard }}</td>
                <td class="sy-mono">{{ c.effective }}</td>
                <td><span class="sy-status" :class="{ 'is-off': c.status === '停用' }">{{ c.status }}</span></td>
                <td class="is-num">{{ fmt(c.amount) }}</td>
                <td class="is-num">{{ fmt(c.tce) }}</td>
                <td><button type="button" class="sy-op" @click="toggleStatus(c)">{{ c.status === '启用' ? '停用' : '启用' }}</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sy-statbar">
      <span class="sy-stat-title">折标汇总</span>
      <span class="sy-stat-item">介质分类 <b>{{ COEFF_CATEGORIES.length - 1 }}</b> 类</span>
      <span class="sy-stat-item">启用 <b class="is-ok">{{ stats.enabled }}</b> 项</span>
      <span class="sy-stat-item">停用 <b class="is-warn">{{ stats.disabled }}</b> 项</span>
      <span class="sy-stat-item">本期折标合计 <b>{{ fmt(stats.totalTce) }}</b> tce</span>
      <span class="sy-stat-total">{{ title }} · {{ year }} 年 {{ month }} 月</span>
    </div>
  </div>
</template>
