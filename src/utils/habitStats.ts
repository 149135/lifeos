import type { HabitItem } from '../types/lifeos';
import { getShanghaiDateISO, getShanghaiOffsetDateISO } from './dateTime';

/**
 * Calculates consecutive check-in streak days for a single habit up to today (Asia/Shanghai).
 * Ignores any future dates (> todayISO). If today is not yet checked, preserves
 * ongoing streak through yesterday so checking today immediately increments +1.
 */
export function calcHabitStreak(completedDates: ReadonlyArray<string>): number {
  const todayISO = getShanghaiDateISO();
  const validSet = new Set(completedDates.filter((d) => d <= todayISO));
  if (validSet.size === 0) return 0;

  let startOffset = 0;
  if (!validSet.has(todayISO)) {
    const yesterdayISO = getShanghaiOffsetDateISO(1);
    if (!validSet.has(yesterdayISO)) return 0;
    startOffset = 1;
  }

  let streak = 0;
  for (let i = startOffset; i < 366; i += 1) {
    if (validSet.has(getShanghaiOffsetDateISO(i))) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Calculates overall consecutive habit check-in streak days across all tracked habits.
 * Any day <= todayISO with at least one completed habit counts toward the active streak.
 */
export function calcOverallHabitStreak(habits: ReadonlyArray<HabitItem>): number {
  const todayISO = getShanghaiDateISO();
  const checkedDates = new Set<string>();
  habits.forEach((h) => {
    h.completedDates.forEach((d) => {
      if (d <= todayISO) checkedDates.add(d);
    });
  });

  if (checkedDates.size === 0) return 0;

  let startOffset = 0;
  if (!checkedDates.has(todayISO)) {
    if (!checkedDates.has(getShanghaiOffsetDateISO(1))) return 0;
    startOffset = 1;
  }

  let streak = 0;
  for (let i = startOffset; i < 366; i += 1) {
    if (checkedDates.has(getShanghaiOffsetDateISO(i))) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}
