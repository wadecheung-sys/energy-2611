<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ORG_TREE,
  ORG_BY_ID,
  ORG_LEVEL_NAMES,
  childrenOf,
  orgPath,
  assessOf,
  periodLabel,
  pad2
} from '@/data/org-energy';

defineOptions({ name: 'AssessmentPage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const refresh = ref(0);
const activeLevel = ref<0 | 1 | 2 | 3 | 4>(0);
const selected = ref('g0');
const expanded = ref<Set<string>>(new Set(['g0', 'b1']));

const periodText = computed(() => periodLabel(year.value, month.value));
const monthOptions = computed(() => {
  const list: string[] = [];
  for (let i = -2; i <= 2; i += 1) {
    let y = year.value;
    let m = month.value + i;
    while (m < 1) { m += 12; y -= 1; }
    while (m > 12) { m -= 12; y += 1; }
    list.push(`${y} 年 ${m} 月`);
  }
  return list;
});
function onSelectMonth(e: Event) {
  const hit = String((e.target as HTMLSelectElement).value || '').match(/(\d+)\s*年\s*(\d+)\s*月/);
  if (hit) { year.value = Number(hit[1]); month.value = Number(hit[2]); }
}

const LEVEL_TABS: Array<{ key: 0 | 1 | 2 | 3 | 4; label: string }> = [
  { key: 0, label: '全部层级' },
  { key: 1, label: '集团' },
  { key: 2, label: '分公司' },
  { key: 3, label: '单位' },
  { key: 4, label: '班组' }
];

function fmt(n: number): string {
  return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}

/** 含自身的全部后代 id */
function descendants(id: string): string[] {
  const out = [id];
  childrenOf(id).forEach(c => out.push(...descendants(c.id)));
  return out;
}

interface Row {
  id: string;
  name: string;
  level: number;
  target: number;
  actual: number;
  rate: number;
  over: boolean;
}

const rows = computed<Row[]>(() => {
  const scope = new Set(descendants(selected.value));
  return ORG_TREE.filter(n => scope.has(n.id))
    .filter(n => activeLevel.value === 0 || n.level === activeLevel.value)
    .map(n => {
      const a = assessOf(n.id, year.value, month.value, refresh.value);
      return { id: n.id, name: n.name, level: n.level, target: a.target, actual: a.actual, rate: a.rate, over: a.over };
    });
});

const stats = computed(() => {
  const list = rows.value;
  const target = list.reduce((s, r) => s + r.target, 0);
  const actual = list.reduce((s, r) => s + r.actual, 0);
  const over = list.filter(r => r.over).length;
  return {
    count: list.length,
    target,
    actual,
    over,
    ok: list.length - over,
    okRate: Math.round(((list.length - over) / (list.length || 1)) * 1000) / 10,
    finishRate: target ? Math.round((actual / target) * 1000) / 10 : 0
  };
});

/** 四级各自的达标率 */
const levelSummary = computed(() => [1, 2, 3, 4].map(lv => {
  const list = ORG_TREE.filter(n => n.level === lv).map(n => assessOf(n.id, year.value, month.value, refresh.value));
  const over = list.filter(v => v.over).length;
  return {
    level: lv,
    label: ORG_LEVEL_NAMES[lv - 1],
    count: list.length,
    over,
    okRate: Math.round(((list.length - over) / (list.length || 1)) * 1000) / 10
  };
}));

/** 组织树可见行：按父展开状态生成扁平列表（含缩进层级） */
interface TreeLine {
  id: string;
  name: string;
  depth: number;
  hasChildren: boolean;
  open: boolean;
  active: boolean;
}
const treeLines = computed<TreeLine[]>(() => {
  const out: TreeLine[] = [];
  const walk = (id: string, depth: number) => {
    const kids = childrenOf(id);
    const open = expanded.value.has(id);
    out.push({
      id,
      name: ORG_BY_ID[id].name,
      depth,
      hasChildren: kids.length > 0,
      open,
      active: selected.value === id
    });
    if (open) kids.forEach(k => walk(k.id, depth + 1));
  };
  walk('g0', 0);
  return out;
});

function toggle(id: string) {
  const next = new Set(expanded.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expanded.value = next;
}
function pick(id: string) {
  selected.value = id;
  refresh.value += 1;
}

function exportCsv() {
  const head = ['序号', '组织名称', '组织层级', '目标值(tce)', '完成值(tce)', '完成率(%)', '考核结果'];
  const lines = rows.value.map((r, i) =>
    [i + 1, r.name, ORG_LEVEL_NAMES[r.level - 1], r.target, r.actual, r.rate, r.over ? '超标' : '达标'].join(',')
  );
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `能效考核_${year.value}${pad2(month.value)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="as-page">
    <div class="as-toolbar">
      <span class="as-label">统计期</span>
      <select class="as-select" :value="periodText" @change="onSelectMonth">
        <option v-for="o in monthOptions" :key="o" :value="o">{{ o }}</option>
      </select>
      <div class="as-actions">
        <button type="button" class="as-btn" @click="refresh += 1">重新统计</button>
        <button type="button" class="as-btn is-primary" @click="exportCsv">导出考核</button>
      </div>
      <span class="as-current">{{ title }} · 当前显示 {{ periodText }} 四级组织目标完成情况</span>
    </div>

    <div class="as-tabs">
      <button
        v-for="t in LEVEL_TABS"
        :key="t.key"
        type="button"
        class="as-tab"
        :class="{ 'is-active': activeLevel === t.key }"
        @click="activeLevel = t.key"
      >{{ t.label }}</button>
      <span class="as-scope">当前范围：{{ orgPath(selected).join(' / ') }}</span>
    </div>

    <div class="as-kpis">
      <div class="as-kpi">
        <span class="as-kpi-label">考核对象</span>
        <strong class="as-kpi-value">{{ stats.count }}<i>个</i></strong>
      </div>
      <div class="as-kpi">
        <span class="as-kpi-label">达标对象</span>
        <strong class="as-kpi-value is-ok">{{ stats.ok }}<i>个</i></strong>
      </div>
      <div class="as-kpi is-warn">
        <span class="as-kpi-label">超标对象</span>
        <strong class="as-kpi-value is-warn">{{ stats.over }}<i>个</i></strong>
      </div>
      <div class="as-kpi">
        <span class="as-kpi-label">整体完成率</span>
        <strong class="as-kpi-value">{{ stats.finishRate }}<i>%</i></strong>
      </div>
    </div>

    <div class="as-body">
      <aside class="as-tree">
        <div class="as-tree-head">组织架构 · 集团 / 分公司 / 单位 / 班组</div>
        <ul class="as-tree-list">
          <li
            v-for="line in treeLines"
            :key="line.id"
            class="as-tree-item"
            :class="{ 'is-active': line.active }"
            :style="{ paddingLeft: 6 + line.depth * 16 + 'px' }"
          >
            <span
              class="as-arrow"
              :class="{ 'is-open': line.open, 'is-leaf': !line.hasChildren }"
              @click="toggle(line.id)"
            >{{ line.hasChildren ? (line.open ? '▾' : '▸') : '·' }}</span>
            <span class="as-tree-check" :class="{ 'is-active': line.active }" @click="pick(line.id)"></span>
            <span class="as-tree-label" :class="{ 'is-active': line.active }" @click="pick(line.id)">{{ line.name }}</span>
          </li>
        </ul>
      </aside>

      <div class="as-main">
        <div class="as-summary">
          <div v-for="s in levelSummary" :key="s.level" class="as-summary-card">
            <span class="as-summary-label">{{ s.label }} · {{ s.count }} 个</span>
            <strong class="as-summary-value" :class="{ 'is-warn': s.over > 0 }">{{ s.okRate }}%</strong>
            <span class="as-summary-sub">达标率 · 超标 {{ s.over }} 个</span>
            <div class="as-bar"><i :style="{ width: s.okRate + '%' }" :class="{ 'is-warn': s.over > 0 }"></i></div>
          </div>
        </div>

        <div class="as-tablewrap">
          <table class="as-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>组织名称</th>
                <th>层级</th>
                <th class="is-num">目标值 (tce)</th>
                <th class="is-num">完成值 (tce)</th>
                <th class="is-num">完成率</th>
                <th class="is-progress">完成进度</th>
                <th>考核结果</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in rows" :key="r.id" :class="{ 'is-over': r.over }">
                <td class="is-idx">{{ i + 1 }}</td>
                <td class="as-name">{{ r.name }}</td>
                <td>{{ ORG_LEVEL_NAMES[r.level - 1] }}</td>
                <td class="is-num">{{ fmt(r.target) }}</td>
                <td class="is-num" :class="{ 'is-actual': r.over }">{{ fmt(r.actual) }}</td>
                <td class="is-num" :class="{ 'is-actual': r.over }">{{ r.rate }}%</td>
                <td class="is-progress">
                  <div class="as-bar"><i :style="{ width: Math.min(r.rate, 100) + '%' }" :class="{ 'is-warn': r.over }"></i></div>
                </td>
                <td><span class="as-status" :class="{ 'is-over': r.over }">{{ r.over ? '超标' : '达标' }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="as-statbar">
      <span class="as-stat-title">本期考核汇总</span>
      <span class="as-stat-item">目标合计 <b>{{ fmt(stats.target) }}</b> tce</span>
      <span class="as-stat-item">完成合计 <b>{{ fmt(stats.actual) }}</b> tce</span>
      <span class="as-stat-item">达标 <b>{{ stats.ok }}</b> 个</span>
      <span class="as-stat-item">超标 <b class="is-warn">{{ stats.over }}</b> 个</span>
      <span class="as-stat-total">达标率 {{ stats.okRate }}% · 完成率 {{ stats.finishRate }}%</span>
    </div>
  </div>
</template>

<style scoped>
.as-page {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: calc(100vh - 180px);
  background: #0d1b2e;
  color: #dbe7ff;
  border: 1px solid #20365c;
  border-radius: 8px;
  overflow: hidden;
  font-size: 13px;
}
.as-toolbar {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 12px;
  padding: 10px 16px;
  background: #132441;
  border-bottom: 1px solid #20365c;
}
.as-label { color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.as-select {
  min-width: 148px;
  padding: 6px 10px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: #0f2039;
  color: #dbe7ff;
  font-size: 13px;
}
.as-actions { display: flex; align-items: center; gap: 8px; }
.as-btn {
  padding: 7px 16px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #cfe0ff;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}
.as-btn:hover { border-color: #3b9dff; color: #fff; }
.as-btn.is-primary { border-color: #376cf2; background: #376cf2; color: #fff; }
.as-btn.is-primary:hover { background: #3b9dff; }
.as-current { margin-left: auto; color: #8ea6cc; font-size: 12px; white-space: nowrap; }
.as-tabs {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #20365c;
}
.as-tab {
  min-width: 62px;
  padding: 6px 14px;
  border: 1px solid #2d4a7a;
  border-radius: 4px;
  background: transparent;
  color: #8ea6cc;
  font-size: 12px;
  cursor: pointer;
}
.as-tab:hover { border-color: #3b9dff; color: #fff; }
.as-tab.is-active { border-color: #376cf2; background: #376cf2; color: #fff; }
.as-scope { margin-left: auto; color: #4da3ff; font-size: 12px; }
.as-kpis {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  flex: 0 0 auto;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid #20365c;
}
.as-kpi {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 16px;
  background: #132441;
  border: 1px solid #20365c;
  border-left: 3px solid #376cf2;
  border-radius: 6px;
}
.as-kpi.is-warn { border-left-color: #ff4d4f; }
.as-kpi-label { color: #8ea6cc; font-size: 12px; }
.as-kpi-value { color: #dbe7ff; font-size: 22px; font-weight: 600; line-height: 1.2; }
.as-kpi-value i { margin-left: 6px; color: #8ea6cc; font-size: 12px; font-style: normal; font-weight: 400; }
.as-kpi-value.is-ok { color: #4ade80; }
.as-kpi-value.is-warn { color: #ff7b7d; }
.as-body { display: flex; flex: 1 1 auto; min-height: 240px; gap: 12px; padding: 12px 16px; }
.as-tree {
  flex: 0 0 240px;
  display: flex;
  flex-direction: column;
  border: 1px solid #20365c;
  border-radius: 6px;
  background: #101f38;
  overflow: hidden;
}
.as-tree-head {
  flex: 0 0 auto;
  padding: 9px 12px;
  background: #132441;
  border-bottom: 1px solid #20365c;
  color: #4da3ff;
  font-size: 12px;
}
.as-tree-list { list-style: none; margin: 0; padding: 8px 6px; flex: 1 1 auto; overflow-y: auto; }
.as-tree-item { display: flex; align-items: center; gap: 7px; padding: 4px 6px; border-radius: 3px; }
.as-tree-item:hover { background: rgba(59, 157, 255, 0.1); }
.as-arrow { width: 12px; color: #4da3ff; font-size: 11px; cursor: pointer; user-select: none; }
.as-arrow.is-leaf { color: #4a6285; cursor: default; }
.as-tree-check {
  width: 11px;
  height: 11px;
  flex: none;
  border: 1px solid #3b9dff;
  border-radius: 2px;
  cursor: pointer;
}
.as-tree-check.is-active { background: #376cf2; box-shadow: inset 0 0 0 2px #101f38; }
.as-tree-label { color: #cfe0ff; font-size: 12px; cursor: pointer; white-space: nowrap; }
.as-tree-label.is-active { color: #4da3ff; font-weight: 600; }
.as-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 12px; }
.as-summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; flex: 0 0 auto; }
.as-summary-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 9px 12px;
  background: #132441;
  border: 1px solid #20365c;
  border-radius: 6px;
}
.as-summary-label { color: #8ea6cc; font-size: 11px; }
.as-summary-value { color: #4da3ff; font-size: 18px; font-weight: 600; }
.as-summary-value.is-warn { color: #ff7b7d; }
.as-summary-sub { color: #7f96b5; font-size: 11px; }
.as-bar { height: 5px; border-radius: 3px; background: #20365c; overflow: hidden; }
.as-bar i { display: block; height: 100%; background: #3b9dff; border-radius: 3px; }
.as-bar i.is-warn { background: #ff4d4f; }
.as-tablewrap { flex: 1 1 auto; min-height: 100px; overflow-y: auto; border: 1px solid #20365c; border-radius: 6px; }
.as-table { width: 100%; border-collapse: collapse; }
.as-table th {
  position: sticky;
  top: 0;
  padding: 9px 10px;
  background: #376cf2;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
}
.as-table th.is-num { text-align: right; }
.as-table th.is-idx { width: 54px; }
.as-table th.is-progress { width: 150px; }
.as-table td {
  padding: 7px 10px;
  border-bottom: 1px solid #20365c;
  font-size: 12px;
  white-space: nowrap;
}
.as-table tr.is-over { background: rgba(255, 77, 79, 0.07); }
.as-table td.is-num { text-align: right; color: #cfe0ff; }
.as-table td.is-actual { color: #ff9b9d; font-weight: 600; }
.as-table td.is-progress { padding-right: 16px; }
.as-name { color: #dbe7ff; }
.as-status {
  display: inline-block;
  padding: 2px 10px;
  border-radius: 10px;
  background: rgba(74, 222, 128, 0.14);
  color: #4ade80;
  font-size: 11px;
}
.as-status.is-over { background: rgba(255, 77, 79, 0.16); color: #ff7b7d; }
.as-statbar {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  flex-wrap: wrap;
  gap: 18px;
  padding: 11px 16px;
  background: #101f38;
  border-top: 2px solid #376cf2;
  box-shadow: 0 -8px 20px rgba(4, 12, 28, 0.45);
  font-size: 12px;
}
.as-stat-title, .as-stat-total { color: #4da3ff; font-weight: 500; }
.as-stat-item { color: #8ea6cc; }
.as-stat-item b { color: #dbe7ff; font-weight: 500; }
.as-stat-item b.is-warn { color: #ff7b7d; }
.as-stat-total { margin-left: auto; }
</style>
