/**
 * 能耗监测 · 四级组织架构与确定性数值
 * ----------------------------------------------------------------
 * 组织层级：集团 → 分公司 → 单位 → 班组（A/B/C/D）
 * 数值按「组织节点 + 统计期 + 刷新序号」确定性生成，统计期切换与刷新都会变化。
 */
export interface OrgNode {
  id: string;
  name: string;
  /** 1 集团 / 2 分公司 / 3 单位 / 4 班组 */
  level: 1 | 2 | 3 | 4;
  parent: string | null;
}

export const ORG_LEVEL_NAMES = ['集团', '分公司', '单位', '班组'] as const;

const BRANCHES: Array<{ id: string; name: string; units: string[] }> = [
  { id: 'b1', name: '一公司', units: ['矿石码头', '杂货码头'] },
  { id: 'b2', name: '二公司', units: ['集装箱码头', '散货作业区'] },
  { id: 'b3', name: '煤炭公司', units: ['翻车机房', '堆场'] },
  { id: 'b4', name: '铁路公司', units: ['信号楼', '机车整备'] }
];

const TEAMS = ['A 班', 'B 班'];

function buildTree(): OrgNode[] {
  const nodes: OrgNode[] = [{ id: 'g0', name: '唐港集团', level: 1, parent: null }];
  BRANCHES.forEach(b => {
    nodes.push({ id: b.id, name: b.name, level: 2, parent: 'g0' });
    b.units.forEach((u, ui) => {
      const uid = `${b.id}-u${ui + 1}`;
      nodes.push({ id: uid, name: u, level: 3, parent: b.id });
      TEAMS.forEach((t, ti) => {
        nodes.push({ id: `${uid}-t${ti + 1}`, name: `${u} ${t}`, level: 4, parent: uid });
      });
    });
  });
  return nodes;
}

export const ORG_TREE: OrgNode[] = buildTree();

export const ORG_BY_ID: Record<string, OrgNode> = Object.fromEntries(ORG_TREE.map(n => [n.id, n]));

/** 从集团到该节点的完整层级路径 */
export function orgPath(id: string): string[] {
  const out: string[] = [];
  let cur: OrgNode | undefined = ORG_BY_ID[id];
  while (cur) {
    out.unshift(cur.name);
    cur = cur.parent ? ORG_BY_ID[cur.parent] : undefined;
  }
  return out;
}

/** 直接下级 */
export function childrenOf(id: string): OrgNode[] {
  return ORG_TREE.filter(n => n.parent === id);
}

/** 稳定散列：同一 key 每次得到同一结果 */
export function hash32(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** [min,max] 区间确定性取值 */
export function range(seed: number, min: number, max: number): number {
  return min + ((seed % 10000) / 10000) * (max - min);
}

export function periodLabel(year: number, month: number): string {
  return `${year} 年 ${month} 月`;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** 介质系数：能流图按能源类型缩放 */
export const ENERGY_MEDIA = [
  { key: 'all', label: '综合能耗', unit: 'tce', factor: 1 },
  { key: 'elec', label: '电', unit: 'kWh', factor: 1.18 },
  { key: 'water', label: '水', unit: 't', factor: 0.86 },
  { key: 'oil', label: '油', unit: 'L', factor: 1.07 },
  { key: 'gas', label: '气', unit: 'm³', factor: 0.93 }
] as const;

export type EnergyMediumKey = (typeof ENERGY_MEDIA)[number]['key'];

/** 单个组织节点的考核数值：目标值 / 完成值 / 完成率 / 是否超标 */
export interface AssessValue {
  target: number;
  actual: number;
  rate: number;
  over: boolean;
}

export function assessOf(id: string, year: number, month: number, refresh: number, factor = 1): AssessValue {
  const seed = hash32(`${id}|${year}|${pad2(month)}|${refresh}`);
  const target = Math.round(range(seed, 760, 2680) * factor);
  // 少量对象超标：约 2/10 落在 1.02~1.18，其余 0.82~0.98 达标
  const bucket = (seed >>> 9) % 10;
  const ratio = bucket < 2
    ? 1.02 + ((seed >>> 17) % 16) / 100
    : 0.82 + ((seed >>> 17) % 17) / 100;
  const actual = Math.round(target * ratio);
  const rate = Math.round((actual / target) * 1000) / 10;
  return { target, actual, rate, over: actual > target };
}
