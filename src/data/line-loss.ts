/**
 * 能耗报表 · 线损率数据层
 * ----------------------------------------------------------------
 * 线损（线路损耗）= 电能输送分配过程中产生的有功电量损失，无法直接计量，
 * 由「进线电量（供电量）− 出线电量（售电量）」得到，属于未被使用的无效损耗。
 *   线损率 = (进线电量 − 出线电量) / 进线电量 × 100%
 * 本模型按「集团关口 → 变电所 → 配电室 → 末端出线」四级链路自底向上构建：
 * 每一级都有本级线路损耗，电能即使不被使用也会在逐级流转中损耗。
 * 线损构成：固定损耗（铁损 / 电晕 / 绝缘，与负荷无关）、
 *          可变损耗（导线铜损，与电流平方成正比）、
 *          管理线损（不明损失 = 统计线损 − 理论线损）。
 */
import { hash32 } from './org-energy';

export type LossPeriod = 'day' | 'month' | 'year';
/** 统计线损（表计差）/ 理论线损（技术线损：固定+可变）/ 管理线损（不明损失） */
export type LossScope = 'stat' | 'tech' | 'manage';

export const LOSS_TARGET = 3;

export const LOSS_PERIODS: Array<{ key: LossPeriod; label: string }> = [
  { key: 'day', label: '日报表' },
  { key: 'month', label: '月报表' },
  { key: 'year', label: '年报表' }
];

export const LOSS_SCOPES: Array<{ key: LossScope; label: string; short: string }> = [
  { key: 'stat', label: '统计线损', short: '进线 − 出线' },
  { key: 'tech', label: '理论线损', short: '固定 + 可变' },
  { key: 'manage', label: '管理线损', short: '统计 − 理论' }
];

/** 链路节点：每一级都有进线 / 出线 / 本级线损 */
export interface LossStage {
  id: string;
  name: string;
  level: 1 | 2 | 3 | 4;
  levelName: string;
  inbound: number;
  outbound: number;
  loss: number;
  rate: number;
  children: LossStage[];
}

/** 配电室明细（以配电室为单位的日月年线损报表） */
export interface LossUnit {
  id: string;
  name: string;
  station: string;
  inbound: number;
  outbound: number;
  loss: number;
  rate: number;
  target: number;
  prevRate: number;
  fixed: number;
  variable: number;
  unknown: number;
  status: '正常' | '超限';
}

export interface LossTrend {
  labels: string[];
  inbound: number[];
  outbound: number[];
  rate: number[];
}

export interface LossModel {
  root: LossStage;
  stations: LossStage[];
  rooms: LossStage[];
  units: LossUnit[];
  leaves: LossStage[];
  trend: LossTrend;
  sale: number;
  lossTotal: number;
  rateTotal: number;
  overCount: number;
}

const STATIONS: Array<{ name: string; rooms: string[] }> = [
  { name: '110kV 总降变电所', rooms: ['1#配电室', '2#配电室', '3#配电室'] },
  { name: '35kV 一公司变电所', rooms: ['5#配电室', '7#配电室', '9#配电室'] },
  { name: '35kV 二公司变电所', rooms: ['集装箱配电室', '矿石配电室'] },
  { name: '10kV 液化变电所', rooms: ['化工配电室', '流机配电室'] }
];

const OUT_NAMES = ['装卸出线', '照明出线', '辅助出线', '办公出线'];

function round(v: number, digits = 2): number {
  const p = 10 ** digits;
  return Math.round(v * p) / p;
}

function periodFactor(period: LossPeriod): number {
  return period === 'year' ? 365 : period === 'month' ? 30 : 1;
}

function trendLabels(period: LossPeriod): string[] {
  if (period === 'month') return Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
  if (period === 'year') return ['2022', '2023', '2024', '2025', '2026'];
  return Array.from({ length: 31 }, (_, i) => `${i + 1}日`);
}

/** 当前口径下的线损电量 */
export function scopeLoss(u: LossUnit, scope: LossScope): number {
  if (scope === 'tech') return round(u.fixed + u.variable);
  if (scope === 'manage') return round(u.unknown);
  return u.loss;
}

/** 当前口径下的线损率 */
export function scopeRate(u: LossUnit, scope: LossScope): number {
  return u.inbound ? round((scopeLoss(u, scope) / u.inbound) * 100) : 0;
}

