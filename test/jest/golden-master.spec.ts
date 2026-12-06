import { readFileSync } from 'fs';
import { join } from 'path';
import { GildedRose, Item } from '@/gilded-rose';

/**
 * Golden master: every combination of name, sellIn and quality is run for a few days and compared with a
 * reference file. The reference is never regenerated from the current code.
 *
 * - `golden-master.txt` was produced once by the original kata code (commit 70f7775), before any refactoring.
 * - `golden-master-conjured.txt` covers the Conjured items, which the original code did not have. It was
 *   produced by the first Conjured implementation (commit 506d252), before the rules were merged.
 */

const ORIGINAL_NAMES = [
  '+5 Dexterity Vest',
  'Aged Brie',
  'Sulfuras, Hand of Ragnaros',
  'Backstage passes to a TAFKAL80ETC concert',
];
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const CONJURED = 'Conjured Mana Cake';
const LEGENDARY_QUALITY = 80;
const DAYS = 3;

const range = (from: number, to: number): number[] =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

const SELL_INS = range(-2, 15);
const ALLOWED_QUALITIES = range(0, 50);

function simulateOne(name: string, sellIn: number, quality: number): string {
  const item = new Item(name, sellIn, quality);
  const gildedRose = new GildedRose([item]);
  const evolution = [`${name}, ${sellIn}, ${quality}`];
  for (let day = 1; day <= DAYS; day++) {
    gildedRose.updateQuality();
    evolution.push(`${item.sellIn},${item.quality}`);
  }
  return evolution.join(' -> ');
}

function simulateEveryAllowedQuality(name: string): string[] {
  return SELL_INS.flatMap((sellIn) => ALLOWED_QUALITIES.map((quality) => simulateOne(name, sellIn, quality)));
}

function simulateOriginalItems(): string[] {
  return [
    ...ORIGINAL_NAMES.flatMap(simulateEveryAllowedQuality),
    ...SELL_INS.map((sellIn) => simulateOne(SULFURAS, sellIn, LEGENDARY_QUALITY)),
  ];
}

const readReference = (file: string): string[] =>
  readFileSync(join(__dirname, file), 'utf8').trimEnd().split('\n');

describe('golden master', () => {
  it('behaviour matches the original code', () => {
    expect(simulateOriginalItems()).toEqual(readReference('golden-master.txt'));
  });

  it('conjured behaviour matches the first implementation', () => {
    expect(simulateEveryAllowedQuality(CONJURED)).toEqual(readReference('golden-master-conjured.txt'));
  });
});
