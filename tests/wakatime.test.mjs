import { describe, expect, test } from 'bun:test';
import { barWidth, fetchWakaTime, formatDuration, parseWakaTime } from '../src/wakatime.ts';

const units = { hours: 'h', minutes: 'm' };

const range = (totalSeconds, languages) => ({
  start: '2026-12-12',
  end: '2026-12-18',
  totalSeconds,
  languages,
});

const payload = () => ({
  updatedAt: '2026-12-19T10:00:00Z',
  lastWeek: range(80280, [{ name: 'C#', seconds: 3600, percent: 4.48 }]),
  allTime: { ...range(4803660, [{ name: 'Markdown', seconds: 1289520, percent: 22.35 }]), start: '2024-01-18' },
});

const response = (body, status = 200) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

describe('formatDuration', () => {
  test('formats hours and minutes', () => {
    expect(formatDuration(80280, units)).toBe('22h 18m');
    expect(formatDuration(3600, units)).toBe('1h 0m');
    expect(formatDuration(2400, units)).toBe('40m');
    expect(formatDuration(59, units)).toBe('0m');
    expect(formatDuration(4803660, units)).toBe('1334h 21m');
  });

  test('uses the given unit labels', () => {
    expect(formatDuration(80280, { hours: 'h', minutes: 'min' })).toBe('22h 18min');
  });

  test('shows 0m for negative or non-finite input', () => {
    expect(formatDuration(-5, units)).toBe('0m');
    expect(formatDuration(Number.NaN, units)).toBe('0m');
  });
});

describe('barWidth', () => {
  test('rounds, clamps and keeps a nonzero share visible', () => {
    expect(barWidth(4.48)).toBe(4);
    expect(barWidth(0)).toBe(0);
    expect(barWidth(0.2)).toBe(1);
    expect(barWidth(100)).toBe(100);
    expect(barWidth(140)).toBe(100);
    expect(barWidth(-3)).toBe(0);
    expect(barWidth(Number.NaN)).toBe(0);
  });
});

describe('parseWakaTime', () => {
  test('accepts the API shape and ignores updatedAt', () => {
    const { updatedAt, ...expected } = payload();
    expect(parseWakaTime(payload())).toEqual(expected);
  });

  test('ignores unknown extra keys', () => {
    const data = { ...payload(), extra: 1 };
    data.lastWeek.surprise = true;
    expect(parseWakaTime(data)).toEqual(parseWakaTime(payload()));
  });

  test('rejects anything of the wrong shape', () => {
    expect(parseWakaTime(null)).toBeNull();
    expect(parseWakaTime({ error: 'not ready' })).toBeNull();
    expect(parseWakaTime({ lastWeek: {} })).toBeNull();
    const bad = payload();
    bad.lastWeek.languages[0].seconds = '3600';
    expect(parseWakaTime(bad)).toBeNull();
  });
});

describe('fetchWakaTime', () => {
  test('requests the API URL with the default cache mode and returns parsed stats', async () => {
    const calls = [];
    const fake = async (...args) => {
      calls.push(args);
      return response(payload());
    };
    const stats = await fetchWakaTime(fake);
    expect(calls).toHaveLength(1);
    expect(calls[0][0]).toBe('https://api.marcopisco.com/wakatime');
    expect(calls[0][1] === undefined || calls[0][1].cache === undefined).toBe(true);
    expect(stats.allTime.totalSeconds).toBe(4803660);
  });

  test('rejects on 503, network error and invalid JSON', async () => {
    await expect(fetchWakaTime(async () => response({ error: 'not ready' }, 503))).rejects.toThrow();
    await expect(fetchWakaTime(async () => Promise.reject(new TypeError('network')))).rejects.toThrow();
    await expect(fetchWakaTime(async () => response('not json'))).rejects.toThrow();
  });

  test('rejects on a 200 with the wrong shape', async () => {
    await expect(fetchWakaTime(async () => response({ error: 'not ready' }))).rejects.toThrow();
  });
});
