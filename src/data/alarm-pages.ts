/**
 * 能耗报警 · 阈值配置与报警记录
 * ----------------------------------------------------------------
 * 「系统管理 · 考核配置」配置报警阈值，「能耗监测 · 能耗报警」按阈值生成报警记录。
 * 两页共享同一份 reactive 规则（alarmStore）：阈值改动即时影响报警值、超阈值与统计。
 * 报警类型：能源单耗（单位/吨）、能耗总耗（单位）。
 */
import { reactive } from 'vue';
import { ORG_TREE, orgPath, hash32, range, pad2 } from '@/data/org-energy';

export const ALARM_TYPES = ['能源单耗', '能耗总耗'] as const;
export type AlarmType = (typeof ALARM_TYPES)[number];

export const ALARM_LEVELS = ['提示', '预警', '严重'] as const;
export type AlarmLevel = (typeof ALARM_LEVELS)[number];

export const ALARM_STATUSES = ['未处理', '处理中', '已处理'] as const;
export type AlarmStatus = (typeof ALARM_STATUSES)[number];

export const ALARM_MEDIA = [
  { key: 'all', label: '综合', unit: 'tce' },
  { key: 'elec', label: '电', unit: 'kWh' },
  { key: 'water', label: '水', unit: 't' },
  { key: 'oil', label: '油', unit: 'L' },
  { key: 'gas', label: '气', unit: 'm³' }
] as const;
export type AlarmMediumKey = (typeof ALARM_MEDIA)[number]['key'];

export const MEDIUM_BY_KEY: Record<string, { label: string; unit: string }> = Object.fromEntries(
  ALARM_MEDIA.map(m => [m.key, { label: m.label, unit: m.unit }])
);

/** 报警单位：能源单耗按「计量单位/吨」，能耗总耗按「计量单位」 */
export function alarmUnit(type: AlarmType, medium: AlarmMediumKey): string {
  const m = MEDIUM_BY_KEY[medium] || MEDIUM_BY_KEY.all;
  return type === '能源单耗' ? `${m.unit}/吨` : m.unit;
}

export interface AlarmRule {
  id: string;
  orgId: string;
  type: AlarmType;
  medium: AlarmMediumKey;
  threshold: number;
  unit: string;
  level: AlarmLevel;
  enabled: boolean;
  updatedBy: string;
  updatedAt: string;
}

/** 阈值适用范围候选：分公司 / 单位 / 班组 */
export const RULE_ORG_OPTIONS = ORG_TREE.filter(n => n.level >= 2).map(n => ({
  id: n.id,
  label: orgPath(n.id).join(' / '),
  level: n.level
}));

const UPDATERS = ['王建国', '刘振华', '陈志强', '孙德胜', '李海涛', '周立新', '郑光明', '赵宏伟'];

function defaultThreshold(type: AlarmType, medium: AlarmMediumKey, seed: number): number {
  if (type === '能源单耗') {
    const base = medium === 'all' ? 0.86 : medium === 'elec' ? 1.12 : medium === 'water' ? 0.42 : medium === 'oil' ? 0.68 : 0.55;
    return Math.round((base + range(seed, -0.1, 0.36)) * 1000) / 1000;
  }
  const base = medium === 'all' ? 2100 : medium === 'elec' ? 9800 : medium === 'water' ? 3200 : medium === 'oil' ? 1800 : 2600;
  return Math.round(base + range(seed, -260, 1500));
}

function buildDefaultRules(): AlarmRule[] {
  const out: AlarmRule[] = [];
  const picks = ORG_TREE.filter(n => n.level >= 3).filter((_, i) => i % 2 === 0);
  picks.forEach((n, i) => {
    const type: AlarmType = ALARM_TYPES[i % 2];
    const medium = ALARM_MEDIA[(i * 3 + 1) % ALARM_MEDIA.length].key as AlarmMediumKey;
    const seed = hash32(`rule|${n.id}|${i}`);
    const day = 1 + ((seed >>> 3) % 28);
    out.push({
      id: `R${pad2(i + 1)}`,
      orgId: n.id,
      type,
      medium,
      threshold: defaultThreshold(type, medium, seed),
      unit: alarmUnit(type, medium),
      level: ALARM_LEVELS[(seed >>> 7) % ALARM_LEVELS.length],
      enabled: (seed >>> 11) % 7 !== 0,
      updatedBy: UPDATERS[(seed >>> 13) % UPDATERS.length],
      updatedAt: `2026-11-${pad2(day)} ${pad2(7 + ((seed >>> 17) % 12))}:${pad2((seed >>> 21) % 60)}`
    });
  });
  return out;
}

/** 两页共享的规则状态（模块单例） */
export const alarmStore = reactive({
  rules: buildDefaultRules() as AlarmRule[],
  refresh: 0
});

