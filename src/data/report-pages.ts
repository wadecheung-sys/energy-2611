/**
 * 能耗报表 · 维度报表共享数据层
 * ----------------------------------------------------------------
 * 常规报表（report-template）= 表计维度（独立组件，保持不变）；
 * 公司报表 = 组织架构维度，集团 / 分公司 / 单位 / 班组，末级精确到班组；
 * 设备报表 = 设备维度，设备大类 / 设备类型 / 单台设备，末级精确到设备；
 * 线损率报表 = 进线 / 出线维度（见 line-loss.ts）。
 * 两页共用同一套报表骨架，数值按「维度 + 介质 + 周期 + 日期 + 刷新序号 + 末级对象」确定性生成。
 */
import { ORG_TREE, ORG_BY_ID, ORG_LEVEL_NAMES, orgPath, hash32 } from './org-energy';

export type ReportVariant = 'company' | 'device';
export type ReportMedium = 'elec' | 'water' | 'work' | 'oil' | 'gas';
export type ReportPeriod = 'share' | 'day' | 'month' | 'year';

/** 维度树节点（可逐级展开） */
export interface DimNode {
  id: string;
  name: string;
  level: number;
  levelName: string;
  children: DimNode[];
  /** 该节点子树下全部末级对象 id */
  leafIds: string[];
}

/** 末级对象：表格一行的 3 个固定列 */
export interface DimLeaf {
  id: string;
  name: string;
  cols: [string, string, string];
}

export interface DimTree {
  roots: DimNode[];
  leaves: DimLeaf[];
  columnLabels: [string, string, string];
  treeTitle: string;
  levelNames: string[];
}

export const REPORT_MEDIA: Array<{ key: ReportMedium; label: string; unit: string }> = [
  { key: 'elec', label: '用电报表', unit: 'kWh' },
  { key: 'water', label: '用水报表', unit: 'm³' },
  { key: 'work', label: '作业量报表', unit: 't' },
  { key: 'oil', label: '用油报表', unit: 'L' },
  { key: 'gas', label: '用气报表', unit: 'm³' }
];

export const REPORT_PERIODS: Array<{ key: ReportPeriod; label: string }> = [
  { key: 'share', label: '分时报表' },
  { key: 'day', label: '日报表' },
  { key: 'month', label: '月报表' },
  { key: 'year', label: '年报表' }
];

export const REPORT_SCOPES = ['唐港股份', '唐山港集团', '第一港埠公司', '第二港埠公司', '第三港埠公司', '煤炭公司', '物业公司', '铁路公司', '港机公司'];

/** 周期列：分时按所选日期的 24 小时，日报按 1~31 日，月报按 1~12 月，年报按近 5 年 */
export function reportColumns(period: ReportPeriod): string[] {
  if (period === 'share') return Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
  if (period === 'month') return Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
  if (period === 'year') return ['2022', '2023', '2024', '2025', '2026'];
  return Array.from({ length: 31 }, (_, i) => `${i + 1}日`);
}

/** 确定性单元格数值 */
export function reportValue(
  variant: ReportVariant,
  medium: ReportMedium,
  period: ReportPeriod,
  date: string,
  seq: number,
  scope: string,
  leafId: string,
  col: number
): number {
  const h = hash32(`${variant}|${medium}|${period}|${date}|${seq}|${scope}|${leafId}|${col}`);
  if (period === 'year') return Math.round((200 + (h % 8000)) / 10) / 10;
  const v = (h % 9800) / 100;
  return h % 7 === 0 ? 0 : Math.round(v * 100) / 100;
}

/* ---------------- 公司报表：组织架构 4 级，末级班组 ---------------- */

function buildCompanyTree(): DimTree {
  const childrenOf = (id: string) => ORG_TREE.filter(n => n.parent === id);
  const build = (id: string): DimNode => {
    const node = ORG_BY_ID[id];
    const children = childrenOf(id).map(c => build(c.id));
    return {
      id,
      name: node.name,
      level: node.level,
      levelName: ORG_LEVEL_NAMES[node.level - 1],
      children,
      leafIds: children.length ? children.flatMap(c => c.leafIds) : [id]
    };
  };
  const leaves: DimLeaf[] = ORG_TREE.filter(n => n.level === 4).map(n => {
    const p = orgPath(n.id);
    return { id: n.id, name: n.name, cols: [p[1], p[2], p[3]] };
  });
  return {
    roots: [build('g0')],
    leaves,
    columnLabels: ['分公司', '单位', '班组'],
    treeTitle: '组织架构',
    levelNames: ['集团', '分公司', '单位', '班组']
  };
}

/* ---------------- 设备报表：设备 3 级，末级单台设备 ---------------- */

const DEVICE_GROUPS: Array<{ name: string; types: string[] }> = [
  { name: '装卸设备', types: ['门机', '岸桥', '卸船机', '装船机', '场桥'] },
  { name: '输送设备', types: ['皮带机', '堆取料机', '翻车机', '装车机'] },
  { name: '辅助设备', types: ['空压机', '泵房机组', '高杆灯', '岸电装置'] },
  { name: '港作车辆', types: ['装载机', '自卸车', '叉车', '牵引车'] }
];

function buildDeviceTree(): DimTree {
  const roots: DimNode[] = [];
  const leaves: DimLeaf[] = [];
  DEVICE_GROUPS.forEach((g, gi) => {
    const typeNodes: DimNode[] = [];
    g.types.forEach((t, ti) => {
      const deviceNodes: DimNode[] = [];
      const count = 3 + ((gi + ti) % 2);
      for (let di = 1; di <= count; di += 1) {
        const id = `dv-${gi}-${ti}-${di}`;
        const name = `${t} ${String(di).padStart(2, '0')}#`;
        deviceNodes.push({
          id,
          name,
          level: 3,
          levelName: '设备',
          children: [],
          leafIds: [id]
        });
        leaves.push({ id, name, cols: [g.name, t, name] });
      }
      typeNodes.push({
        id: `dt-${gi}-${ti}`,
        name: t,
        level: 2,
        levelName: '设备类型',
        children: deviceNodes,
        leafIds: deviceNodes.flatMap(d => d.leafIds)
      });
    });
    roots.push({
      id: `dg-${gi}`,
      name: g.name,
      level: 1,
      levelName: '设备大类',
      children: typeNodes,
      leafIds: typeNodes.flatMap(d => d.leafIds)
    });
  });
  return {
    roots,
    leaves,
    columnLabels: ['设备大类', '设备类型', '设备编号'],
    treeTitle: '设备分类',
    levelNames: ['设备大类', '设备类型', '设备']
  };
}

const TREES: Record<ReportVariant, DimTree> = {
  company: buildCompanyTree(),
  device: buildDeviceTree()
};

export function dimTree(variant: ReportVariant): DimTree {
  return TREES[variant];
}

/** 默认展开 / 勾选的首个可展开分支 */
export function defaultBranch(variant: ReportVariant): string {
  const roots = TREES[variant].roots;
  return roots[0]?.children[0]?.id || roots[0]?.id || '';
}

/** 从根到该分支的展开路径 */
export function branchPath(variant: ReportVariant, branchId: string): string[] {
  const out: string[] = [];
  const walk = (nodes: DimNode[], trail: string[]): boolean => {
    for (const n of nodes) {
      const next = [...trail, n.id];
      if (n.id === branchId) {
        out.push(...next);
        return true;
      }
      if (n.children.length && walk(n.children, next)) return true;
    }
    return false;
  };
  walk(TREES[variant].roots, []);
  return out;
}
