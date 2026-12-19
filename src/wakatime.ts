import { WAKATIME_URL } from './content';

export type LanguageShare = { name: string; seconds: number; percent: number };
export type RangeStats = {
  start: string;
  end: string;
  totalSeconds: number;
  languages: readonly LanguageShare[];
};
export type WakaTimeStats = { lastWeek: RangeStats; allTime: RangeStats };
export type DurationUnits = { hours: string; minutes: string };

const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const FULL_BAR = 100;

export function formatDuration(totalSeconds: number, units: DurationUnits): string {
  const seconds = Number.isFinite(totalSeconds) && totalSeconds > 0 ? totalSeconds : 0;
  const totalMinutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR);
  const minutes = `${totalMinutes % MINUTES_PER_HOUR}${units.minutes}`;
  return hours > 0 ? `${hours}${units.hours} ${minutes}` : minutes;
}

// Integer 0..100; a nonzero share never rounds down to an invisible bar.
export function barWidth(percent: number): number {
  if (!Number.isFinite(percent) || percent <= 0) {
    return 0;
  }
  return Math.min(FULL_BAR, Math.max(1, Math.round(percent)));
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

function parseLanguage(value: unknown): LanguageShare | null {
  if (!isRecord(value)) {
    return null;
  }
  const { name, seconds, percent } = value;
  if (typeof name !== 'string' || typeof seconds !== 'number' || typeof percent !== 'number') {
    return null;
  }
  return { name, seconds, percent };
}

function parseRange(value: unknown): RangeStats | null {
  if (!isRecord(value)) {
    return null;
  }
  const { start, end, totalSeconds, languages } = value;
  if (typeof start !== 'string' || typeof end !== 'string' || typeof totalSeconds !== 'number') {
    return null;
  }
  if (!Array.isArray(languages)) {
    return null;
  }
  const parsed = languages.map(parseLanguage);
  if (parsed.some((language) => language === null)) {
    return null;
  }
  return { start, end, totalSeconds, languages: parsed as LanguageShare[] };
}

export function parseWakaTime(json: unknown): WakaTimeStats | null {
  if (!isRecord(json)) {
    return null;
  }
  const lastWeek = parseRange(json.lastWeek);
  const allTime = parseRange(json.allTime);
  return lastWeek && allTime ? { lastWeek, allTime } : null;
}

export async function fetchWakaTime(fetchImpl: typeof fetch = fetch): Promise<WakaTimeStats> {
  const response = await fetchImpl(WAKATIME_URL);
  if (!response.ok) {
    throw new Error(`WakaTime API answered ${response.status}`);
  }
  const stats = parseWakaTime(await response.json());
  if (!stats) {
    throw new Error('WakaTime API answered an unexpected shape');
  }
  return stats;
}