export function buildLossModel(period: LossPeriod, date: string, seq: number, scope: LossScope = 'stat'): LossModel {
  const f = periodFactor(period);
  const key = (s: string) => hash32(`${period}|${date}|${seq}|${s}`);
  const leaves: LossStage[] = [];
  const rooms: LossStage[] = [];
  const stations: LossStage[] = [];
  const units: LossUnit[] = [];

  STATIONS.forEach((st, si) => {
    const roomStages: LossStage[] = [];
    st.rooms.forEach((room, ri) => {
      // 末端出线：用户实际用掉的电量（有效出线）
      const outCount = 2 + ((si + ri) % 2);
      const outLeaves: LossStage[] = [];
      let outbound = 0;
      for (let oi = 0; oi < outCount; oi += 1) {
        const h = key(`leaf|${si}|${ri}|${oi}`);
        const sale = round((2200 + (h % 4200)) * f);
        outbound += sale;
        outLeaves.push({
          id: `lf-${si}-${ri}-${oi}`,
          name: `${room} ${OUT_NAMES[oi]}`,
          level: 4,
          levelName: '末端出线',
          inbound: sale,
          outbound: sale,
          loss: 0,
          rate: 0,
          children: []
        });
      }
      // 配电室：本级线路损耗（变压器铜损 / 导线损耗 / 固定损耗）
      const hr = key(`room|${si}|${ri}`);
      const rate = round(1.4 + ((hr >>> 4) % 36) / 10, 2);
      const inbound = round(outbound / (1 - rate / 100));
      const loss = round(inbound - outbound);
      const fixed = round(loss * (0.18 + ((hr >>> 9) % 9) / 100));
      const variable = round(loss * (0.55 + ((hr >>> 15) % 14) / 100));
      const unknown = round(loss - fixed - variable);
      const prevRate = round(rate + (((hr >>> 20) % 15) - 7) / 10, 2);
      const stage: LossStage = {
        id: `rm-${si}-${ri}`,
        name: room,
        level: 3,
        levelName: '配电室',
        inbound,
        outbound: round(outbound),
        loss,
        rate,
        children: outLeaves
      };
      rooms.push(stage);
      roomStages.push(stage);
      leaves.push(...outLeaves);
      units.push({
        id: stage.id,
        name: room,
        station: st.name,
        inbound,
        outbound: round(outbound),
        loss,
        rate,
        target: LOSS_TARGET,
        prevRate,
        fixed,
        variable,
        unknown,
        status: rate > LOSS_TARGET ? '超限' : '正常'
      });
    });

    // 变电所：本级进线 = 下级配电室进线之和，再叠加本级主干线路损耗
    const hs = key(`station|${si}`);
    const sOut = roomStages.reduce((s, r) => s + r.inbound, 0);
    const sRate = round(0.7 + ((hs >>> 4) % 12) / 10, 2);
    const sIn = round(sOut / (1 - sRate / 100));
    stations.push({
      id: `st-${si}`,
      name: st.name,
      level: 2,
      levelName: '变电所',
      inbound: sIn,
      outbound: round(sOut),
      loss: round(sIn - sOut),
      rate: sRate,
      children: roomStages
    });
  });

  // 集团关口：总进线 = 各变电所进线之和，叠加关口主干损耗
  const hg = key('gateway');
  const gOut = stations.reduce((s, x) => s + x.inbound, 0);
  const gRate = round(0.4 + ((hg >>> 4) % 7) / 10, 2);
  const gIn = round(gOut / (1 - gRate / 100));
  const root: LossStage = {
    id: 'gw-0',
    name: '集团关口总表',
    level: 1,
    levelName: '集团关口',
    inbound: gIn,
    outbound: round(gOut),
    loss: round(gIn - gOut),
    rate: gRate,
    children: stations
  };

  const sale = round(leaves.reduce((s, x) => s + x.outbound, 0));
  const lossTotal = round(root.inbound - sale);
  const rateTotal = round((lossTotal / root.inbound) * 100);

  const labels = trendLabels(period);
  const trend: LossTrend = { labels, inbound: [], outbound: [], rate: [] };
  labels.forEach((_, i) => {
    const h = key(`trend|${scope}|${i}`);
    const wave = 0.88 + ((h % 2400) / 10000);
    const inbound = round((root.inbound / labels.length) * wave);
    const r = round(1.6 + ((h >>> 8) % 32) / 10, 2);
    trend.inbound.push(inbound);
    trend.outbound.push(round(inbound * (1 - r / 100)));
    trend.rate.push(r);
  });

  return {
    root,
    stations,
    rooms,
    units,
    leaves,
    trend,
    sale,
    lossTotal,
    rateTotal,
    overCount: units.filter(u => u.status === '超限').length
  };
}

/** 线损构成合计（固定 / 可变 / 管理） */
export function lossComposition(units: LossUnit[]) {
  const fixed = round(units.reduce((s, u) => s + u.fixed, 0));
  const variable = round(units.reduce((s, u) => s + u.variable, 0));
  const unknown = round(units.reduce((s, u) => s + u.unknown, 0));
  const total = round(fixed + variable + unknown);
  return { fixed, variable, unknown, total };
}
