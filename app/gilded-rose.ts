export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

/** An item whose sellIn goes below this value has passed its sell date. */
const SELL_DATE = 0;

/** With fewer days left than this, a backstage pass gains one more point. */
const FIRST_BONUS_BELOW = 11;
const SECOND_BONUS_BELOW = 6;

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      if (item.name != AGED_BRIE && item.name != BACKSTAGE_PASSES) {
        if (item.quality > MIN_QUALITY) {
          if (item.name != SULFURAS) {
            item.quality = item.quality - 1
          }
        }
      } else {
        if (item.quality < MAX_QUALITY) {
          item.quality = item.quality + 1
          if (item.name == BACKSTAGE_PASSES) {
            if (item.sellIn < FIRST_BONUS_BELOW) {
              if (item.quality < MAX_QUALITY) {
                item.quality = item.quality + 1
              }
            }
            if (item.sellIn < SECOND_BONUS_BELOW) {
              if (item.quality < MAX_QUALITY) {
                item.quality = item.quality + 1
              }
            }
          }
        }
      }
      if (item.name != SULFURAS) {
        item.sellIn = item.sellIn - 1;
      }
      if (item.sellIn < SELL_DATE) {
        if (item.name != AGED_BRIE) {
          if (item.name != BACKSTAGE_PASSES) {
            if (item.quality > MIN_QUALITY) {
              if (item.name != SULFURAS) {
                item.quality = item.quality - 1
              }
            }
          } else {
            item.quality = item.quality - item.quality
          }
        } else {
          if (item.quality < MAX_QUALITY) {
            item.quality = item.quality + 1
          }
        }
      }
    }

    return this.items;
  }
}
