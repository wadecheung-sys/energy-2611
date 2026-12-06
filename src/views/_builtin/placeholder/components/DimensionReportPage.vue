<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  REPORT_MEDIA,
  REPORT_PERIODS,
  REPORT_SCOPES,
  branchPath,
  defaultBranch,
  dimTree,
  reportColumns,
  reportValue,
  type DimLeaf,
  type DimNode,
  type ReportMedium,
  type ReportPeriod,
  type ReportVariant
} from '@/data/report-pages';

defineOptions({ name: 'DimensionReportPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
  variant: ReportVariant;
}>();

const tree = dimTree(props.variant);
const initialBranch = defaultBranch(props.variant);

const medium = ref<ReportMedium>('elec');
const period = ref<ReportPeriod>('share');
const scope = ref<string>(REPORT_SCOPES[0]);
const date = ref('2026-10-07');
const querySeq = ref(0);
const expanded = ref<Set<string>>(new Set(branchPath(props.variant, initialBranch)));
const checked = ref<Set<string>>(new Set([initialBranch]));
const activeLeaf = ref('');

const mediumLabel = computed(() => REPORT_MEDIA.find(m => m.key === medium.value)?.label || '');
const unit = computed(() => REPORT_MEDIA.find(m => m.key === medium.value)?.unit || '');
const columns = computed(() => reportColumns(period.value));

const nodeById = computed(() => {
  const m = new Map<string, DimNode>();
  const walk = (nodes: DimNode[]) => {
    for (const n of nodes) {
      m.set(n.id, n);
      if (n.children.length) walk(n.children);
    }
  };
  walk(tree.roots);
  return m;
});

interface VisibleNode {
  node: DimNode;
  depth: number;
}

/** 仅渲染已展开分支下的节点，支持任意层级递归 */
const visibleNodes = computed<VisibleNode[]>(() => {
  const out: VisibleNode[] = [];
  const walk = (nodes: DimNode[], depth: number) => {
    for (const n of nodes) {
      out.push({ node: n, depth });
      if (n.children.length && expanded.value.has(n.id)) walk(n.children, depth + 1);
    }
  };
  walk(tree.roots, 0);
  return out;
});

/** 勾选节点子树下全部末级对象 */
const activeLeafIds = computed(() => {
  const set = new Set<string>();
  for (const id of checked.value) {
    const n = nodeById.value.get(id);
    if (n) n.leafIds.forEach(x => set.add(x));
  }
  return set;
});

interface Row {
  leaf: DimLeaf;
  values: number[];
}

const rows = computed<Row[]>(() =>
  tree.leaves
    .filter(l => activeLeafIds.value.has(l.id))
    .map(leaf => ({
      leaf,
      values: columns.value.map((_, i) =>
        reportValue(props.variant, medium.value, period.value, date.value, querySeq.value, scope.value, leaf.id, i)
      )
    }))
);

const totals = computed(() =>
  columns.value.map((_, i) => Math.round(rows.value.reduce((s, r) => s + r.values[i], 0) * 100) / 100)
);

/** 底部常驻统计：随筛选 / 介质 / 周期 / 查询动态重算 */
const stats = computed(() => {
  const all = rows.value.flatMap(r => r.values);
  const sum = all.reduce((s, v) => s + v, 0);
  const peak = totals.value.length ? Math.max(...totals.value) : 0;
  return {
    count: rows.value.length,
    sum: Math.round(sum * 100) / 100,
    peak: Math.round(peak * 100) / 100,
    avg: all.length ? Math.round((sum / all.length) * 100) / 100 : 0
  };
});

function fmt(v: number): string {
  return v.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
}

function setMedium(k: ReportMedium) {
  medium.value = k;
  period.value = 'share';
  activeLeaf.value = '';
}

function setPeriod(k: ReportPeriod) {
  period.value = k;
}

function toggleExpand(id: string) {
  const next = new Set(expanded.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expanded.value = next;
}

function toggleCheck(id: string) {
  const next = new Set(checked.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  checked.value = next;
}

function pickLeaf(id: string) {
  activeLeaf.value = id;
  if (!checked.value.has(id)) toggleCheck(id);
}

function query() {
  querySeq.value += 1;
}

const tip = ref('');
let tipTimer: ReturnType<typeof setTimeout> | null = null;
function toast(text: string) {
  tip.value = text;
  if (tipTimer) clearTimeout(tipTimer);
  tipTimer = setTimeout(() => {
    tip.value = '';
  }, 1800);
}

function csvText(): string {
  const head = [...tree.columnLabels, ...columns.value].join(',');
  const body = rows.value.map(r => [...r.leaf.cols, ...r.values].join(','));
  const foot = ['以上总计', '', '', ...totals.value].join(',');
  return [head, ...body, foot].join('\n');
}

function download() {
  const blob = new Blob([`\ufeff${csvText()}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${props.title}_${mediumLabel.value}_${period.value}_${date.value}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  toast('已生成下载文件');
}

function printPage() {
  toast('已发送至打印');
  try {
    window.print();
  } catch {
    /* 浏览器禁用打印时仅保留操作反馈 */
  }
}
</script>

<template>
  <div class="dr-page" :data-page-title="props.title" :data-variant="props.variant">
    <div class="dr-medium-row">
      <button
        v-for="m in REPORT_MEDIA"
        :key="m.key"
        type="button"
        class="dr-medium-tab"
        :class="{ 'is-active': medium === m.key }"
        :data-medium="m.label"
        @click="setMedium(m.key)"
      >{{ m.label }}</button>
      <span class="dr-dim-badge">{{ tree.treeTitle }} · 末级{{ tree.levelNames[tree.levelNames.length - 1] }}</span>
    </div>

    <div class="dr-body">
      <aside class="dr-side">
        <div class="dr-side-caption">报表类型：<span>分项报表</span></div>
        <label class="dr-field">
          <select v-model="scope" class="dr-select">
            <option v-for="s in REPORT_SCOPES" :key="s">{{ s }}</option>
          </select>
        </label>

        <div class="dr-tree-head">{{ tree.treeTitle }}</div>
        <div class="dr-tree">
          <div
            v-for="v in visibleNodes"
            :key="v.node.id"
            class="dr-node"
            :style="{ paddingLeft: `${4 + v.depth * 14}px` }"
          >
            <button
              v-if="v.node.children.length"
              type="button"
              class="dr-arrow"
              :data-expand="v.node.id"
              @click="toggleExpand(v.node.id)"
            >{{ expanded.has(v.node.id) ? '▾' : '▸' }}</button>
            <span v-else class="dr-arrow is-leaf">·</span>
            <button
              type="button"
              class="dr-check"
              :class="{ 'is-checked': checked.has(v.node.id) }"
              :data-unit="v.node.name"
              @click="toggleCheck(v.node.id)"
            ></button>
            <span class="dr-lv" :class="`dr-lv-${v.node.level}`">{{ v.node.levelName }}</span>
            <button
              type="button"
              class="dr-node-name"
              :class="{ 'is-active': activeLeaf === v.node.id }"
              @click="v.node.children.length ? toggleExpand(v.node.id) : pickLeaf(v.node.id)"
            >{{ v.node.name }}</button>
          </div>
        </div>
      </aside>

      <main class="dr-main">
        <div class="dr-period-row">
          <button
            v-for="p in REPORT_PERIODS"
            :key="p.key"
            type="button"
            class="dr-period-tab"
            :class="{ 'is-active': period === p.key }"
            :data-period="p.key"
            @click="setPeriod(p.key)"
          >{{ p.label }}</button>
        </div>

        <div class="dr-toolbar">
          <span class="dr-label">选择日期：</span>
          <input v-model="date" class="dr-date" type="date" />
          <button type="button" class="dr-btn dr-btn-query" @click="query">查询</button>
          <span class="dr-unit-label">单位：{{ unit }}</span>
          <div class="dr-tools">
            <button type="button" class="dr-btn" @click="download">下载</button>
            <button type="button" class="dr-btn" @click="printPage">打印</button>
          </div>
        </div>

        <div class="dr-tablewrap">
          <table class="dr-table">
            <thead>
              <tr>
                <th v-for="(h, i) in tree.columnLabels" :key="i" class="dr-fixed-head">{{ h }}</th>
                <th v-for="(c, i) in columns" :key="i">{{ c }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, ri) in rows" :key="`${r.leaf.id}-${ri}`" :data-leaf="r.leaf.name">
                <td v-for="(c, ci) in r.leaf.cols" :key="ci" :class="{ 'dr-leaf-col': ci === 2 }">{{ c }}</td>
                <td v-for="(v, i) in r.values" :key="i" class="dr-num">{{ fmt(v) }}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr class="dr-total">
                <td colspan="3">以上总计</td>
                <td v-for="(v, i) in totals" :key="i" class="dr-num">{{ fmt(v) }}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div class="dr-statbar">
          <span class="dr-stat-title">当前筛选统计</span>
          <span class="dr-stat-item">末级对象 <b>{{ stats.count }}</b> 个</span>
          <span class="dr-stat-item">期间合计 <b>{{ fmt(stats.sum) }}</b> {{ unit }}</span>
          <span class="dr-stat-item">单期峰值 <b>{{ fmt(stats.peak) }}</b> {{ unit }}</span>
          <span class="dr-stat-item">期均 <b>{{ fmt(stats.avg) }}</b> {{ unit }}</span>
          <span class="dr-stat-total">{{ mediumLabel }} · {{ REPORT_PERIODS.find(p => p.key === period)?.label }}</span>
        </div>
      </main>
    </div>

    <div v-if="tip" class="dr-toast">{{ tip }}</div>
  </div>
</template>

<style scoped>
.dr-page {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: calc(100vh - 180px);
  background: #0b1526;
  color: #dbe7ff;
  border: 1px solid #1e3358;
  border-radius: 6px;
  overflow: hidden;
  font-size: 12px;
}
.dr-medium-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #0e1b31;
  border-bottom: 1px solid #1e3358;
}
.dr-medium-tab,
.dr-period-tab {
  height: 24px;
  padding: 0 16px;
  border: 1px solid #24406e;
  border-radius: 3px;
  background: #152742;
  color: #9db6dc;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.dr-medium-tab:hover,
.dr-period-tab:hover {
  color: #bfe0ff;
  border-color: #3b7fdc;
}
.dr-medium-tab.is-active,
.dr-period-tab.is-active {
  background: #2f6bff;
  border-color: #2f6bff;
  color: #fff;
}
.dr-dim-badge {
  margin-left: auto;
  color: #4da3ff;
  font-size: 12px;
  white-space: nowrap;
}
.dr-body {
  display: flex;
  flex: 1;
  min-height: 0;
}
.dr-side {
  flex: 0 0 248px;
  display: flex;
  flex-direction: column;
  padding: 12px 12px 8px;
  background: #0d1a2f;
  border-right: 1px solid #1e3358;
  min-height: 0;
}
.dr-side-caption {
  color: #8ea6cc;
  font-size: 12px;
  padding-bottom: 8px;
}
.dr-side-caption span {
  color: #dbe7ff;
}
.dr-select,
.dr-date {
  height: 28px;
  padding: 0 8px;
  color: #dbe7ff;
  background: #132441;
  border: 1px solid #2c4d86;
  border-radius: 3px;
  outline: none;
  font-size: 12px;
}
.dr-select {
  width: 100%;
}
.dr-select:focus,
.dr-date:focus {
  border-color: #3b9dff;
}
.dr-tree-head {
  color: #4da3ff;
  font-size: 12px;
  font-weight: 600;
  padding: 14px 0 8px;
  border-bottom: 1px solid #1b2c4a;
}
.dr-tree {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-top: 6px;
}
.dr-node {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 4px 4px 0;
  border-radius: 3px;
}
.dr-node:hover {
  background: rgba(59, 157, 255, 0.08);
}
.dr-arrow {
  width: 13px;
  height: 17px;
  flex: none;
  padding: 0;
  border: 0;
  background: transparent;
  color: #6f8db8;
  font-size: 11px;
  cursor: pointer;
}
.dr-arrow:hover {
  color: #7fd4ff;
}
.dr-arrow.is-leaf {
  color: #4a6285;
  cursor: default;
  text-align: center;
}
.dr-check {
  width: 12px;
  height: 12px;
  flex: none;
  padding: 0;
  border: 1px solid #6f8db8;
  border-radius: 2px;
  background: #f2f6ff;
  cursor: pointer;
}
.dr-check.is-checked {
  background: #3b9dff;
  border-color: #3b9dff;
  box-shadow: inset 0 0 0 2px #132441;
}
.dr-lv {
  flex: none;
  padding: 1px 4px;
  border-radius: 2px;
  font-size: 10px;
  line-height: 15px;
  white-space: nowrap;
}
.dr-lv-1 { background: rgba(255, 180, 77, 0.16); color: #ffc266; }
.dr-lv-2 { background: rgba(59, 157, 255, 0.16); color: #6fb4ff; }
.dr-lv-3 { background: rgba(74, 222, 128, 0.14); color: #4ade80; }
.dr-lv-4 { background: rgba(167, 139, 250, 0.16); color: #b9a3ff; }
.dr-node-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  padding: 0;
  border: 0;
  background: transparent;
  color: #c8d6ea;
  font-size: 12px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.dr-node-name:hover,
.dr-node-name.is-active {
  color: #7fd4ff;
}
.dr-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  padding: 10px 14px 14px;
}
.dr-period-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 10px;
  border-bottom: 1px solid #1b2c4a;
}
.dr-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
}
.dr-label,
.dr-unit-label {
  color: #8ea6cc;
  font-size: 12px;
  white-space: nowrap;
}
.dr-unit-label {
  margin-left: 10px;
  color: #6f8db8;
}
.dr-date {
  width: 148px;
}
.dr-btn {
  height: 26px;
  padding: 0 14px;
  border: 0;
  border-radius: 3px;
  background: #2f6bff;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.dr-btn:hover {
  background: #3b9dff;
}
.dr-tools {
  display: flex;
  gap: 8px;
  margin-left: auto;
}
.dr-tablewrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border: 1px solid #20365c;
}
.dr-table {
  border-collapse: collapse;
  font-size: 12px;
  white-space: nowrap;
}
.dr-table thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  min-width: 62px;
  padding: 8px 10px;
  background: #2f6bff;
  color: #fff;
  font-weight: 500;
  text-align: center;
  border-right: 1px solid rgba(255, 255, 255, 0.18);
}
.dr-table thead th.dr-fixed-head {
  position: sticky;
  left: 0;
  z-index: 3;
  min-width: 88px;
  background: #2455d6;
}
.dr-table thead th.dr-fixed-head:nth-child(2) {
  left: 88px;
}
.dr-table thead th.dr-fixed-head:nth-child(3) {
  left: 176px;
  min-width: 150px;
}
.dr-table tbody td {
  padding: 7px 10px;
  color: #c8d6ea;
  text-align: center;
  border-right: 1px solid #1b2c4a;
  border-bottom: 1px solid #1b2c4a;
}
.dr-table tbody tr:nth-child(even) {
  background: rgba(19, 36, 65, 0.55);
}
.dr-table tbody td.dr-leaf-col {
  text-align: left;
  min-width: 150px;
  color: #dbe7ff;
}
.dr-table td.dr-num {
  font-variant-numeric: tabular-nums;
}
.dr-table tfoot td {
  position: sticky;
  bottom: 0;
  z-index: 2;
  padding: 8px 10px;
  color: #7fd4ff;
  font-weight: 600;
  text-align: center;
  background: #101f38;
  border-top: 1px solid #2c4d86;
  border-right: 1px solid #1b2c4a;
}
.dr-statbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  padding: 10px 12px;
  margin-top: 10px;
  background: #101f38;
  border: 1px solid #2c4d86;
  border-radius: 4px;
  font-size: 12px;
}
.dr-stat-title,
.dr-stat-total {
  color: #4da3ff;
  font-weight: 500;
}
.dr-stat-total {
  margin-left: auto;
}
.dr-stat-item {
  color: #8ea6cc;
}
.dr-stat-item b {
  color: #dbe7ff;
  font-weight: 600;
}
.dr-toast {
  position: absolute;
  right: 20px;
  top: 52px;
  padding: 8px 16px;
  background: #132441;
  border: 1px solid #3b9dff;
  border-radius: 4px;
  color: #7fd4ff;
  font-size: 12px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
}
</style>
