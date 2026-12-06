/**
 * 系统管理 · 班组排班（四班两倒）
 * ----------------------------------------------------------------
 * 现场为 A / B / C / D 四个班组，每天两个班次：
 *   白班 08:00 — 20:00，夜班 20:00 — 08:00。
 * 四天一循环，按现场排班表轮转：
 *   第 1 天 白 A / 夜 B，第 2 天 白 C / 夜 A，
 *   第 3 天 白 D / 夜 C，第 4 天 白 B / 夜 D，
 *   第 5 天起重复第 1 天，以此类推。
 * 模块提供排班生成、周期重置、单个班次换班、班组出勤统计与导出。
 */
import { reactive } from 'vue';

export type TeamCode = 'A' | 'B' | 'C' | 'D';
export type ShiftKey = 'day' | 'night';

export interface ShiftTeam {
  code: TeamCode;
  name: string;
  fullName: string;
  leader: string;
  members: number;
  color: string;
  soft: string;
}

/** 四个班组（名称、班长、人数取自现场装卸单位班组台账） */
export const SHIFT_TEAMS: ShiftTeam[] = [
  { code: 'A', name: 'A 班', fullName: '装卸一部 A 班', leader: '孙鹏', members: 5, color: '#3b9dff', soft: 'rgba(59,157,255,.14)' },
  { code: 'B', name: 'B 班', fullName: '装卸一部 B 班', leader: '李海涛', members: 10, color: '#3ce0b0', soft: 'rgba(60,224,176,.14)' },
  { code: 'C', name: 'C 班', fullName: '装卸一部 C 班', leader: '周明', members: 9, color: '#a78bfa', soft: 'rgba(167,139,250,.14)' },
  { code: 'D', name: 'D 班', fullName: '装卸一部 D 班', leader: '吴刚', members: 8, color: '#f5b84d', soft: 'rgba(245,184,77,.14)' }
];

export const SHIFT_TYPES: Array<{ key: ShiftKey; name: string; time: string }> = [
  { key: 'day', name: '白班', time: '08:00 — 20:00' },
  { key: 'night', name: '夜班', time: '20:00 — 08:00' }
];

/** 四天循环模板：白班轮转序列 A→C→D→B，夜班由上一循环位班组承担 */
export const SHIFT_CYCLE: Array<{ day: TeamCode; night: TeamCode }> = [
  { day: 'A', night: 'B' },
  { day: 'C', night: 'A' },
  { day: 'D', night: 'C' },
  { day: 'B', night: 'D' }
];

export const SHIFT_CYCLE_DAYS = SHIFT_CYCLE.length;
export const SHIFT_DAY_OPTIONS = [8, 16, 30];

export interface ScheduleCell {
  index: number;
  date: string;
  week: string;
  label: string;
  day: TeamCode;
  night: TeamCode;
  dayChanged: boolean;
  nightChanged: boolean;
  isToday: boolean;
}

export interface ShiftStat extends ShiftTeam {
  dayCount: number;
  nightCount: number;
  totalCount: number;
  restDays: number;
  attendance: string;
}

const WEEKS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function dateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseDate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function shiftAddDays(s: string, n: number): string {
  const d = parseDate(s);
  d.setDate(d.getDate() + n);
  return dateStr(d);
}

export function shiftToday(): string {
  return dateStr(new Date());
}

/** 默认起始日期：让今天落在 8 天窗口的第 7 天 */
export function shiftDefaultStart(): string {
  return shiftAddDays(shiftToday(), -6);
}

export const scheduleStore = reactive<{
  orgId: string;
  start: string;
  days: number;
  cells: ScheduleCell[];
  generated: string;
}>({
  orgId: '',
  start: shiftDefaultStart(),
  days: 8,
  cells: [],
  generated: ''
});

/** 按起始日期与天数生成完整周期排班（重新生成会清除全部手工调整） */
export function generateSchedule(start: string, days: number): void {
  const cells: ScheduleCell[] = [];
  const today = shiftToday();
  for (let i = 0; i < days; i += 1) {
    const tpl = SHIFT_CYCLE[i % SHIFT_CYCLE_DAYS];
    const date = shiftAddDays(start, i);
    cells.push({
      index: i,
      date,
      week: WEEKS[parseDate(date).getDay()],
      label: `${i + 1}天`,
      day: tpl.day,
      night: tpl.night,
      dayChanged: false,
      nightChanged: false,
      isToday: date === today
    });
  }
  scheduleStore.start = start;
  scheduleStore.days = days;
  scheduleStore.cells = cells;
  scheduleStore.generated = today;
}

/** 恢复为四天循环模板，清除手工调整 */
export function resetSchedule(): void {
  generateSchedule(scheduleStore.start, scheduleStore.days);
}

export function changedCellCount(): number {
  return scheduleStore.cells.filter(c => c.dayChanged || c.nightChanged).length;
}

/** 换班：只改动指定日期的指定班次，并标记该单元格已调整 */
export function setShiftTeam(index: number, shift: ShiftKey, team: TeamCode): boolean {
  const cell = scheduleStore.cells[index];
  if (!cell || cell[shift] === team) return false;
  cell[shift] = team;
  if (shift === 'day') cell.dayChanged = true;
  else cell.nightChanged = true;
  return true;
}

export function teamOf(code: TeamCode): ShiftTeam {
  return SHIFT_TEAMS.find(t => t.code === code) || SHIFT_TEAMS[0];
}

export function teamName(code: TeamCode): string {
  return teamOf(code).name;
}

export function todayCell(): ScheduleCell | null {
  return scheduleStore.cells.find(c => c.isToday) || null;
}

/** 各班组出勤统计：白班 / 夜班 / 合计班次 / 休息天数 / 出勤率 */
export function shiftStats(): ShiftStat[] {
  const days = scheduleStore.cells.length;
  return SHIFT_TEAMS.map(t => {
    const dayCount = scheduleStore.cells.filter(c => c.day === t.code).length;
    const nightCount = scheduleStore.cells.filter(c => c.night === t.code).length;
    const totalCount = dayCount + nightCount;
    return {
      ...t,
      dayCount,
      nightCount,
      totalCount,
      restDays: Math.max(0, days - totalCount),
      attendance: days ? ((totalCount / days) * 100).toFixed(1) : '0.0'
    };
  });
}

/** 导出内容（全中文表头，调用方负责生成文件） */
export function scheduleCsv(): string {
  const head = '日期,星期,白班班组,夜班班组,调整情况';
  const lines = scheduleStore.cells.map(c => {
    const changed = c.dayChanged || c.nightChanged ? '已调整' : '周期排班';
    return `${c.date},${c.week},${teamName(c.day)},${teamName(c.night)},${changed}`;
  });
  return [head, ...lines].join('\n');
}

// 首次载入即生成默认 8 天排班
generateSchedule(scheduleStore.start, scheduleStore.days);
