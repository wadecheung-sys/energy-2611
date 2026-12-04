/**
 * 系统管理 · 四级组织 / 用户 / 折标系数 / 操作日志 的确定性数据
 * ----------------------------------------------------------------
 * 组织层级：集团 → 分公司 → 单位 → 班组（A/B/C/D 四班倒）
 * 数值按「对象 + 统计期 + 刷新序号」稳定散列生成，切换统计期或刷新会变化。
 */
import { hash32, range, pad2 } from '@/data/org-energy';

export const SYS_LEVEL_NAMES = ['集团', '分公司', '单位', '班组'] as const;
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

export interface SysOrg {
  id: string;
  code: string;
  name: string;
  level: 1 | 2 | 3 | 4;
  parent: string | null;
  leader: string;
  path: string[];
  /** 班组节点：班次与交接班时间 */
  shift: string;
  handover: string;
  status: '在用' | '停用';
  meters: number;
}

function buildOrgTree(): SysOrg[] {
  const list: SysOrg[] = [];
  list.push({ id: 'g0', code: 'TG', name: '唐港集团', level: 1, parent: null, leader: '集团能源中心', path: ['唐港集团'], shift: '', handover: '', status: '在用', meters: 0 });
  BRANCH_DEFS.forEach((b, bi) => {
    const bid = b.id;
    const bcode = `TG-${pad2(bi + 1)}`;
    list.push({ id: bid, code: bcode, name: b.name, level: 2, parent: 'g0', leader: b.leader, path: ['唐港集团', b.name], shift: '', handover: '', status: '在用', meters: 0 });
    b.units.forEach((u, ui) => {
      const uid = `${bid}-u${ui + 1}`;
      const ucode = `${bcode}-${pad2(ui + 1)}`;
      list.push({ id: uid, code: ucode, name: u.name, level: 3, parent: bid, leader: u.leader, path: ['唐港集团', b.name, u.name], shift: '', handover: '', status: '在用', meters: 0 });
      SHIFT_NAMES.forEach((s, si) => {
        const tid = `${uid}-t${si + 1}`;
        const tcode = `${ucode}-${s.charAt(0)}`;
        list.push({
          id: tid,
          code: tcode,
          name: `${u.name} ${s}`,
          level: 4,
          parent: uid,
          leader: `${u.leader} · ${s}长`,
          path: ['唐港集团', b.name, u.name, s],
          shift: '四班三运转',
          handover: ['00:00-08:00', '08:00-16:00', '16:00-24:00', '轮休'][si],
          status: '在用',
          meters: 0
        });
      });
    });
  });
  // 每个班组挂载的用能单元/表计数（确定性）
  list.forEach(n => {
    if (n.level === 4) n.meters = 2 + Math.floor(range(hash32(n.id + '|meters'), 0, 6));
  });
  return list;
}

export const SYS_ORG_TREE: SysOrg[] = buildOrgTree();
export const SYS_ORG_BY_ID: Record<string, SysOrg> = Object.fromEntries(SYS_ORG_TREE.map(n => [n.id, n]));

export function sysChildrenOf(id: string): SysOrg[] {
  return SYS_ORG_TREE.filter(n => n.parent === id);
}

/** 含自身的全部后代 id */
export function sysDescendants(id: string): string[] {
  const out = [id];
  sysChildrenOf(id).forEach(c => out.push(...sysDescendants(c.id)));
  return out;
}

/* ------------------------------------------------------------------ 用户管理 */
export const USER_ROLES = ['集团管理员', '分公司管理员', '单位填报员', '班组查看员', '审计员'] as const;
export type UserRole = (typeof USER_ROLES)[number];

