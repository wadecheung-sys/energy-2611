/**
 * 能耗分析 · 能流分析：四级组织桑基图单一数据源
 * ----------------------------------------------------------------
 * 集团 → 分公司 → 单位 → 班组，节点高度与带宽按当前能耗占比分配；
 * 4 条能耗报警分支自集团向下整条路径标红，其余为正常流向。
 * 每个节点带当前能耗、计划能耗、作业量、单吨能耗（能源单耗）、计划能源单耗，
 * 数值按「节点 + 统计期 + 刷新序号 + 介质系数」确定性生成。
 */
import {
  ORG_BY_ID,
  assessOf,
  childrenOf,
  hash32,
  orgPath,
  pad2,
  range,
  type OrgNode
} from './org-energy';

/** 能耗报警分支的叶节点：集中在 2 个分公司，保持多数流向为正常色 */
export const ALARM_LEAF_IDS = ['b1-u1-t1', 'b1-u1-t2', 'b1-u2-t2', 'b2-u2-t1'];

export interface FlowMetric {
  /** 当前能耗 */
  current: number;
  /** 计划能耗 */
  plan: number;
  /** 作业量（吨） */
  workload: number;
  /** 单吨能耗（能源单耗） */
  unitCurrent: number;
  /** 计划能源单耗 */
  unitPlan: number;
  alarm: boolean;
  /** 超计划百分比 */
  overRate: number;
}

export interface FlowNode extends FlowMetric {
  id: string;
  name: string;
  level: number;
  x: number;
  y: number;
  h: number;
  /** 是否位于报警分支路径上 */
  onAlarmPath: boolean;
}

export interface FlowLink {
  id: string;
  d: string;
  alarm: boolean;
  name: string;
  /** 该分支下游节点指标，供悬停浮层使用 */
  metric: FlowMetric;
}

export interface AlarmRow {
  path: string[];
  metric: FlowMetric;
}

export interface FlowModel {
  nodes: FlowNode[];
  links: FlowLink[];
  alarmRows: AlarmRow[];
  totalCurrent: number;
  totalPlan: number;
  totalWorkload: number;
  alarmCount: number;
}

/** 班组节点指标：报警分支固定超计划 8%~23%，其余低于计划 */
function leafMetric(id: string, year: number, month: number, refresh: number, factor: number): FlowMetric {
  const a = assessOf(id, year, month, refresh, factor);
  const seed = hash32(`${id}|${year}|${pad2(month)}|${refresh}|flow`);
  const workload = Math.round(range(seed, 900, 3200));
  const alarm = ALARM_LEAF_IDS.includes(id);
  const ratio = alarm ? 1.12 + (seed % 180) / 1000 : 0.94 + (seed % 60) / 1000;
  const current = Math.round(a.target * ratio);
  const plan = a.target;
  return {
    current,
    plan,
    workload,
    unitCurrent: workload ? current / workload : 0,
    unitPlan: workload ? plan / workload : 0,
    alarm,
    overRate: plan ? Math.round(((current - plan) / plan) * 1000) / 10 : 0
  };
}

export const FLOW_COL_X = [70, 350, 660, 970];
export const FLOW_NODE_W = 18;
export const FLOW_VIEW_W = 1200;
export const FLOW_VIEW_H = 620;

export function buildFlowModel(year: number, month: number, refresh: number, factor = 1): FlowModel {
  const leafMetrics: Record<string, FlowMetric> = {};
  const levels: string[][] = [['g0']];
  levels[1] = childrenOf('g0').map(n => n.id);
  levels[2] = levels[1].flatMap(id => childrenOf(id).map(n => n.id));
  levels[3] = levels[2].flatMap(id => childrenOf(id).map(n => n.id));
  levels[3].forEach(id => { leafMetrics[id] = leafMetric(id, year, month, refresh, factor); });

  const metrics: Record<string, FlowMetric> = {};
  const calc = (id: string): FlowMetric => {
    if (leafMetrics[id]) return leafMetrics[id];
    const kids = childrenOf(id).map(k => calc(k.id));
    const current = kids.reduce((s, v) => s + v.current, 0);
    const plan = kids.reduce((s, v) => s + v.plan, 0);
    const workload = kids.reduce((s, v) => s + v.workload, 0);
    return {
      current,
      plan,
      workload,
      unitCurrent: workload ? current / workload : 0,
      unitPlan: workload ? plan / workload : 0,
      alarm: id !== 'g0' && kids.some(v => v.alarm),
      overRate: plan ? Math.round(((current - plan) / plan) * 1000) / 10 : 0
    };
  };
  levels.flat().forEach(id => { metrics[id] = calc(id); });

  /** 报警分支经过的分公司 / 单位 / 班组（集团根节点不标红） */
  const alarmPath = new Set<string>();
  ALARM_LEAF_IDS.forEach(id => {
    let cur: OrgNode | undefined = ORG_BY_ID[id];
    while (cur) {
      if (cur.level >= 2) alarmPath.add(cur.id);
      cur = cur.parent ? ORG_BY_ID[cur.parent] : undefined;
    }
  });

  const TOP = 56;
  const GAP = 8;
  const STAGE_H = 548;
  const nodes: FlowNode[] = [];
  const nodeById: Record<string, FlowNode> = {};

  levels.forEach((ids, li) => {
    const total = ids.reduce((s, id) => s + metrics[id].current, 0) || 1;
    const usable = STAGE_H - GAP * (ids.length - 1);
    let cursor = TOP;
    ids.forEach(id => {
      const m = metrics[id];
      const h = Math.max(8, (usable * m.current) / total);
      const node: FlowNode = {
        id,
        name: ORG_BY_ID[id].name,
        level: li + 1,
        x: FLOW_COL_X[li],
        y: cursor,
        h,
        onAlarmPath: alarmPath.has(id),
        ...m
      };
      nodes.push(node);
      nodeById[id] = node;
      cursor += h + GAP;
    });
  });

  const links: FlowLink[] = [];
  for (let li = 0; li < levels.length - 1; li += 1) {
    levels[li].forEach(pid => {
      const parent = nodeById[pid];
      const kids = childrenOf(pid).map(n => nodeById[n.id]);
      const sum = kids.reduce((s, k) => s + k.current, 0) || 1;
      let acc = 0;
      kids.forEach(child => {
        const slotH = (parent.h * child.current) / sum;
        const w = Math.max(2, Math.min(slotH, child.h) * 0.86);
        const y1 = parent.y + acc + (slotH - w) / 2;
        const y2 = child.y + (child.h - w) / 2;
        const x1 = parent.x + FLOW_NODE_W;
        const x2 = child.x;
        const cx = (x1 + x2) / 2;
        const d = `M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2},${y2} L${x2},${y2 + w} C${cx},${y2 + w} ${cx},${y1 + w} ${x1},${y1 + w} Z`;
        links.push({
          id: `${pid}-${child.id}`,
          d,
          alarm: alarmPath.has(child.id),
          name: `${parent.name} → ${child.name}`,
          metric: metrics[child.id]
        });
        acc += slotH;
      });
    });
  }

  const alarmRows: AlarmRow[] = ALARM_LEAF_IDS.map(id => ({ path: orgPath(id), metric: leafMetrics[id] }));

  return {
    nodes,
    links,
    alarmRows,
    totalCurrent: metrics.g0.current,
    totalPlan: metrics.g0.plan,
    totalWorkload: metrics.g0.workload,
    alarmCount: ALARM_LEAF_IDS.length
  };
}
