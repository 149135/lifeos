/**
 * LifeOS Unified Local Timezone Utilities (Asia/Shanghai)
 * Ensures every displayed date, weekday, greeting, and timeline timestamp
 * consistently reflects Beijing / Asia/Shanghai local time rather than UTC.
 */

export const APP_TIMEZONE = 'Asia/Shanghai';

const WEEKDAYS_LONG = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const WEEKDAYS_SHORT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

function getShanghaiParts(date: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekdayIndex: number;
} {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
  });
  const parts = formatter.formatToParts(date);
  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value || '';

  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    year: Number(pick('year')),
    month: Number(pick('month')),
    day: Number(pick('day')),
    hour: Number(pick('hour')) % 24,
    minute: Number(pick('minute')),
    weekdayIndex: weekdayMap[pick('weekday')] ?? 0,
  };
}

/** Returns YYYY-MM-DD in Asia/Shanghai timezone */
export function getShanghaiDateISO(date: Date = new Date()): string {
  const { year, month, day } = getShanghaiParts(date);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Returns YYYY-MM-DD offset by daysAgo (positive = past, negative = future) in Asia/Shanghai */
export function getShanghaiOffsetDateISO(daysAgo: number): string {
  const d = new Date(Date.now() - daysAgo * 86_400_000);
  return getShanghaiDateISO(d);
}

/** Returns HH:mm in Asia/Shanghai timezone */
export function getShanghaiHHMM(date: Date = new Date()): string {
  const { hour, minute } = getShanghaiParts(date);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/** Returns YYYY-MM-DD HH:mm in Asia/Shanghai timezone */
export function getShanghaiStamp(date: Date = new Date()): string {
  return `${getShanghaiDateISO(date)} ${getShanghaiHHMM(date)}`;
}

/**
 * Safely parses an ISO timestamp (whether UTC with `Z`, explicit offset, or
 * local `YYYY-MM-DDTHH:mm:ss`) and formats HH:mm in Asia/Shanghai.
 */
export function formatIsoToShanghaiHHMM(iso: string): string {
  if (!iso) return '';
  // If string has timezone suffix (`Z` or `+08:00` / `-05:00`), parse as exact instant
  if (/([zZ]|[+-]\d{2}:?\d{2})$/.test(iso)) {
    const parsed = new Date(iso);
    if (!Number.isNaN(parsed.getTime())) {
      return getShanghaiHHMM(parsed);
    }
  }
  // If local timestamp without timezone (`YYYY-MM-DDTHH:mm:ss`), treat as Asia/Shanghai (+08:00)
  const localMatch = iso.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
  if (localMatch) {
    return localMatch[2];
  }
  const fallback = new Date(iso);
  if (!Number.isNaN(fallback.getTime())) {
    return getShanghaiHHMM(fallback);
  }
  return iso.slice(5);
}

/** Formats an ISO timestamp to YYYY-MM-DD HH:mm in Asia/Shanghai */
export function formatIsoToShanghaiDateTime(iso: string): string {
  if (!iso) return '';
  const hasTz = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso);
  const parsed = new Date(hasTz ? iso : `${iso.replace(' ', 'T')}+08:00`);
  if (!Number.isNaN(parsed.getTime())) {
    return getShanghaiStamp(parsed);
  }
  return iso.slice(0, 16).replace('T', ' ');
}

/** Parses any stored timestamp into an epoch ms number using Asia/Shanghai for naive timestamps */
export function parseToEpochMs(iso: string): number {
  if (!iso) return 0;
  const hasTz = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso);
  if (hasTz) {
    const t = new Date(iso).getTime();
    return Number.isNaN(t) ? 0 : t;
  }
  const normalized = iso.includes('T') ? iso : `${iso}T00:00:00`;
  const t = new Date(`${normalized}+08:00`).getTime();
  return Number.isNaN(t) ? 0 : t;
}

/** Returns weekday label (周日..周六) for a YYYY-MM-DD date string */
export function getWeekdayShortFromISO(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return '';
  const idx = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return WEEKDAYS_SHORT[idx] || '';
}

/** Returns Chinese greeting and date line in Asia/Shanghai */
export function getShanghaiGreetingAndDate(date: Date = new Date()): {
  greeting: string;
  dateLine: string;
} {
  const { year, month, day, hour, weekdayIndex } = getShanghaiParts(date);
  let greeting = '晚上好';
  if (hour < 6) greeting = '夜深了';
  else if (hour < 12) greeting = '早上好';
  else if (hour < 14) greeting = '中午好';
  else if (hour < 18) greeting = '下午好';

  const dateLine = `${year}年${month}月${day}日 ${WEEKDAYS_LONG[weekdayIndex]}`;
  return { greeting, dateLine };
}

/** Returns current Monday..Sunday dates in Asia/Shanghai */
export function getShanghaiCurrentWeekDates(): Array<{ label: string; iso: string }> {
  const todayISO = getShanghaiDateISO();
  const [y, m, d] = todayISO.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const jsDay = utcDate.getUTCDay(); // 0 Sun .. 6 Sat
  const diffToMonday = jsDay === 0 ? -6 : 1 - jsDay;
  const labels = ['一', '二', '三', '四', '五', '六', '日'];
  return labels.map((label, idx) => {
    const dt = new Date(Date.UTC(y, m - 1, d + diffToMonday + idx));
    const yy = dt.getUTCFullYear();
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(dt.getUTCDate()).padStart(2, '0');
    return { label, iso: `${yy}-${mm}-${dd}` };
  });
}
