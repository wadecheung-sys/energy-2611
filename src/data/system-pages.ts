/**
 * 系统管理 · 四级组织 / 用户 / 操作日志 的初始数据与可维护 store
 * ----------------------------------------------------------------
 * 组织层级：集团 → 分公司 → 单位 → 班组
 * 三份数据均为模块级共享单例，组织架构页的维护结果会同步到用户与日志。
 */
import { reactive } from 'vue';
import { hash32, pad2 } from '@/data/org-energy';

export const SYS_LEVEL_NAMES = ['集团', '分公司', '单位', '班组'] as const;
export type SysLevel = 1 | 2 | 3 | 4;

export interface SysOrg {
  id: string;
  code: string;
  name: string;
  level: SysLevel;
  parent: string | null;
  leader: string;
  status: '在用' | '停用';
  created: string;
  order: number;
}

export const SHIFT_NAMES = ['A 班', 'B 班', 'C 班', 'D 班'] as const;

interface BranchDef {
  id: string;
  name: string;
  leader: string;
  units: Array<{ name: string; leader: string }>;
}
const BRANCH_DEFS: BranchDef[] = [
  { id: 'b1', name: '一公司', leader: '王建国', units: [{ name: '矿石码头', leader: '李海涛' }, { name: '杂货码头', leader: '张卫东' }] },
  { id: 'b2', name: '二公司', leader: '刘振华', units: [{ name: '集装箱码头', leader: '陈志强' }, { name: '散货作业区', leader: '赵宏伟' }] },
  { id: 'b3', name: '煤炭公司', leader: '孙德胜', units: [{ name: '翻车机房', leader: '周立新' }, { name: '堆场', leader: '吴国平' }] },
  { id: 'b4', name: '铁路公司', leader: '郑光明', units: [{ name: '信号楼', leader: '徐文斌' }, { name: '机车整备', leader: '马俊峰' }] }
];

function buildOrgTree(): SysOrg[] {
  const list: SysOrg[] = [];
  list.push({ id: 'g0', code: '唐港', name: '唐港集团', level: 1, parent: null, leader: '集团能源中心', status: '在用', created: '2026-01-01', order: 1 });
  BRANCH_DEFS.forEach((b, bi) => {
    const bid = b.id;
    const bcode = `唐港-${pad2(bi + 1)}`;
    list.push({ id: bid, code: bcode, name: b.name, level: 2, parent: 'g0', leader: b.leader, status: '在用', created: '2026-01-01', order: bi + 1 });
    b.units.forEach((u, ui) => {
      const uid = `${bid}-u${ui + 1}`;
      const ucode = `${bcode}-${pad2(ui + 1)}`;
      list.push({ id: uid, code: ucode, name: u.name, level: 3, parent: bid, leader: u.leader, status: '在用', created: '2026-01-01', order: ui + 1 });
      SHIFT_NAMES.forEach((s, si) => {
        list.push({
          id: `${uid}-t${si + 1}`,
          code: `${ucode}-${s.charAt(0)}`,
          name: `${u.name} ${s}`,
          level: 4,
          parent: uid,
          leader: `${u.leader} · ${s}长`,
          status: '在用',
          created: '2026-01-01',
          order: si + 1
        });
      });
    });
  });
  return list;
}

function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const orgStore = reactive<{ list: SysOrg[]; seq: number }>({
  list: buildOrgTree(),
  seq: 100
});

export function orgById(id: string): SysOrg | undefined {
  return orgStore.list.find(n => n.id === id);
}

export function orgChildrenOf(id: string): SysOrg[] {
  return orgStore.list.filter(n => n.parent === id).sort((a, b) => a.order - b.order);
}

export function orgDescendants(id: string): string[] {
  const out = [id];
  orgChildrenOf(id).forEach(c => out.push(...orgDescendants(c.id)));
  return out;
}

export function orgPathOf(id: string): string {
  const names: string[] = [];
  let cur = orgById(id);
  while (cur) {
    names.unshift(cur.name);
    cur = cur.parent ? orgById(cur.parent) : undefined;
  }
  return names.join(' / ');
}

