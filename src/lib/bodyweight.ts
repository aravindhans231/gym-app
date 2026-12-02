import { weekKey, type DateKey } from './dates.ts';

/** One weigh-in per week. `week` is the Monday of that week. */
export interface WeighIn {
  week: DateKey;
  /** The day it was actually entered. */
  date: DateKey;
  kg: number;
}

export const MIN_KG = 25;
export const MAX_KG = 350;

/** Parses what was typed ("72.5" or "72,5"). Returns null if it isn't a sensible body weight. */
export function parseKg(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  if (!Number.isFinite(n) || n < MIN_KG || n > MAX_KG) return null;
  return Math.round(n * 10) / 10;
}

/** Adds this week's weigh-in, replacing any earlier one from the same week. Keeps the list sorted oldest first. */
export function logWeighIn(entries: WeighIn[], date: Date, dateStr: DateKey, kg: number): WeighIn[] {
  const week = weekKey(date);
  const rest = entries.filter((e) => e.week !== week);
  return [...rest, { week, date: dateStr, kg }].sort((a, b) => a.week.localeCompare(b.week));
}

export function removeWeighIn(entries: WeighIn[], week: DateKey): WeighIn[] {
  return entries.filter((e) => e.week !== week);
}

export function thisWeeksEntry(entries: WeighIn[], today: Date): WeighIn | null {
  const week = weekKey(today);
  return entries.find((e) => e.week === week) ?? null;
}

export interface WeightSummary {
  latest: number;
  /** Change from the previous weigh-in, if any. */
  sinceLast: number | null;
  /** Change since the first weigh-in shown in the chart. */
  sinceStart: number | null;
  startWeek: DateKey;
}

export function summarize(entries: WeighIn[]): WeightSummary | null {
  if (!entries.length) return null;
  const latest = entries[entries.length - 1];
  const prev = entries.length > 1 ? entries[entries.length - 2] : null;
  const first = entries[0];
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    latest: latest.kg,
    sinceLast: prev ? round(latest.kg - prev.kg) : null,
    sinceStart: entries.length > 1 ? round(latest.kg - first.kg) : null,
    startWeek: first.week,
  };
}

/** Y-axis range for the chart: padded and rounded so the line doesn't touch the edges. */
export function chartRange(entries: WeighIn[]): { min: number; max: number } {
  const values = entries.map((e) => e.kg);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (max - min < 2) {
    const mid = (max + min) / 2;
    min = mid - 1;
    max = mid + 1;
  }
  const pad = (max - min) * 0.15;
  return { min: Math.floor(min - pad), max: Math.ceil(max + pad) };
}

export function formatChange(n: number | null): string {
  if (n === null) return '–';
  if (n === 0) return '±0 kg';
  return `${n > 0 ? '+' : '−'}${Math.abs(n).toFixed(1)} kg`;
}
