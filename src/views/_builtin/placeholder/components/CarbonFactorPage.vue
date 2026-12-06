<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  CF_CATEGORIES,
  CF_SOURCE_TYPES,
  carbonFactorStore,
  activityOf,
  toCarbon,
  fmtNum,
  setFactor,
  toggleFactor,
  addFactor,
  removeFactor,
  resetFactors,
  recalcFactors,
  type CfCategory,
  type CfMedium,
  type CfSourceType,
  type CfSourceKind,
  type CarbonFactor
} from '@/data/carbon-factors';

defineOptions({ name: 'CarbonFactorPage' });

defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const activeCategory = ref<CfCategory>('全部');
const sourceFilter = ref<CfSourceType>('全部来源');
const editing = ref(false);
const showAdd = ref(false);
const toast = ref('');
const calcId = ref('cf01');
const calcAmount = ref<number>(10000);

const mediums = CF_CATEGORIES.filter(c => c !== '全部') as CfMedium[];
const sourceKinds = CF_SOURCE_TYPES.filter(s => s !== '全部来源') as CfSourceKind[];

const newName = ref('');
const newCategory = ref<CfMedium>('电力');
const newActivity = ref('');
const newUnit = ref('MWh');
const newFactor = ref<number>(0.5568);
const newSourceKind = ref<CfSourceKind>('国家标准');
const newSource = ref('');
const newBase = ref<number>(1000);

const periodOptions = computed(() => [
  `${year.value - 1} 年 12 月`,
  `${year.value} 年 ${month.value - 1 > 0 ? month.value - 1 : 12} 月`,
  `${year.value} 年 ${month.value} 月`
]);

function onSelectPeriod(e: Event) {
  const m = String((e.target as HTMLSelectElement).value || '').match(/(\d+)\s*年\s*(\d+)\s*月/);
  if (m) { year.value = Number(m[1]); month.value = Number(m[2]); }
}

type Row = CarbonFactor & { amount: number; carbon: number };

const rows = computed<Row[]>(() =>
  carbonFactorStore.list
    .filter(f => activeCategory.value === '全部' || f.category === activeCategory.value)
    .filter(f => sourceFilter.value === '全部来源' || f.sourceKind === sourceFilter.value)
    .map(f => {
      const amount = activityOf(f.id, f.base, year.value, month.value, carbonFactorStore.refresh);
      return { ...f, amount, carbon: f.status === '启用' ? toCarbon(amount, f.factor) : 0 };
    })
);

/** 全库口径：KPI 展示全部内置 + 自定义因子的整体状态 */
const allRows = computed<Row[]>(() =>
  carbonFactorStore.list.map(f => {
    const amount = activityOf(f.id, f.base, year.value, month.value, carbonFactorStore.refresh);
    return { ...f, amount, carbon: f.status === '启用' ? toCarbon(amount, f.factor) : 0 };
  })
);

const stats = computed(() => {
  const all = allRows.value;
  return {
    total: all.length,
    enabled: all.filter(f => f.status === '启用').length,
    disabled: all.filter(f => f.status === '停用').length,
    carbon: Math.round(all.reduce((s, f) => s + f.carbon, 0) * 1000) / 1000
  };
});

/** 当前筛选口径：底部常驻统计栏随筛选动态重算 */
const viewStats = computed(() => ({
  count: rows.value.length,
  enabled: rows.value.filter(f => f.status === '启用').length,
  disabled: rows.value.filter(f => f.status === '停用').length,
  carbon: Math.round(rows.value.reduce((s, f) => s + f.carbon, 0) * 1000) / 1000,
  offset: Math.round(Math.abs(rows.value.filter(f => f.carbon < 0).reduce((s, f) => s + f.carbon, 0)) * 1000) / 1000
}));

const calcRow = computed(() => carbonFactorStore.list.find(f => f.id === calcId.value) || carbonFactorStore.list[0]);
const calcCarbon = computed(() => toCarbon(Number(calcAmount.value) || 0, calcRow.value.factor));