export function orgLevelCounts(): number[] {
  return [1, 2, 3, 4].map(lv => orgStore.list.filter(n => n.level === lv).length);
}

/** 当前节点可新增的下级层级；班组为末级，返回 null */
export function nextLevelOf(id: string): SysLevel | null {
  const n = orgById(id);
  if (!n || n.level >= 4) return null;
  return (n.level + 1) as SysLevel;
}

export function addOrg(input: { parent: string; code: string; name: string; leader: string; status: '在用' | '停用' }): SysOrg | null {
  const lv = nextLevelOf(input.parent);
  if (!lv) return null;
  orgStore.seq += 1;
  const item: SysOrg = {
    id: 'o' + orgStore.seq,
    code: input.code,
    name: input.name,
    level: lv,
    parent: input.parent,
    leader: input.leader,
    status: input.status,
    created: today(),
    order: orgChildrenOf(input.parent).length + 1
  };
  orgStore.list.push(item);
  return item;
}

export function updateOrg(id: string, patch: Partial<Pick<SysOrg, 'code' | 'name' | 'leader' | 'status'>>): void {
  const row = orgById(id);
  if (row) Object.assign(row, patch);
}

/** 有下级或集团根节点不允许删除 */
export function removeOrg(id: string): boolean {
  if (orgChildrenOf(id).length > 0) return false;
  const i = orgStore.list.findIndex(n => n.id === id);
  if (i < 0 || orgStore.list[i].level === 1) return false;
  orgStore.list.splice(i, 1);
  return true;
}

export function toggleOrg(id: string): void {
  const row = orgById(id);
  if (row) row.status = row.status === '在用' ? '停用' : '启用';
}

