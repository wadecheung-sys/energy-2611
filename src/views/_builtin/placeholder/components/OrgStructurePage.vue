<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  SYS_ORG_TREE,
  SYS_ORG_BY_ID,
  SYS_LEVEL_NAMES,
  SHIFT_NAMES,
  sysChildrenOf,
  sysDescendants,
  type SysOrg
} from '@/data/system-pages';

defineOptions({ name: 'OrgStructurePage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const keyword = ref('');
const activeLevel = ref<0 | 1 | 2 | 3 | 4>(0);
const selected = ref('g0');
const expanded = ref<Set<string>>(new Set(['g0', 'b1', 'b1-u1', 'b2']));

const LEVEL_TABS: Array<{ key: 0 | 1 | 2 | 3 | 4; label: string }> = [
  { key: 0, label: '全部层级' },
  { key: 1, label: '集团' },
  { key: 2, label: '分公司' },
  { key: 3, label: '单位' },
  { key: 4, label: '班组' }
];

function fmt(n: number): string {
  return Number(n || 0).toLocaleString('zh-CN');
}

/** 四级节点计数 */
const levelCounts = computed(() => [1, 2, 3, 4].map(lv => SYS_ORG_TREE.filter(n => n.level === lv).length));

/** 左树可见行（扁平渲染，按展开状态） */
interface TreeLine {
  id: string;
  name: string;
  level: number;
  depth: number;
  hasChildren: boolean;
  open: boolean;
  active: boolean;
}
const treeLines = computed<TreeLine[]>(() => {
  const out: TreeLine[] = [];
  const walk = (id: string, depth: number) => {
    const node = SYS_ORG_BY_ID[id];
    const kids = sysChildrenOf(id);
    const open = expanded.value.has(id);
    out.push({
      id,
      name: node.name,
      level: node.level,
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

/** 右侧表格：当前选中范围 + 层级筛选 + 关键字 */
const rows = computed<SysOrg[]>(() => {
  const scope = new Set(sysDescendants(selected.value));
  const kw = keyword.value.trim();
  return SYS_ORG_TREE.filter(n => scope.has(n.id))
    .filter(n => activeLevel.value === 0 || n.level === activeLevel.value)
    .filter(n => !kw || n.name.includes(kw) || n.code.toLowerCase().includes(kw.toLowerCase()) || n.leader.includes(kw));
});

const current = computed(() => SYS_ORG_BY_ID[selected.value] || SYS_ORG_BY_ID.g0);
const childrenCount = computed(() => sysChildrenOf(selected.value).length);
const meterTotal = computed(() => rows.value.reduce((s, n) => s + n.meters, 0));

function toggle(id: string) {
  const next = new Set(expanded.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expanded.value = next;
}
function pick(id: string) {
  selected.value = id;
}
function expandAll() {
  expanded.value = new Set(SYS_ORG_TREE.filter(n => n.level < 4 && sysChildrenOf(n.id).length > 0).map(n => n.id));
}
function collapseAll() {
  expanded.value = new Set(['g0']);
}

function exportCsv() {
  const head = ['序号', '组织编码', '组织名称', '组织层级', '上级组织', '负责人', '班组制式', '交接班时段', '用能单元数', '状态'];
  const lines = rows.value.map((n, i) => [
    i + 1,
    n.code,
    n.name,
    SYS_LEVEL_NAMES[n.level - 1],
    n.parent ? SYS_ORG_BY_ID[n.parent].name : '—',
    n.leader,
    n.shift || '—',
    n.handover || '—',
    n.meters,
    n.status
  ].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '组织架构.csv';
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="sy-page">
    <div class="sy-toolbar">
      <span class="sy-label">组织名称</span>
      <input v-model="keyword" class="sy-input" type="text" placeholder="编码 / 名称 / 负责人" />
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="expandAll">展开全部</button>
        <button type="button" class="sy-btn" @click="collapseAll">收起</button>
        <button type="button" class="sy-btn is-primary" @click="exportCsv">导出组织</button>
      </div>
      <span class="sy-current">{{ title }} · 集团 / 分公司 / 单位 / 班组（{{ SHIFT_NAMES.join(' / ') }} 四班倒）</span>
    </div>

    <div class="sy-tabs">
      <button
        v-for="t in LEVEL_TABS"
        :key="t.key"
        type="button"
        class="sy-tab"
        :class="{ 'is-active': activeLevel === t.key }"
        @click="activeLevel = t.key"
      >{{ t.label }}</button>
      <span class="sy-scope">当前组织：{{ current.path.join(' / ') }}</span>
    </div>

    <div class="sy-kpis">
      <div class="sy-kpi">
        <span class="sy-kpi-label">组织节点总数</span>
        <strong class="sy-kpi-value">{{ fmt(SYS_ORG_TREE.length) }}<i>个</i></strong>
      </div>
      <div class="sy-kpi">
        <span class="sy-kpi-label">分公司 / 单位</span>
        <strong class="sy-kpi-value">{{ levelCounts[1] }}<i> / {{ levelCounts[2] }}</i></strong>
      </div>
      <div class="sy-kpi is-ok">
        <span class="sy-kpi-label">班组（四班倒）</span>
        <strong class="sy-kpi-value is-ok">{{ levelCounts[3] }}<i>个</i></strong>
      </div>
      <div class="sy-kpi">
        <span class="sy-kpi-label">在用组织</span>
        <strong class="sy-kpi-value">{{ fmt(SYS_ORG_TREE.filter(n => n.status === '在用').length) }}<i>个</i></strong>
      </div>
    </div>

    <div class="sy-body">
      <aside class="sy-tree">
        <div class="sy-tree-head">组织架构 · 四级树（{{ SYS_ORG_TREE.length }} 个节点）</div>
        <ul class="sy-tree-list">
          <li
            v-for="line in treeLines"
            :key="line.id"
            class="sy-tree-item"
            :class="{ 'is-active': line.active }"
            :style="{ paddingLeft: 6 + line.depth * 15 + 'px' }"
          >
            <span
              class="sy-arrow"
              :class="{ 'is-open': line.open, 'is-leaf': !line.hasChildren }"
              @click="toggle(line.id)"
            >{{ line.hasChildren ? (line.open ? '▾' : '▸') : '·' }}</span>
            <span class="sy-tree-tag" :class="`lv${line.level}`">{{ SYS_LEVEL_NAMES[line.level - 1] }}</span>
            <span class="sy-tree-label" :class="{ 'is-active': line.active }" @click="pick(line.id)">{{ line.name }}</span>
          </li>
        </ul>
      </aside>

      <div class="sy-main">
        <div class="sy-cards">
          <div class="sy-card">
            <span class="sy-card-label">组织编码</span>
            <strong class="sy-card-value sy-mono">{{ current.code }}</strong>
            <span class="sy-card-sub">{{ SYS_LEVEL_NAMES[current.level - 1] }} · {{ current.status }}</span>
          </div>
          <div class="sy-card">
            <span class="sy-card-label">负责人</span>
            <strong class="sy-card-value">{{ current.leader }}</strong>
            <span class="sy-card-sub">上级：{{ current.parent ? SYS_ORG_BY_ID[current.parent].name : '—' }}</span>
          </div>
          <div class="sy-card">
            <span class="sy-card-label">直接下级</span>
            <strong class="sy-card-value">{{ childrenCount }}<i style="font-size:12px;font-style:normal;color:#8ea6cc"> 个</i></strong>
            <span class="sy-card-sub">下级用能单元 {{ meterTotal }} 个</span>
          </div>
          <div class="sy-card">
            <span class="sy-card-label">班组制式</span>
            <strong class="sy-card-value">{{ current.shift || '四班三运转' }}</strong>
            <span class="sy-card-sub">交接班 {{ current.handover || '00:00 / 08:00 / 16:00' }}</span>
          </div>
        </div>

        <div class="sy-tablewrap">
          <table class="sy-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>组织编码</th>
                <th>组织名称</th>
                <th>层级</th>
                <th>上级组织</th>
                <th>负责人</th>
                <th>班组制式</th>
                <th>交接班时段</th>
                <th class="is-num">用能单元</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(n, i) in rows" :key="n.id" :class="{ 'is-off': n.status === '停用', 'is-picked': n.id === selected }">
                <td class="is-idx">{{ i + 1 }}</td>
                <td class="sy-mono">{{ n.code }}</td>
                <td class="sy-name">{{ n.name }}</td>
                <td><span class="sy-tag">{{ SYS_LEVEL_NAMES[n.level - 1] }}</span></td>
                <td>{{ n.parent ? SYS_ORG_BY_ID[n.parent].name : '—' }}</td>
                <td>{{ n.leader }}</td>
                <td>{{ n.shift || '—' }}</td>
                <td class="sy-mono">{{ n.handover || '—' }}</td>
                <td class="is-num">{{ n.meters }}</td>
                <td><span class="sy-status" :class="{ 'is-off': n.status === '停用' }">{{ n.status }}</span></td>
                <td><button type="button" class="sy-op" @click="pick(n.id)">查看下级</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sy-statbar">
      <span class="sy-stat-title">组织汇总</span>
      <span class="sy-stat-item">集团 <b>{{ levelCounts[0] }}</b></span>
      <span class="sy-stat-item">分公司 <b>{{ levelCounts[1] }}</b></span>
      <span class="sy-stat-item">单位 <b>{{ levelCounts[2] }}</b></span>
      <span class="sy-stat-item">班组 <b class="is-ok">{{ levelCounts[3] }}</b></span>
      <span class="sy-stat-item">当前列表 <b>{{ rows.length }}</b> 个 · 四级班组（A/B/C/D 四班倒）全覆盖</span>
    </div>
  </div>
</template>