function nowStamp(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function nextRuleId(): string {
  const n = alarmStore.rules.reduce((m, r) => Math.max(m, Number(String(r.id).replace(/\D/g, '')) || 0), 0) + 1;
  return `R${pad2(n)}`;
}

export function addRule(input: {
  orgId: string;
  type: AlarmType;
  medium: AlarmMediumKey;
  threshold: number;
  level: AlarmLevel;
}): AlarmRule {
  const rule: AlarmRule = {
    id: nextRuleId(),
    orgId: input.orgId,
    type: input.type,
    medium: input.medium,
    threshold: Math.round(input.threshold * 1000) / 1000,
    unit: alarmUnit(input.type, input.medium),
    level: input.level,
    enabled: true,
    updatedBy: '系统管理员',
    updatedAt: nowStamp()
  };
  alarmStore.rules.push(rule);
  return rule;
}

export function removeRule(id: string) {
  const i = alarmStore.rules.findIndex(r => r.id === id);
  if (i > -1) alarmStore.rules.splice(i, 1);
}

export function toggleRule(id: string) {
  const r = alarmStore.rules.find(x => x.id === id);
  if (r) { r.enabled = !r.enabled; r.updatedBy = '系统管理员'; r.updatedAt = nowStamp(); }
}

export function setThreshold(id: string, value: number) {
  const r = alarmStore.rules.find(x => x.id === id);
  if (r && Number.isFinite(value) && value > 0) {
    r.threshold = Math.round(value * 1000) / 1000;
    r.updatedBy = '系统管理员';
    r.updatedAt = nowStamp();
  }
}

export function resetRules() {
  alarmStore.rules.splice(0, alarmStore.rules.length, ...buildDefaultRules());
}

/* ------------------------------------------------------------------ 报警记录 */
export interface AlarmRecord {
  id: string;
  time: string;
  orgId: string;
  orgText: string;
  type: AlarmType;
  medium: AlarmMediumKey;
  mediumLabel: string;
  value: number;
  threshold: number;
  unit: string;
  exceed: number;
  exceedRate: number;
  level: AlarmLevel;
  status: AlarmStatus;
  handler: string;
}

/** 按启用规则生成报警记录：报警值恒高于阈值，随阈值 / 统计期 / 刷新序号确定性变化 */
export function buildAlarmRecords(rules: AlarmRule[], year: number, month: number, refresh: number): AlarmRecord[] {
  const out: AlarmRecord[] = [];
  rules.filter(r => r.enabled).forEach(r => {
    const count = 1 + ((hash32(`cnt|${r.id}|${year}|${pad2(month)}|${refresh}`) >>> 5) % 3);
    for (let k = 0; k < count; k += 1) {
      const seed = hash32(`rec|${r.id}|${k}|${year}|${pad2(month)}|${refresh}`);
      const rate = 3 + ((seed >>> 3) % 38);
      const value = Math.round(r.threshold * (1 + rate / 100) * 1000) / 1000;
      const exceed = Math.round((value - r.threshold) * 1000) / 1000;
      const level: AlarmLevel = rate >= 25 ? '严重' : rate >= 12 ? '预警' : r.level;
      const day = 1 + ((seed >>> 7) % 28);
      const hh = (seed >>> 11) % 24;
      const mm = (seed >>> 15) % 60;
      const ss = (seed >>> 19) % 60;
      const status = ALARM_STATUSES[(seed >>> 21) % ALARM_STATUSES.length];
      out.push({
        id: `A${pad2(out.length + 1)}`,
        time: `${year}-${pad2(month)}-${pad2(day)} ${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`,
        orgId: r.orgId,
        orgText: orgPath(r.orgId).join(' / '),
        type: r.type,
        medium: r.medium,
        mediumLabel: MEDIUM_BY_KEY[r.medium]?.label || '综合',
        value,
        threshold: r.threshold,
        unit: r.unit,
        exceed,
        exceedRate: rate,
        level,
        status,
        handler: status === '未处理' ? '待指派' : UPDATERS[(seed >>> 23) % UPDATERS.length]
      });
    }
  });
  return out.sort((a, b) => (a.time < b.time ? 1 : -1)).map((r, i) => ({ ...r, id: `A${pad2(i + 1)}` }));
}

/** 组织筛选：含自身的全部后代 id */
export function orgDescendants(id: string): string[] {
  const out = [id];
  ORG_TREE.filter(n => n.parent === id).forEach(c => out.push(...orgDescendants(c.id)));
  return out;
}

export function periodOptions(year: number, month: number): string[] {
  const list: string[] = [];
  for (let i = -2; i <= 2; i += 1) {
    let y = year;
    let m = month + i;
    while (m < 1) { m += 12; y -= 1; }
    while (m > 12) { m -= 12; y += 1; }
    list.push(`${y} 年 ${m} 月`);
  }
  return list;
}

export function fmtNum(n: number, digits = 3): string {
  return Number(n || 0).toLocaleString('zh-CN', { maximumFractionDigits: digits });
}
