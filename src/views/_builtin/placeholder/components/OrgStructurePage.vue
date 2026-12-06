<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  SYS_LEVEL_NAMES,
  orgStore,
  orgById,
  orgChildrenOf,
  orgPathOf,
  orgLevelCounts,
  nextLevelOf,
  addOrg,
  updateOrg,
  removeOrg,
  toggleOrg,
  type SysOrg
} from '@/data/system-pages';

defineOptions({ name: 'OrgStructurePage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const keyword = ref('');
const selected = ref('g0');
const expanded = ref<Set<string>>(new Set(['g0', 'b1', 'b1-u1', 'b2']));
const dialogMode = ref<'add' | 'edit' | null>(null);
const editId = ref('');
const error = ref('');
const toast = ref('');
const form = reactive({ code: '', name: '', leader: '', status: '在用' as '在用' | '停用' });

interface TreeLine {
  id: string;
  name: string;
  level: number;
  depth: number;
  hasChildren: boolean;
  open: boolean;
  active: boolean;
  status: string;
}

const treeLines = computed<TreeLine[]>(() => {
  const out: TreeLine[] = [];
  const walk = (id: string, depth: number) => {
    const node = orgById(id);
    if (!node) return;
    const kids = orgChildrenOf(id);
    out.push({
      id,
      name: node.name,
      level: node.level,
      depth,
      hasChildren: kids.length > 0,
      open: expanded.value.has(id),
      active: selected.value === id,
      status: node.status
    });
    if (expanded.value.has(id)) kids.forEach(k => walk(k.id, depth + 1));
  };
  walk('g0', 0);
  return out;
});

const current = computed(() => orgById(selected.value) || orgStore.list[0]);
const currentLevelName = computed(() => SYS_LEVEL_NAMES[current.value.level - 1]);
const nextLevel = computed(() => nextLevelOf(selected.value));
const nextLevelName = computed(() => (nextLevel.value ? SYS_LEVEL_NAMES[nextLevel.value - 1] : '班组为末级'));
const counts = computed(() => orgLevelCounts());

/** 关键字搜索时列出全树匹配项；否则列出当前节点的直接下级 */
const rows = computed<SysOrg[]>(() => {
  const kw = keyword.value.trim().toLowerCase();
  if (kw) {
    return orgStore.list.filter(n =>
      n.code.toLowerCase().includes(kw) || n.name.toLowerCase().includes(kw) || n.leader.includes(kw)
    );
  }
  return orgChildrenOf(selected.value);
});

function toggle(id: string) {
  const next = new Set(expanded.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expanded.value = next;
}
function pick(id: string) {
  selected.value = id;
  const next = new Set(expanded.value);
  next.add(id);
  expanded.value = next;
}
function expandAll() {
  expanded.value = new Set(orgStore.list.filter(n => n.level < 4 && orgChildrenOf(n.id).length > 0).map(n => n.id));
}
function collapseAll() {
  expanded.value = new Set(['g0']);
}
function flash(msg: string) {
  toast.value = msg;
  window.setTimeout(() => { toast.value = ''; }, 4000);
}
function openAdd() {
  if (!nextLevel.value) return;
  dialogMode.value = 'add';
  editId.value = '';
  error.value = '';
  form.code = '';
  form.name = '';
  form.leader = '';
  form.status = '在用';
}
function openEdit(n: SysOrg) {
  dialogMode.value = 'edit';
  editId.value = n.id;
  error.value = '';
  form.code = n.code;
  form.name = n.name;
  form.leader = n.leader;
  form.status = n.status;
}
function closeDialog() {
  dialogMode.value = null;
  error.value = '';
}
function save() {
  error.value = '';
  if (!form.code.trim() || !form.name.trim()) {
    error.value = '请填写组织编码与组织名称';
    return;
  }
  const duplicate = orgStore.list.some(n => n.code === form.code.trim() && n.id !== editId.value);
  if (duplicate) {
    error.value = '组织编码已存在，请更换';
    return;
  }
  if (dialogMode.value === 'add') {
    const item = addOrg({
      parent: selected.value,
      code: form.code.trim(),
      name: form.name.trim(),
      leader: form.leader.trim() || '—',
      status: form.status
    });
    if (item) {
      const next = new Set(expanded.value);
      next.add(selected.value);
      expanded.value = next;
      flash(`已新增${SYS_LEVEL_NAMES[item.level - 1]}：${item.name}`);
    }
  } else {
    updateOrg(editId.value, {
      code: form.code.trim(),
      name: form.name.trim(),
      leader: form.leader.trim() || '—',
      status: form.status
    });
    flash('组织信息已保存');
  }
  closeDialog();
}
function del(n: SysOrg) {
  const ok = removeOrg(n.id);
  flash(ok ? `已删除组织：${n.name}` : '该节点存在下级组织，请先删除下级');
}
function exportCsv() {
  const head = ['序号', '组织编码', '组织名称', '组织层级', '上级组织', '负责人', '状态', '创建日期'];
  const lines = rows.value.map((n, i) => [
    i + 1, n.code, n.name, SYS_LEVEL_NAMES[n.level - 1],
    n.parent ? (orgById(n.parent)?.name || '—') : '—',
    n.leader, n.status, n.created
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
    <div class="sy-toolbar is-config">
      <span class="sy-label">组织名称</span>
      <input v-model="keyword" class="sy-input" type="text" placeholder="编码 / 名称 / 负责人" />
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="expandAll">展开全部</button>
        <button type="button" class="sy-btn" @click="collapseAll">收起</button>
        <button type="button" class="sy-btn" @click="exportCsv">导出组织</button>
        <button type="button" class="sy-btn is-primary" :disabled="!nextLevel" @click="openAdd">新增下级</button>
      </div>
      <span class="sy-current">{{ title }} · {{ SYS_LEVEL_NAMES.join(' / ') }} 四级维护</span>
    </div>

    <div class="sy-body">
      <aside class="sy-tree">
        <div class="sy-tree-head">组织架构 · 四级树（{{ orgStore.list.length }} 个节点）</div>
        <ul class="sy-tree-list">
          <li
            v-for="line in treeLines"
            :key="line.id"
            class="sy-tree-item"
            :class="{ 'is-active': line.active, 'sy-mask-off': line.status === '停用' }"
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
        <div class="sy-info">
          <div class="sy-info-item"><span class="sy-info-label">当前组织</span><strong class="sy-info-value is-blue">{{ current.name }}</strong></div>
          <div class="sy-info-item"><span class="sy-info-label">组织编码</span><span class="sy-info-value sy-mono">{{ current.code }}</span></div>
          <div class="sy-info-item"><span class="sy-info-label">层级</span><span class="sy-info-value">{{ currentLevelName }}</span></div>
          <div class="sy-info-item"><span class="sy-info-label">负责人</span><span class="sy-info-value">{{ current.leader }}</span></div>
          <div class="sy-info-item"><span class="sy-info-label">状态</span><span class="sy-info-value">{{ current.status }}</span></div>
          <div class="sy-info-item"><span class="sy-info-label">直接下级</span><span class="sy-info-value">{{ orgChildrenOf(selected).length }} 个</span></div>
        </div>

        <div class="sy-subbar">
          <span class="sy-subbar-title">{{ keyword ? '搜索结果' : '下级组织' }}</span>
          <span class="sy-subbar-path">{{ orgPathOf(selected) }}</span>
          <div class="sy-actions">
            <button type="button" class="sy-btn" @click="openEdit(current)">编辑当前节点</button>
            <button type="button" class="sy-btn is-primary" :disabled="!nextLevel" @click="openAdd">新增{{ nextLevelName }}</button>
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
                <th>状态</th>
                <th>创建日期</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(n, i) in rows" :key="n.id" :class="{ 'is-off': n.status === '停用', 'is-picked': n.id === selected }">
                <td class="is-idx">{{ i + 1 }}</td>
                <td class="sy-mono">{{ n.code }}</td>
                <td class="sy-name">{{ n.name }}</td>
                <td><span class="sy-tag">{{ SYS_LEVEL_NAMES[n.level - 1] }}</span></td>
                <td>{{ n.parent ? (orgById(n.parent)?.name || '—') : '—' }}</td>
                <td>{{ n.leader }}</td>
                <td><span class="sy-status" :class="{ 'is-off': n.status === '停用' }">{{ n.status }}</span></td>
                <td class="sy-mono">{{ n.created }}</td>
                <td>
                  <button type="button" class="sy-link" @click="pick(n.id)">查看下级</button>
                  <button type="button" class="sy-link" @click="openEdit(n)">编辑</button>
                  <button type="button" class="sy-link" @click="toggleOrg(n.id)">{{ n.status === '在用' ? '停用' : '启用' }}</button>
                  <button type="button" class="sy-link is-danger" @click="del(n)">删除</button>
                </td>
              </tr>
              <tr v-if="rows.length === 0"><td colspan="9" class="sy-empty">{{ nextLevel ? '当前节点暂无下级组织' : '班组为末级，不再设置下级组织' }}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="sy-mini">
      <span>集团 <b>{{ counts[0] }}</b></span>
      <span>分公司 <b>{{ counts[1] }}</b></span>
      <span>单位 <b>{{ counts[2] }}</b></span>
      <span>班组 <b>{{ counts[3] }}</b></span>
      <span>共 <b>{{ orgStore.list.length }}</b> 个节点 · 当前列表 <b>{{ rows.length }}</b> 条</span>
      <span class="is-right">{{ SYS_LEVEL_NAMES.join(' → ') }} · 班组为末级</span>
    </div>

    <div v-if="dialogMode" class="sy-modal" @click.self="closeDialog">
      <div class="sy-dialog">
        <div class="sy-dialog-head">
          <span>{{ dialogMode === 'add' ? '新增' + nextLevelName : '编辑组织' }}</span>
          <button type="button" class="sy-dialog-close" @click="closeDialog">×</button>
        </div>
        <div class="sy-dialog-body">
          <div class="sy-form">
            <div class="sy-form-item">
              <span class="sy-form-label">组织编码<i>*</i></span>
              <input v-model="form.code" class="sy-form-input" type="text" data-field="code" placeholder="如 TG-05" />
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">组织名称<i>*</i></span>
              <input v-model="form.name" class="sy-form-input" type="text" data-field="name" placeholder="请输入组织名称" />
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">组织层级</span>
              <span class="sy-form-readonly">{{ dialogMode === 'add' ? nextLevelName : currentLevelName }}</span>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">上级组织</span>
              <span class="sy-form-readonly">{{ dialogMode === 'add' ? orgPathOf(selected) : (current.parent ? orgPathOf(current.parent) : '—') }}</span>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">负责人</span>
              <input v-model="form.leader" class="sy-form-input" type="text" data-field="leader" placeholder="请输入负责人" />
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">状态</span>
              <select v-model="form.status" class="sy-form-select" data-field="status">
                <option value="在用">在用</option>
                <option value="停用">停用</option>
              </select>
            </div>
            <div class="sy-form-item is-full"><span class="sy-form-error">{{ error }}</span></div>
          </div>
        </div>
        <div class="sy-dialog-foot">
          <span v-if="toast" class="sy-toast">{{ toast }}</span>
          <button type="button" class="sy-btn" @click="closeDialog">取消</button>
          <button type="button" class="sy-btn is-primary" @click="save">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>