const FAMILY = ['王', '李', '张', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗', '郑', '梁', '谢', '宋'];
const GIVEN = ['伟', '芳', '娜', '敏', '静', '强', '磊', '洋', '艳', '勇', '军', '杰', '娟', '涛', '明', '超', '秀英', '霞', '平', '刚', '桂英', '建华', '文博', '思远'];

export interface SysUser {
  id: string;
  account: string;
  name: string;
  orgId: string;
  orgPath: string;
  role: UserRole;
  scope: string;
  status: '在用' | '停用';
  last: string;
  phone: string;
}

export function buildUsers(year: number, month: number, refresh: number): SysUser[] {
  const out: SysUser[] = [];
  const n = 24;
  for (let i = 0; i < n; i += 1) {
    const seed = hash32(`user|${i}|${year}|${pad2(month)}|${refresh}`);
    const org = SYS_ORG_TREE[1 + ((seed >>> 3) % (SYS_ORG_TREE.length - 1))];
    const role = USER_ROLES[(seed >>> 7) % USER_ROLES.length];
    const name = FAMILY[i % FAMILY.length] + GIVEN[(seed >>> 11) % GIVEN.length];
    const day = 1 + ((seed >>> 13) % 28);
    const hh = 7 + ((seed >>> 17) % 12);
    const mm = (seed >>> 21) % 60;
    const disabled = (seed >>> 5) % 11 === 0;
    const scopeMap: Record<UserRole, string> = {
      集团管理员: '全集团四级组织',
      分公司管理员: org.path.slice(0, 2).join(' / ') + ' 及下级',
      单位填报员: org.path.slice(0, 3).join(' / '),
      班组查看员: org.path.join(' / '),
      审计员: '全集团只读'
    };
    out.push({
      id: `U${pad2(i + 1)}`,
      account: ['admin', 'energy', 'ledger', 'meter', 'carbon', 'audit'][i % 6] + pad2(i + 1),
      name,
      orgId: org.id,
      orgPath: org.path.join(' / '),
      role,
      scope: scopeMap[role],
      status: disabled ? '停用' : '在用',
      last: `${year}-${pad2(month)}-${pad2(day)} ${pad2(hh)}:${pad2(mm)}`,
      phone: `13${(seed >>> 9) % 10}${(seed >>> 15) % 10}${(seed >>> 19) % 10}****${(seed >>> 23) % 10}${(seed >>> 27) % 10}${(seed >>> 3) % 10}${(seed >>> 8) % 10}`
    });
  }
  return out;
}

/* ------------------------------------------------------------------ 折标系数 */
export const COEFF_CATEGORIES = ['全部', '电力', '油品', '燃气', '燃煤', '水', '热力', '耗能工质'] as const;
export type CoeffCategory = (typeof COEFF_CATEGORIES)[number];

export interface Coefficient {
  id: string;
  name: string;
  category: Exclude<CoeffCategory, '全部'>;
  unit: string;
  /** 折标系数，单位 kgce / 计量单位 */
  factor: number;
  standard: string;
  effective: string;
  status: '启用' | '停用';
}

/** 参考《综合能耗计算通则》常见折标系数；数值稳定、可编辑 */
export const DEFAULT_COEFFICIENTS: Coefficient[] = [
  { id: 'c01', name: '电力（当量热值）', category: '电力', unit: 'kWh', factor: 0.1229, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c02', name: '电力（等价热值）', category: '电力', unit: 'kWh', factor: 0.3200, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c03', name: '外购绿电', category: '电力', unit: 'kWh', factor: 0.0000, standard: '绿证抵扣', effective: '2026-01-01', status: '启用' },
  { id: 'c04', name: '汽油', category: '油品', unit: 'kg', factor: 1.4714, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c05', name: '柴油', category: '油品', unit: 'kg', factor: 1.4571, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c06', name: '煤油', category: '油品', unit: 'kg', factor: 1.4714, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c07', name: '燃料油', category: '油品', unit: 'kg', factor: 1.4286, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c08', name: '天然气', category: '燃气', unit: 'm³', factor: 1.3300, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c09', name: '液化石油气', category: '燃气', unit: 'kg', factor: 1.7143, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c10', name: '焦炉煤气', category: '燃气', unit: 'm³', factor: 0.6143, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c11', name: '原煤', category: '燃煤', unit: 'kg', factor: 0.7143, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c12', name: '洗精煤', category: '燃煤', unit: 'kg', factor: 0.9000, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c13', name: '焦炭', category: '燃煤', unit: 'kg', factor: 0.9714, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c14', name: '新水', category: '水', unit: 't', factor: 0.0857, standard: '耗能工质', effective: '2026-01-01', status: '启用' },
  { id: 'c15', name: '软化水', category: '水', unit: 't', factor: 0.4857, standard: '耗能工质', effective: '2026-01-01', status: '启用' },
  { id: 'c16', name: '循环水', category: '水', unit: 't', factor: 0.1429, standard: '耗能工质', effective: '2026-01-01', status: '启用' },
  { id: 'c17', name: '蒸汽（热力）', category: '热力', unit: 'MJ', factor: 0.03412, standard: 'GB/T 2589', effective: '2026-01-01', status: '启用' },
  { id: 'c18', name: '压缩空气', category: '耗能工质', unit: 'm³', factor: 0.0400, standard: '耗能工质', effective: '2026-01-01', status: '启用' },
  { id: 'c19', name: '氧气', category: '耗能工质', unit: 'm³', factor: 0.4000, standard: '耗能工质', effective: '2026-01-01', status: '启用' },
  { id: 'c20', name: '氮气', category: '耗能工质', unit: 'm³', factor: 0.1600, standard: '耗能工质', effective: '2026-01-01', status: '停用' }
];

/** 各能源品种本期用量（用于折标汇总），确定性 */
export function usageOf(id: string, year: number, month: number, refresh: number): number {
  const seed = hash32(`usage|${id}|${year}|${pad2(month)}|${refresh}`);
  return Math.round(range(seed, 1200, 98000));
}

/** 用量 × 系数(kgce) / 1000 = tce */
export function toTce(amount: number, factor: number): number {
  return Math.round((amount * factor) / 1000 * 1000) / 1000;
}

/* ------------------------------------------------------------------ 操作日志 */
export const LOG_MODULES = ['首页驾驶舱', '数据监测', '数据台账', '能耗分析', '能耗监测', '双碳管理', '能耗报表', '节能分析', '组织架构', '用户管理', '折算系数'];
export const LOG_ACTIONS = ['登录', '查询', '新增', '编辑', '删除', '导入', '导出', '审批', '重置'];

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
}