function pickCategory(c: CfCategory) { activeCategory.value = c; }
function onFactorInput(id: string, e: Event) {
  const v = Number((e.target as HTMLInputElement).value);
  if (Number.isFinite(v)) setFactor(id, v);
}
function onRecalc() {
  recalcFactors();
  toast.value = '已重新核算本期活动数据';
  window.setTimeout(() => { toast.value = ''; }, 2200);
}
function onReset() {
  resetFactors();
  editing.value = false;
  showAdd.value = false;
  toast.value = '已恢复内置因子库';
  window.setTimeout(() => { toast.value = ''; }, 2200);
}
function onAdd() {
  const ok = addFactor({
    name: newName.value,
    category: newCategory.value,
    activity: newActivity.value,
    unit: newUnit.value,
    factor: Number(newFactor.value),
    sourceKind: newSourceKind.value,
    source: newSource.value,
    base: Number(newBase.value)
  });
  if (!ok) { toast.value = '请填写排放源名称与有效因子'; window.setTimeout(() => { toast.value = ''; }, 2200); return; }
  newName.value = '';
  newActivity.value = '';
  newSource.value = '';
  showAdd.value = false;
  toast.value = '新增排放因子已启用';
  window.setTimeout(() => { toast.value = ''; }, 2200);
}

