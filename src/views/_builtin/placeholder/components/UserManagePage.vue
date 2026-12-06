<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  USER_ROLES,
  SYS_LEVEL_NAMES,
  orgStore,
  orgPathOf,
  userStore,
  addUser,
  updateUser,
  removeUser,
  toggleUser,
  resetUserPassword,
  userOrgPath,
  type SysUser,
  type UserRole
} from '@/data/system-pages';

defineOptions({ name: 'UserManagePage' });

const props = defineProps<{
  pageKey: string;
  title: string;
  moduleTitle: string;
}>();

const keyword = ref('');
const roleFilter = ref<'全部' | UserRole>('全部');
const statusFilter = ref<'全部' | '在用' | '停用'>('全部');
const page = ref(1);
const pageSize = 12;
const dialogMode = ref<'add' | 'edit' | null>(null);
const editId = ref('');
const error = ref('');
const toast = ref('');
const form = reactive({
  account: '',
  name: '',
  orgId: 'g0',
  role: '单位填报员' as UserRole,
  phone: '',
  email: '',
  status: '在用' as '在用' | '停用'
});

const users = computed<SysUser[]>(() => userStore.list);

const filtered = computed<SysUser[]>(() => {
  const kw = keyword.value.trim().toLowerCase();
  return users.value.filter(u => {
    if (roleFilter.value !== '全部' && u.role !== roleFilter.value) return false;
    if (statusFilter.value !== '全部' && u.status !== statusFilter.value) return false;
    if (kw && !u.account.toLowerCase().includes(kw) && !u.name.toLowerCase().includes(kw) && !u.phone.includes(kw) && !userOrgPath(u).includes(kw)) return false;
    return true;
  });
});

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)));
const paged = computed(() => filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize));
const stats = computed(() => ({
  total: users.value.length,
  on: users.value.filter(u => u.status === '在用').length,
  off: users.value.filter(u => u.status === '停用').length,
  admin: users.value.filter(u => u.role === '集团管理员').length
}));

