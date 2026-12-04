<script setup lang="ts">
import { computed, ref } from 'vue';
import { buildUsers, USER_ROLES, SYS_LEVEL_NAMES, SYS_ORG_BY_ID, type SysUser, type UserRole } from '@/data/system-pages';

defineOptions({ name: 'UserManagePage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const initial = new Date();
const year = ref(initial.getFullYear());
const month = ref(initial.getMonth() + 1);
const refresh = ref(0);
const keyword = ref('');
const roleFilter = ref<'全部' | UserRole>('全部');
const statusFilter = ref<'全部' | '在用' | '停用'>('全部');
const levelFilter = ref<0 | 1 | 2 | 3 | 4>(0);
const editing = ref(false);
const pageSize = 12;
const page = ref(1);
const statusOverride = ref<Record<string, '在用' | '停用'>>({});

function fmt(n: number): string {
  return Number(n || 0).toLocaleString('zh-CN');
}

const users = computed<SysUser[]>(() =>
  buildUsers(year.value, month.value, refresh.value).map(u => ({ ...u, status: statusOverride.value[u.id] || u.status }))
);

const filtered = computed<SysUser[]>(() => {
  const kw = keyword.value.trim().toLowerCase();
  return users.value.filter(u => {
    if (roleFilter.value !== '全部' && u.role !== roleFilter.value) return false;
    if (statusFilter.value !== '全部' && u.status !== statusFilter.value) return false;
    if (kw && !u.account.toLowerCase().includes(kw) && !u.name.includes(kw) && !u.orgPath.includes(kw)) return false;
    if (levelFilter.value !== 0 && SYS_ORG_BY_ID[u.orgId]?.level !== levelFilter.value) return false;
    return true;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize));

const stats = computed(() => {
  const all = users.value;
  return {
    total: all.length,
    on: all.filter(u => u.status === '在用').length,
    off: all.filter(u => u.status === '停用').length,
    admin: all.filter(u => u.role === '集团管理员').length
  };
});

function changePage(delta: number) {
  const next = Math.min(totalPages.value, Math.max(1, page.value + delta));
  page.value = next;
}
function resetFilter() {
  keyword.value = '';
  roleFilter.value = '全部';
  statusFilter.value = '全部';
  page.value = 1;
}
function toggleEdit() {
  editing.value = !editing.value;
}
function pickLevel(lv: number) {
  levelFilter.value = lv as 0 | 1 | 2 | 3 | 4;
}
function toggleStatus(u: SysUser) {
  const next = u.status === '在用' ? '停用' : '在用';
  statusOverride.value = { ...statusOverride.value, [u.id]: next };
}

function exportCsv() {
  const head = ['序号', '账号', '姓名', '所属组织', '角色', '数据权限范围', '状态', '最后登录', '联系电话'];
  const lines = filtered.value.map((u, i) => [i + 1, u.account, u.name, u.orgPath, u.role, u.scope, u.status, u.last, u.phone].join(','));
  const blob = new Blob(['\uFEFF' + [head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '用户管理.csv';
  a.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <div class="sy-page">
    <div class="sy-toolbar">
      <span class="sy-label">账号 / 姓名</span>
      <input v-model="keyword" class="sy-input" type="text" placeholder="账号、姓名或所属组织" />
      <span class="sy-label">角色</span>
      <select v-model="roleFilter" class="sy-select">
        <option value="全部">全部角色</option>
        <option v-for="r in USER_ROLES" :key="r" :value="r">{{ r }}</option>
      </select>
      <span class="sy-label">状态</span>
      <select v-model="statusFilter" class="sy-select">
        <option value="全部">全部状态</option>
        <option value="在用">在用</option>
        <option value="停用">停用</option>
      </select>
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="resetFilter">重置</button>
        <button type="button" class="sy-btn" :class="{ 'is-on': editing }" @click="toggleEdit">{{ editing ? '完成编辑' : '编辑用户' }}</button>
        <button type="button" class="sy-btn is-primary" @click="exportCsv">导出用户</button>
      </div>
      <span class="sy-current">{{ title }} · 按四级组织授予数据权限（集团 / 分公司 / 单位 / 班组）</span>
    </div>

    <div class="sy-tabs">
      <button type="button" class="sy-tab" :class="{ 'is-active': levelFilter === 0 }" @click="levelFilter = 0">全部层级</button>
      <button v-for="(lv, i) in SYS_LEVEL_NAMES" :key="lv" type="button" class="sy-tab" :class="{ 'is-active': levelFilter === i + 1 }" @click="pickLevel(i + 1)">{{ lv }}权限</button>
      <span class="sy-scope">共 {{ filtered.length }} 个账号 · 当前第 {{ page }} / {{ totalPages }} 页</span>
    </div>

    <div class="sy-kpis">
      <div class="sy-kpi">
        <span class="sy-kpi-label">账号总数</span>
        <strong class="sy-kpi-value">{{ fmt(stats.total) }}<i>个</i></strong>
      </div>
      <div class="sy-kpi is-ok">
        <span class="sy-kpi-label">在用账号</span>
        <strong class="sy-kpi-value is-ok">{{ fmt(stats.on) }}<i>个</i></strong>
      </div>
      <div class="sy-kpi is-warn">
        <span class="sy-kpi-label">停用账号</span>
        <strong class="sy-kpi-value is-warn">{{ fmt(stats.off) }}<i>个</i></strong>
      </div>
      <div class="sy-kpi">
        <span class="sy-kpi-label">集团管理员</span>
        <strong class="sy-kpi-value">{{ fmt(stats.admin) }}<i>个</i></strong>
      </div>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-panel">
          <div class="sy-panel-title">数据权限模型 · 四级组织逐层收敛</div>
          <div class="sy-panel-row">
            <span class="sy-tag">集团管理员 → 全集团</span>
            <span class="sy-tag">分公司管理员 → 本分公司及下级</span>
            <span class="sy-tag">单位填报员 → 本单位</span>
            <span class="sy-tag">班组查看员 → 本班组</span>
            <span class="sy-tag">审计员 → 全集团只读</span>
            <span class="sy-hint">权限沿组织树下卷，账号仅可见其层级路径内的数据</span>
          </div>
        </div>

        <div class="sy-tablewrap">
          <table class="sy-table">
            <thead>
              <tr>
                <th class="is-idx">序号</th>
                <th>账号</th>
                <th>姓名</th>
                <th>所属组织</th>
                <th>角色</th>
                <th>数据权限范围</th>
                <th>状态</th>
                <th>最后登录</th>
                <th>联系电话</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(u, i) in paged" :key="u.id" :class="{ 'is-off': u.status === '停用' }">
                <td class="is-idx">{{ (page - 1) * pageSize + i + 1 }}</td>
                <td class="sy-mono">{{ u.account }}</td>
                <td class="sy-name">{{ u.name }}</td>
                <td>{{ u.orgPath }}</td>
                <td><span class="sy-tag">{{ u.role }}</span></td>
                <td>{{ u.scope }}</td>
                <td><span class="sy-status" :class="{ 'is-off': u.status === '停用' }">{{ u.status }}</span></td>
                <td class="sy-mono">{{ u.last }}</td>
                <td class="sy-mono">{{ u.phone }}</td>
                <td><button type="button" class="sy-op" :disabled="!editing" @click="toggleStatus(u)">{{ editing ? '切换状态' : '查看' }}</button></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="sy-pager">
          <button type="button" class="sy-btn" @click="changePage(-1)">上一页</button>
          <span>第 <b>{{ page }}</b> / {{ totalPages }} 页 · 共 <b>{{ filtered.length }}</b> 条</span>
          <button type="button" class="sy-btn" @click="changePage(1)">下一页</button>
        </div>
      </div>
    </div>

    <div class="sy-statbar">
      <span class="sy-stat-title">账号汇总</span>
      <span class="sy-stat-item">在用 <b class="is-ok">{{ stats.on }}</b></span>
      <span class="sy-stat-item">停用 <b class="is-warn">{{ stats.off }}</b></span>
      <span class="sy-stat-item">集团管理员 <b>{{ stats.admin }}</b></span>
      <span class="sy-stat-item">分公司 / 单位 / 班组三级权限覆盖 <b>4</b> 层组织</span>
      <span class="sy-stat-total">{{ title }} · {{ year }} 年 {{ month }} 月</span>
    </div>
  </div>
</template>
