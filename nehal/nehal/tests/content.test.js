import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { POEM_COUPLETS, POEM_PAGES, LETTER } from '../src/config/content.js';
import { createOrder, orderStatus, remainingMs, announce, collect, PREP_MS } from '../src/state/order.js';

// Source of truth: the brief itself (verbatim). Outer « » are delimiters.
const brief = readFileSync(new URL('./fixtures/brief.txt', import.meta.url), 'utf8');
const between = (start, end) => { const i = brief.indexOf(start); const j = brief.indexOf(end, i); return brief.slice(i, j); };

describe('poem integrity', () => {
  const block = between('«امیدی بر جماعت نیست', 'Presentation');
  const orig = block.trim().replace(/^«/, '').replace(/»$/, '').split('\n').map((l) => l.trim()).filter(Boolean);
  it('has all 14 lines in order, character-for-character', () => {
    expect(POEM_COUPLETS.flat()).toEqual(orig);
    expect(orig.length).toBe(14);
  });
  it('notebook pages cover every couplet exactly once', () => {
    expect(POEM_PAGES.flat()).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});
describe('letter integrity', () => {
  it('matches the brief exactly', () => {
    const m = brief.match(/«(اینم جایزه من به تو[^\n]*?)»\n/);
    expect(m).toBeTruthy();
    expect(LETTER).toBe(m[1]);
  });
});
describe('order timer', () => {
  it('is 60 s of elapsed time, independent of frames', () => {
    const o = createOrder('latte', null, 1000);
    expect(orderStatus(o, 1000)).toBe('preparing');
    expect(remainingMs(o, 31_000)).toBe(30_000);
    expect(orderStatus(o, 1000 + PREP_MS - 1)).toBe('preparing');
    expect(orderStatus(o, 1000 + PREP_MS)).toBe('ready');
  });
  it('recovers after long suspension', () => { expect(orderStatus(createOrder('tea', null, 0), 9_999_999)).toBe('ready'); });
  it('announces once; collect only when ready', () => {
    let o = createOrder('tea', 'cake', 0);
    expect(collect(o, 1000).collected).toBe(false);
    o = announce(o); expect(o.announced).toBe(true); expect(announce(o)).toBe(o);
    expect(collect(o, PREP_MS).collected).toBe(true);
  });
});