function exportCsv() {
  const head = ['序号', '排放源', '介质分类', '活动数据', '计量单位', '排放因子(tCO₂/单位)', '标准来源', '标准出处', '更新日期', '状态', '本期活动数据', '本期碳排放(tCO₂)'];
  const lines = rows.value.map((f, i) => [
    i + 1, f.name, f.category, f.activity, f.unit, f.factor, f.sourceKind, f.source,
    f.effective, f.status, f.amount, f.carbon
  ].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '碳排放因子库.csv';
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="sy-page cf-page">
    <div class="sy-toolbar">
      <span class="sy-label">统计期</span>
      <select class="sy-select" :value="`${year} 年 ${month} 月`" @change="onSelectPeriod">
        <option v-for="o in periodOptions" :key="o" :value="o">{{ o }}</option>
      </select>
      <span class="sy-label">标准来源</span>
      <select v-model="sourceFilter" class="sy-select">
        <option v-for="s in CF_SOURCE_TYPES" :key="s" :value="s">{{ s }}</option>
      </select>
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="onRecalc">重新核算</button>
        <button type="button" class="sy-btn" :class="{ 'is-on': editing }" @click="editing = !editing">{{ editing ? '完成编辑' : '编辑因子' }}</button>
        <button type="button" class="sy-btn" :class="{ 'is-on': showAdd }" @click="showAdd = !showAdd">新增因子</button>
        <button type="button" class="sy-btn" @click="onReset">恢复内置库</button>
        <button type="button" class="sy-btn is-primary" @click="exportCsv">导出因子库</button>
      </div>
      <span v-if="toast" class="cf-toast">{{ toast }}</span>
      <span v-else class="sy-current">{{ title }} · {{ year }} 年 {{ month }} 月</span>
    </div>

    <div class="sy-tabs">
      <button
        v-for="c in CF_CATEGORIES"
        :key="c"
        type="button"
        class="sy-tab"
        :class="{ 'is-active': activeCategory === c }"
        @click="pickCategory(c)"
      >{{ c }}</button>
      <span class="sy-scope">排放因子单位 tCO₂ / 计量单位</span>
    </div>

    <div class="sy-kpis">
      <div class="sy-kpi">
        <span class="sy-kpi-label">因子条目</span>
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
        <span class="sy-kpi-label">本期碳排放核算合计</span>
        <strong class="sy-kpi-value">{{ fmtNum(stats.carbon, 1) }}<i>tCO₂</i></strong>
      </div>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-panel cf-calc">
          <div class="sy-panel-title">碳排放换算试算 · 活动数据 × 排放因子 = 碳排放量</div>
          <div class="sy-panel-row">
            <span class="sy-label">排放源</span>
            <select v-model="calcId" class="sy-select" style="min-width: 230px">
              <option v-for="f in carbonFactorStore.list" :key="f.id" :value="f.id">{{ f.name }}（{{ f.unit }}）</option>
            </select>
            <span class="sy-label">活动数据</span>
            <input v-model.number="calcAmount" class="sy-input" type="number" min="0" style="min-width: 130px" />
            <span class="sy-hint">{{ calcRow.unit }}</span>
          </div>
          <div class="cf-flow">
            <div class="cf-flow-node">
              <span>活动数据</span>
              <b>{{ fmtNum(Number(calcAmount) || 0, 1) }} {{ calcRow.unit }}</b>
            </div>
            <span class="cf-flow-op">×</span>
            <div class="cf-flow-node">
              <span>排放因子</span>
              <b>{{ fmtNum(calcRow.factor, 4) }} tCO₂/{{ calcRow.unit }}</b>
            </div>
            <span class="cf-flow-op">=</span>
            <div class="cf-flow-node is-result">
              <span>碳排放量</span>
              <b>{{ fmtNum(calcCarbon, 3) }} tCO₂</b>
            </div>
            <span class="cf-flow-src">{{ calcRow.sourceKind }} · {{ calcRow.source }}</span>
          </div>
        </div>

        <div v-if="showAdd" class="sy-panel cf-add">
          <div class="sy-panel-title">新增排放因子</div>
          <div class="sy-panel-row">
            <span class="sy-label">排放源</span>
            <input v-model="newName" class="sy-input" placeholder="如：皮带机输送用电" style="min-width: 170px" />
            <span class="sy-label">介质分类</span>
            <select v-model="newCategory" class="sy-select">
              <option v-for="m in mediums" :key="m" :value="m">{{ m }}</option>
            </select>
            <span class="sy-label">活动数据</span>
            <input v-model="newActivity" class="sy-input" placeholder="如：用电量" style="min-width: 130px" />
            <span class="sy-label">计量单位</span>
            <input v-model="newUnit" class="sy-input" style="min-width: 90px" />
            <span class="sy-label">排放因子</span>
            <input v-model.number="newFactor" class="sy-input" type="number" step="0.0001" style="min-width: 110px" />
            <span class="sy-label">标准来源</span>
            <select v-model="newSourceKind" class="sy-select">
              <option v-for="s in sourceKinds" :key="s" :value="s">{{ s }}</option>
            </select>
            <span class="sy-label">标准出处</span>
            <input v-model="newSource" class="sy-input" placeholder="选填" style="min-width: 170px" />
            <span class="sy-label">本期基准量</span>
            <input v-model.number="newBase" class="sy-input" type="number" min="1" style="min-width: 110px" />
            <button type="button" class="sy-btn is-primary" @click="onAdd">添加</button>
          </div>
        </div>

        <div class="sy-tablewrap">
          <table class="sy-table cf-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>排放源</th>
                <th>介质分类</th>
                <th>活动数据</th>
                <th>计量单位</th>
                <th class="is-num">排放因子 (tCO₂/单位)</th>
                <th>标准来源</th>
                <th>标准出处</th>
                <th>更新日期</th>
                <th>状态</th>
                <th class="is-num">本期活动数据</th>
                <th class="is-num">本期碳排放 (tCO₂)</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(f, i) in rows" :key="f.id" :class="{ 'is-off': f.status === '停用' }">
                <td class="is-idx">{{ i + 1 }}</td>
                <td class="sy-name">{{ f.name }}<span v-if="!f.builtin" class="cf-custom">自定义</span></td>
                <td><span class="sy-tag">{{ f.category }}</span></td>
                <td>{{ f.activity }}</td>
                <td>{{ f.unit }}</td>
                <td class="is-num">
                  <input
                    v-if="editing"
                    class="sy-cell-input"
                    type="number"
                    step="0.0001"
                    :value="f.factor"
                    @input="onFactorInput(f.id, $event)"
                  />
                  <span v-else class="sy-mono">{{ fmtNum(f.factor, 4) }}</span>
                </td>
                <td><span class="cf-source" :class="{ 'is-mot': f.sourceKind === '交通运输部港口行业' }">{{ f.sourceKind }}</span></td>
                <td class="cf-src-text">{{ f.source }}</td>
                <td class="sy-mono">{{ f.effective }}</td>
                <td><span class="sy-status" :class="{ 'is-off': f.status === '停用' }">{{ f.status }}</span></td>
                <td class="is-num">{{ fmtNum(f.amount, 1) }}</td>
                <td class="is-num"><b class="cf-carbon" :class="{ 'is-minus': f.carbon < 0 }">{{ fmtNum(f.carbon, 3) }}</b></td>
                <td>
                  <button type="button" class="sy-op" @click="toggleFactor(f.id)">{{ f.status === '启用' ? '停用' : '启用' }}</button>
                  <button v-if="!f.builtin" type="button" class="sy-op cf-del" @click="removeFactor(f.id)">删除</button>
                </td>
              </tr>
              <tr v-if="!rows.length">
                <td class="cf-empty" colspan="13">当前筛选条件下没有排放因子</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sy-statbar">
      <span class="sy-stat-title">当前筛选统计</span>
      <span class="sy-stat-item">因子条目 <b>{{ viewStats.count }}</b> 项</span>
      <span class="sy-stat-item">启用 <b class="is-ok">{{ viewStats.enabled }}</b> 项</span>
      <span class="sy-stat-item">停用 <b class="is-warn">{{ viewStats.disabled }}</b> 项</span>
      <span class="sy-stat-item">本期碳排放 <b>{{ fmtNum(viewStats.carbon, 3) }}</b> tCO₂</span>
      <span class="sy-stat-item">减排抵扣 <b class="is-ok">{{ fmtNum(viewStats.offset, 3) }}</b> tCO₂</span>
      <span class="sy-stat-total">{{ title }} · {{ year }} 年 {{ month }} 月</span>
    </div>
  </div>
</template>

<style scoped>
.cf-toast { margin-left: auto; color: #4ade80; font-size: 12px; }

.cf-flow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
  padding: 10px 12px;
  background: #132744;
  border: 1px solid #24416e;
  border-radius: 5px;
}
.cf-flow-node { display: flex; flex-direction: column; gap: 4px; min-width: 150px; }
.cf-flow-node span { color: #8ea6cc; font-size: 11px; }
.cf-flow-node b { color: #dbe7ff; font-size: 15px; font-weight: 600; font-variant-numeric: tabular-nums; }
.cf-flow-node.is-result b { color: #4ade80; font-size: 19px; }
.cf-flow-op { color: #4da3ff; font-size: 18px; font-weight: 600; }
.cf-flow-src { margin-left: auto; color: #7f96b5; font-size: 11px; }

.cf-add .sy-panel-row { gap: 10px; }
.cf-add .sy-input { min-width: 120px; }

.cf-table td.cf-src-text { max-width: 260px; overflow: hidden; text-overflow: ellipsis; color: #a9c0dc; }
.cf-source { display: inline-block; padding: 1px 8px; border-radius: 3px; background: rgba(59, 157, 255, 0.14); color: #6fb4ff; font-size: 11px; white-space: nowrap; }
.cf-source.is-mot { background: rgba(245, 166, 35, 0.16); color: #ffc266; }
.cf-custom { margin-left: 6px; padding: 1px 6px; border-radius: 3px; background: rgba(167, 139, 250, 0.18); color: #b9a3ff; font-size: 10px; }
.cf-carbon { color: #ffc266; font-weight: 600; font-variant-numeric: tabular-nums; }
.cf-carbon.is-minus { color: #4ade80; }
.cf-del { margin-left: 6px; border-color: #7a3440; color: #ff9aa8; }
.cf-del:hover { border-color: #ff4d4f; color: #fff; }
.cf-empty { text-align: center; color: #8ea6cc; padding: 22px 0; }
</style>
