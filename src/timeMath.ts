import { rank, total, type Usage } from "./model.ts";

export function breakdown(apps: Usage[], intent: number) {
  const rows = rank(apps).filter((a) => a.minutes > 0);
  const amount = total(rows);
  let offset = 0;
  const parts = rows.map((row) => {
    const start = offset;
    offset += row.minutes;
    return { ...row, start, end: offset, share: row.minutes / amount };
  });
  return { parts, amount, difference: amount - intent };
}

export function project(amount: number, shift: number, days: number) {
  const daily = Math.min(amount, Math.max(0, Math.round(shift)));
  const frequency = Math.min(7, Math.max(1, Math.round(days)));
  return {
    daily,
    remaining: amount - daily,
    week: daily * frequency,
    month: daily * frequency * 4,
  };
}

export type ClockState = { remaining: number; started?: number };
export function left(clock: ClockState, now: number) {
  return Math.max(
    0,
    clock.remaining -
      (clock.started === undefined ? 0 : Math.max(0, now - clock.started)),
  );
}