/* ------------------------------------------------------------------ 用户管理 */
export const USER_ROLES = ['集团管理员', '分公司管理员', '单位填报员', '班组查看员', '审计员'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export interface SysUser {
  id: string;
  account: string;
  name: string;
  orgId: string;
  role: UserRole;
  phone: string;
  email: string;
  status: '在用' | '停用';
  created: string;
  last: string;
}

const FAMILY = ['王', '李', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗', '郑', '梁', '谢', '宋'];
const GIVEN = ['伟', '芳', '娜', '敏', '静', '强', '磊', '洋', '艳', '勇', '军', '杰', '娟', '涛', '明', '超', '秀英', '霞', '平', '刚', '桂英', '建华', '文博', '思远'];

function buildUsers(): SysUser[] {
  const out: SysUser[] = [];
  const n = 24;
  for (let i = 0; i < n; i += 1) {
    const seed = hash32(`sysuser|${i}`);
    const org = orgStore.list[1 + ((seed >>> 3) % (orgStore.list.length - 1))];
    const role = USER_ROLES[(seed >>> 7) % USER_ROLES.length];
    const name = FAMILY[i % FAMILY.length] + GIVEN[(seed >>> 11) % GIVEN.length];
    const account = ['集团管理', '能源专工', '台账填报', '表计巡检', '双碳核算', '审计复核'][i % 6] + pad2(i + 1);
    const hh = 7 + ((seed >>> 15) % 12);
    const mm = (seed >>> 21) % 60;
    out.push({
      id: `U${pad2(i + 1)}`,
      account,
      name,
      orgId: org.id,
      role,
      phone: `13${(seed >>> 9) % 10}${(seed >>> 13) % 10}${(seed >>> 17) % 10}****${(seed >>> 23) % 10}${(seed >>> 25) % 10}${(seed >>> 27) % 10}${(seed >>> 29) % 10}`,
      email: `${account}@唐港集团.中国`,
      status: (seed >>> 5) % 11 === 0 ? '停用' : '在用',
      created: `2026-${pad2(1 + ((seed >>> 19) % 6))}-${pad2(1 + ((seed >>> 23) % 28))}`,
      last: `2026-12-${pad2(1 + ((seed >>> 3) % 7))} ${pad2(hh)}:${pad2(mm)}`
    });
  }
  return out;
}

export const userStore = reactive<{ list: SysUser[]; seq: number }>({
  list: buildUsers(),
  seq: 100
});

export function addUser(input: Omit<SysUser, 'id' | 'created' | 'last'>): SysUser {
  userStore.seq += 1;
  const item: SysUser = {
    ...input,
    id: 'U' + userStore.seq,
    created: today(),
    last: '—'
  };
  userStore.list.unshift(item);
  return item;
}

export function updateUser(id: string, patch: Partial<SysUser>): void {
  const row = userStore.list.find(u => u.id === id);
  if (row) Object.assign(row, patch);
}

export function removeUser(id: string): void {
  const i = userStore.list.findIndex(u => u.id === id);
  if (i >= 0) userStore.list.splice(i, 1);
}

export function toggleUser(id: string): void {
  const row = userStore.list.find(u => u.id === id);
  if (row) row.status = row.status === '在用' ? '停用' : '启用';
}

/** 重置密码、返回新密码，并写入一条操作留痕 */
export function resetUserPassword(id: string): string {
  const row = userStore.list.find(u => u.id === id);
  const pwd = 'Tg@' + String(100000 + (hash32(id + '|pwd') % 899999));
  logStore.list.unshift({
    id: 'L' + (logStore.list.length + 1),
    time: today() + ' ' + new Date().toTimeString().slice(0, 8),
    operator: '系统管理员',
    org: row ? orgPathOf(row.orgId).split(' / ').slice(0, 3).join(' / ') : '集团',
    module: '用户管理',
    action: '重置密码',
    detail: `重置账号 ${row ? row.account : id} 的登录密码`,
    ip: '10.18.2.36',
    result: '成功',
    cost: 86,
    agent: '浏览器 / 客户端'
  });
  return pwd;
}

export function userOrgPath(u: SysUser): string {
  return orgPathOf(u.orgId) || '—';
}

/* ------------------------------------------------------------------ 操作日志 */
export const LOG_MODULES = [
  '首页驾驶舱', '数据监测', '数据台账', '能耗分析', '能耗监测', '双碳管理', '能耗报表', '节能分析',
  '组织架构', '用户管理', '班组排班', '折算系数', '操作日志', '报警管理'
];
export const LOG_ACTIONS = ['登录', '查询', '新增', '编辑', '删除', '导入', '导出', '审批', '重置密码', '启停用'];

export interface OpLog {
  id: string;
  time: string;
  operator: string;
  org: string;
  module: string;
  action: string;
  detail: string;
  ip: string;
  result: '成功' | '失败';
  cost: number;
  agent: string;
}

function buildLogs(): OpLog[] {
  const out: OpLog[] = [];
  const n = 56;
  for (let i = 0; i < n; i += 1) {
    const seed = hash32(`syslog|${i}`);
    const day = 1 + ((seed >>> 3) % 7);
    const hh = (seed >>> 7) % 24;
    const mm = (seed >>> 11) % 60;
    const ss = (seed >>> 15) % 60;
    const module = LOG_MODULES[(seed >>> 5) % LOG_MODULES.length];
    const action = LOG_ACTIONS[(seed >>> 9) % LOG_ACTIONS.length];
    const user = FAMILY[(seed >>> 13) % FAMILY.length] + GIVEN[(seed >>> 17) % GIVEN.length];
    const org = orgPathOf(orgStore.list[1 + ((seed >>> 19) % (orgStore.list.length - 1))].id).split(' / ').slice(0, 3).join(' / ');
    const failed = (seed >>> 21) % 13 === 0;
    out.push({
      id: `L${pad2(n - i)}`,
      time: `2026-12-${pad2(day)} ${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`,
      operator: user,
      org,
      module,
      action,
      detail: `${module} · ${action}${action === '导出' ? ' 报表文件' : action === '导入' ? ' 台账数据' : ''}`,
      ip: `10.${18 + ((seed >>> 23) % 8)}.${(seed >>> 25) % 255}.${1 + ((seed >>> 27) % 254)}`,
      result: failed ? '失败' : '成功',
      cost: 30 + ((seed >>> 29) % 1800),
      agent: '浏览器 / 客户端'
    });
  }
  return out.sort((a, b) => (a.time < b.time ? 1 : -1));
}

export const logStore = reactive<{ list: OpLog[] }>({ list: buildLogs() });
