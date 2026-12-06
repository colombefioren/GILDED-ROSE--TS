import { Item, GildedRose } from '@/gilded-rose';

/**
 * Characterization tests: they record what updateQuality() does today, whether that behaviour is right or
 * wrong, so that a refactoring cannot change it unnoticed.
 * Each row reads: sellIn, quality, then the sellIn and quality expected after one day.
 */

const NORMAL = '+5 Dexterity Vest';
const BRIE = 'Aged Brie';
const PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const CONJURED = 'Conjured Mana Cake';

type OneDay = [sellIn: number, quality: number, expectedSellIn: number, expectedQuality: number];

const oneDayTitle = 'sellIn %p, quality %p becomes sellIn %p, quality %p';

function expectOneDay(name: unknown, sellIn: number, quality: number, expectedSellIn: number, expectedQuality: number) {
  const item = new Item(name, sellIn, quality);

  new GildedRose([item]).updateQuality();

  expect(item).toEqual(new Item(name, expectedSellIn, expectedQuality));
}

describe('a normal item', () => {
  it.each<OneDay>([
    [10, 20, 9, 19],   // before the sell date: loses 1
    [1, 20, 0, 19],    // last day before the sell date: still loses 1
    [0, 20, -1, 18],   // sell date passed: loses 2
    [-5, 20, -6, 18],  // long after: still loses 2
    [10, 0, 9, 0],     // never goes below 0
    [0, 1, -1, 0],     // only 1 left after the date: stops at 0
    [0, 0, -1, 0],
    [10, 1, 9, 0],     // the last point is lost
    [0, 2, -1, 0],     // loses exactly the 2 left
  ])(oneDayTitle, (sellIn, quality, expectedSellIn, expectedQuality) => {
    expectOneDay(NORMAL, sellIn, quality, expectedSellIn, expectedQuality);
  });
});

describe('aged brie', () => {
  it.each<OneDay>([
    [2, 0, 1, 1],      // gains 1
    [1, 0, 0, 1],      // last day before the sell date: gains 1
    [0, 0, -1, 2],     // sell date passed: gains 2
    [0, 48, -1, 50],   // a gain of 2 reaches 50 exactly
    [-5, 10, -6, 12],
    [5, 49, 4, 50],    // reaches 50
    [5, 50, 4, 50],    // never goes above 50
    [0, 49, -1, 50],   // after the date, stops at 50
    [0, 50, -1, 50],
  ])(oneDayTitle, (sellIn, quality, expectedSellIn, expectedQuality) => {
    expectOneDay(BRIE, sellIn, quality, expectedSellIn, expectedQuality);
  });
});

describe('backstage passes', () => {
  it.each<OneDay>([
    [15, 20, 14, 21],  // far from the concert: gains 1
    [11, 20, 10, 21],  // 11 days: still gains 1
    [10, 20, 9, 22],   // 10 days: gains 2
    [6, 20, 5, 22],    // 6 days: still gains 2
    [5, 20, 4, 23],    // 5 days: gains 3
    [1, 20, 0, 23],    // last day: gains 3
    [0, 20, -1, 0],    // the concert is over: worth nothing
    [-1, 20, -2, 0],
    [15, 50, 14, 50],  // never goes above 50
    [10, 49, 9, 50],   // a gain of 2 is cut at 50
    [10, 48, 9, 50],   // a gain of 2 reaches 50 exactly
    [5, 49, 4, 50],    // a gain of 3 is cut at 50
    [5, 48, 4, 50],
    [5, 47, 4, 50],
    [10.5, 20, 9.5, 22], // sellIn is not always a whole number: 10.5 is "less than 11"
    [5.5, 20, 4.5, 23],  // and 5.5 is "less than 6"
  ])(oneDayTitle, (sellIn, quality, expectedSellIn, expectedQuality) => {
    expectOneDay(PASSES, sellIn, quality, expectedSellIn, expectedQuality);
  });
});

describe('sulfuras', () => {
  it.each<OneDay>([
    [10, 80, 10, 80],  // nothing changes
    [0, 80, 0, 80],
    [-1, 80, -1, 80],  // even with a negative sellIn
    [5, 10, 5, 10],    // the quality is not forced to 80
    [-1, 0, -1, 0],
  ])(oneDayTitle, (sellIn, quality, expectedSellIn, expectedQuality) => {
    expectOneDay(SULFURAS, sellIn, quality, expectedSellIn, expectedQuality);
  });
});