function changePage(delta: number) {
  page.value = Math.min(totalPages.value, Math.max(1, page.value + delta));
}
function resetFilter() {
  keyword.value = '';
  roleFilter.value = '全部';
  statusFilter.value = '全部';
  page.value = 1;
}
function flash(msg: string) {
  toast.value = msg;
  window.setTimeout(() => { toast.value = ''; }, 4000);
}
function openAdd() {
  dialogMode.value = 'add';
  editId.value = '';
  error.value = '';
  form.account = '';
  form.name = '';
  form.orgId = 'g0';
  form.role = '单位填报员';
  form.phone = '';
  form.email = '';
  form.status = '在用';
}
function openEdit(u: SysUser) {
  dialogMode.value = 'edit';
  editId.value = u.id;
  error.value = '';
  form.account = u.account;
  form.name = u.name;
  form.orgId = u.orgId;
  form.role = u.role;
  form.phone = u.phone;
  form.email = u.email;
  form.status = u.status;
}
function closeDialog() {
  dialogMode.value = null;
  error.value = '';
}
function save() {
  error.value = '';
  if (!form.account.trim() || !form.name.trim()) {
    error.value = '请填写账号与姓名';
    return;
  }
  if (users.value.some(u => u.account === form.account.trim() && u.id !== editId.value)) {
    error.value = '账号已存在，请更换';
    return;
  }
  const payload = {
    account: form.account.trim(),
    name: form.name.trim(),
    orgId: form.orgId,
    role: form.role,
    phone: form.phone.trim() || '—',
    email: form.email.trim() || `${form.account.trim()}@tgport.cn`,
    status: form.status
  };
  if (dialogMode.value === 'add') {
    addUser(payload);
    page.value = 1;
    flash(`已新增账号：${payload.account}`);
  } else {
    updateUser(editId.value, payload);
    flash('账号信息已保存');
  }
  closeDialog();
}
function del(u: SysUser) {
  removeUser(u.id);
  if (page.value > totalPages.value) page.value = totalPages.value;
  flash(`已删除账号：${u.account}`);
}
function resetPwd(u: SysUser) {
  const pwd = resetUserPassword(u.id);
  flash(`已重置 ${u.account} 的登录密码：${pwd}`);
}
function exportCsv() {
  const head = ['序号', '账号', '姓名', '所属组织', '角色', '手机', '邮箱', '状态', '创建日期', '最后登录'];
  const lines = filtered.value.map((u, i) => [i + 1, u.account, u.name, userOrgPath(u), u.role, u.phone, u.email, u.status, u.created, u.last].join(','));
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
    <div class="sy-toolbar is-config">
      <span class="sy-label">账号 / 姓名</span>
      <input v-model="keyword" class="sy-input" type="text" placeholder="账号、姓名、手机或所属组织" />
      <span class="sy-label">角色</span>
      <select v-model="roleFilter" class="sy-select" data-field="role">
        <option value="全部">全部角色</option>
        <option v-for="r in USER_ROLES" :key="r" :value="r">{{ r }}</option>
      </select>
      <span class="sy-label">状态</span>
      <select v-model="statusFilter" class="sy-select" data-field="status">
        <option value="全部">全部状态</option>
        <option value="在用">在用</option>
        <option value="停用">停用</option>
      </select>
      <div class="sy-actions">
        <button type="button" class="sy-btn" @click="resetFilter">重置</button>
        <button type="button" class="sy-btn" @click="exportCsv">导出用户</button>
        <button type="button" class="sy-btn is-primary" @click="openAdd">新增用户</button>
      </div>
      <span class="sy-current">{{ title }} · 账号、角色与所属组织维护</span>
    </div>

    <div class="sy-body">
      <div class="sy-main">
        <div class="sy-subbar">
          <span class="sy-subbar-title">账号列表</span>
          <span class="sy-subbar-path">共 {{ filtered.length }} 个账号 · 按所属组织授予角色</span>
          <div class="sy-actions"><span v-if="toast" class="sy-toast">{{ toast }}</span></div>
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
                <th>手机</th>
                <th>邮箱</th>
                <th>状态</th>
                <th>创建日期</th>
                <th>最后登录</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(u, i) in paged" :key="u.id" :class="{ 'is-off': u.status === '停用' }">
                <td class="is-idx">{{ (page - 1) * pageSize + i + 1 }}</td>
                <td class="sy-mono">{{ u.account }}</td>
                <td class="sy-name">{{ u.name }}</td>
                <td>{{ userOrgPath(u) }}</td>
                <td><span class="sy-tag">{{ u.role }}</span></td>
                <td class="sy-mono">{{ u.phone }}</td>
                <td class="sy-mono">{{ u.email }}</td>
                <td><span class="sy-status" :class="{ 'is-off': u.status === '停用' }">{{ u.status }}</span></td>
                <td class="sy-mono">{{ u.created }}</td>
                <td class="sy-mono">{{ u.last }}</td>
                <td>
                  <button type="button" class="sy-link" @click="openEdit(u)">编辑</button>
                  <button type="button" class="sy-link" @click="resetPwd(u)">重置密码</button>
                  <button type="button" class="sy-link" @click="toggleUser(u.id)">{{ u.status === '在用' ? '停用' : '启用' }}</button>
                  <button type="button" class="sy-link is-danger" @click="del(u)">删除</button>
                </td>
              </tr>
              <tr v-if="paged.length === 0"><td colspan="11" class="sy-empty">没有符合条件的账号</td></tr>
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

    <div class="sy-mini">
      <span>账号总数 <b>{{ stats.total }}</b></span>
      <span>在用 <b>{{ stats.on }}</b></span>
      <span>停用 <b>{{ stats.off }}</b></span>
      <span>集团管理员 <b>{{ stats.admin }}</b></span>
      <span>角色 <b>{{ USER_ROLES.length }}</b> 类</span>
      <span class="is-right">所属组织取自组织架构 · {{ SYS_LEVEL_NAMES.join(' / ') }}</span>
    </div>

    <div v-if="dialogMode" class="sy-modal" @click.self="closeDialog">
      <div class="sy-dialog">
        <div class="sy-dialog-head">
          <span>{{ dialogMode === 'add' ? '新增用户' : '编辑用户' }}</span>
          <button type="button" class="sy-dialog-close" @click="closeDialog">×</button>
        </div>
        <div class="sy-dialog-body">
          <div class="sy-form">
            <div class="sy-form-item">
              <span class="sy-form-label">登录账号<i>*</i></span>
              <input v-model="form.account" class="sy-form-input" type="text" data-field="account" placeholder="请输入登录账号" />
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">姓名<i>*</i></span>
              <input v-model="form.name" class="sy-form-input" type="text" data-field="name" placeholder="请输入姓名" />
            </div>
            <div class="sy-form-item is-full">
              <span class="sy-form-label">所属组织</span>
              <select v-model="form.orgId" class="sy-form-select" data-field="orgId">
                <option v-for="n in orgStore.list" :key="n.id" :value="n.id">{{ SYS_LEVEL_NAMES[n.level - 1] }} · {{ orgPathOf(n.id) }}</option>
              </select>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">角色</span>
              <select v-model="form.role" class="sy-form-select" data-field="role">
                <option v-for="r in USER_ROLES" :key="r" :value="r">{{ r }}</option>
              </select>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">状态</span>
              <select v-model="form.status" class="sy-form-select" data-field="status">
                <option value="在用">在用</option>
                <option value="停用">停用</option>
              </select>
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">手机</span>
              <input v-model="form.phone" class="sy-form-input" type="text" data-field="phone" placeholder="请输入手机号" />
            </div>
            <div class="sy-form-item">
              <span class="sy-form-label">邮箱</span>
              <input v-model="form.email" class="sy-form-input" type="text" data-field="email" placeholder="留空则按账号生成" />
            </div>
            <div class="sy-form-item is-full"><span class="sy-form-error">{{ error }}</span></div>
          </div>
        </div>
        <div class="sy-dialog-foot">
          <button type="button" class="sy-btn" @click="closeDialog">取消</button>
          <button type="button" class="sy-btn is-primary" @click="save">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>