export function buildLogs(year: number, month: number, refresh: number): OpLog[] {
  const out: OpLog[] = [];
  const n = 42;
  for (let i = 0; i < n; i += 1) {
    const seed = hash32(`log|${i}|${year}|${pad2(month)}|${refresh}`);
    const day = 1 + ((seed >>> 3) % 28);
    const hh = (seed >>> 7) % 24;
    const mm = (seed >>> 11) % 60;
    const ss = (seed >>> 15) % 60;
    const module = LOG_MODULES[(seed >>> 5) % LOG_MODULES.length];
    const action = LOG_ACTIONS[(seed >>> 9) % LOG_ACTIONS.length];
    const user = FAMILY[(seed >>> 13) % FAMILY.length] + GIVEN[(seed >>> 17) % GIVEN.length];
    const org = SYS_ORG_TREE[1 + ((seed >>> 19) % (SYS_ORG_TREE.length - 1))].path.slice(0, 3).join(' / ');
    const failed = (seed >>> 21) % 13 === 0;
    out.push({
      id: `L${pad2(n - i)}`,
      time: `${year}-${pad2(month)}-${pad2(day)} ${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`,
      operator: user,
      org,
      module,
      action,
      detail: `${module} · ${action}${action === '导出' ? ' 报表文件' : action === '导入' ? ' 台账数据' : ''}`,
      ip: `10.${18 + ((seed >>> 23) % 8)}.${(seed >>> 25) % 255}.${1 + ((seed >>> 27) % 254)}`,
      result: failed ? '失败' : '成功',
      cost: 30 + ((seed >>> 29) % 1800)
    });
  }
  return out.sort((a, b) => (a.time < b.time ? 1 : -1));
}

export function periodLabelSys(year: number, month: number): string {
  return `${year} 年 ${month} 月`;
}