describe('a conjured item', () => {
  it.each<OneDay>([
    [3, 6, 2, 4],      // loses 2 before the sell date, twice as fast as a normal item
    [1, 6, 0, 4],      // last day before the sell date: still loses 2
    [0, 6, -1, 2],     // sell date passed: loses 4
    [10, 1, 9, 0],     // never goes below 0
    [10, 0, 9, 0],     // nothing left to lose
    [0, 3, -1, 0],     // only 3 left after the date: stops at 0
    [0, 4, -1, 0],     // loses exactly the 4 left
  ])(oneDayTitle, (sellIn, quality, expectedSellIn, expectedQuality) => {
    expectOneDay(CONJURED, sellIn, quality, expectedSellIn, expectedQuality);
  });

  it.each(['Conjured', 'Conjured Aged Brie', 'Conjured Sulfuras, Hand of Ragnaros'])(
    'any name that starts with Conjured is a conjured item: %p', (name) => {
      expectOneDay(name, 5, 10, 4, 8);
    });
});

describe('names', () => {
  it.each(['aged brie', 'Sulfuras', 'Backstage passes to another concert', 'conjured Mana Cake', 'Mana Cake Conjured'])(
    'a name that only looks special is a normal item: %p', (almostSpecialName) => {
      expectOneDay(almostSpecialName, 2, 10, 1, 9);
    });

  it.each([null, undefined])('an item without a name (%p) is a normal item', (missingName) => {
    expectOneDay(missingName, 10, 20, 9, 19);
  });

  it('a name given as a String object is recognised', () => {
    expectOneDay(new String(BRIE), 2, 10, 1, 11);
  });
});

// The rules never check the quality they start from: a value outside 0 to 50 is simply processed.
describe('a quality outside 0 to 50', () => {
  it.each<[name: string, ...OneDay]>([
    [NORMAL, 10, -1, 9, -1],      // already below 0: nothing left to lose
    [NORMAL, 10, 51, 9, 50],
    [NORMAL, 10, 60, 9, 59],
    [NORMAL, 0, 60, -1, 58],
    [BRIE, 10, -10, 9, -9],       // below 0: still gains 1
    [BRIE, 0, -1, -1, 1],
    [BRIE, 10, 60, 9, 60],        // above 50: stays as it is
    [PASSES, 10, -10, 9, -8],
    [PASSES, 10, 60, 9, 60],
    [PASSES, 0, 60, -1, 0],       // the concert is over: worth nothing
    [SULFURAS, 10, 60, 10, 60],
  ])('%p, sellIn %p, quality %p becomes sellIn %p, quality %p', (name, sellIn, quality, expectedSellIn, expectedQuality) => {
    expectOneDay(name, sellIn, quality, expectedSellIn, expectedQuality);
  });
});

describe('the inventory', () => {
  it('updates every item by its own rule', () => {
    const items = [
      new Item(NORMAL, 10, 20),
      new Item(BRIE, 10, 20),
      new Item(SULFURAS, 10, 80),
      new Item(PASSES, 10, 20),
    ];

    new GildedRose(items).updateQuality();

    expect(items).toEqual([
      new Item(NORMAL, 9, 19),
      new Item(BRIE, 9, 21),
      new Item(SULFURAS, 10, 80),
      new Item(PASSES, 9, 22),
    ]);
  });

  it('a missing inventory is rejected at construction', () => {
    expect(() => new GildedRose(null as unknown as Item[])).toThrow(new TypeError('inventory is required'));
  });

  it.each([null, undefined])('a missing item (%p) is rejected and the inventory is left untouched', (missingItem) => {
    const valid = new Item(NORMAL, 10, 20);
    const gildedRose = new GildedRose([valid, missingItem as unknown as Item]);

    expect(() => gildedRose.updateQuality()).toThrow(new TypeError('item is required'));
    expect(valid).toEqual(new Item(NORMAL, 10, 20));
  });

  it('modifies the items in place and returns the same array', () => {
    const item = new Item(NORMAL, 10, 20);
    const items = [item];
    const gildedRose = new GildedRose(items);

    const returned = gildedRose.updateQuality();

    expect(returned).toBe(items);
    expect(gildedRose.items).toBe(items);
    expect(items[0]).toBe(item);
    expect(item.quality).toBe(19);
  });

  it('accepts an empty inventory, given or by default', () => {
    expect(new GildedRose([]).updateQuality()).toEqual([]);
    expect(new GildedRose().updateQuality()).toEqual([]);
  });
});
