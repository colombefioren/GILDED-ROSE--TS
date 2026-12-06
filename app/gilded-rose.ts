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
      updateItem(item);
    }

    return this.items;
  }
}

function updateItem(item: Item): void {
  if (item.name == SULFURAS) {
    return; // Legendary: never sold, never loses quality.
  }
  updateQualityForTheDay(item);
  item.sellIn = item.sellIn - 1;
  if (item.sellIn < SELL_DATE) {
    updateQualityOncePastSellDate(item);
  }
}

function updateQualityForTheDay(item: Item): void {
  if (item.name == AGED_BRIE) {
    increaseQuality(item);
  } else if (item.name == BACKSTAGE_PASSES) {
    increaseQuality(item);
    if (item.sellIn < FIRST_BONUS_BELOW) {
      increaseQuality(item);
    }
    if (item.sellIn < SECOND_BONUS_BELOW) {
      increaseQuality(item);
    }
  } else {
    decreaseQuality(item);
  }
}

function updateQualityOncePastSellDate(item: Item): void {
  if (item.name == AGED_BRIE) {
    increaseQuality(item);
  } else if (item.name == BACKSTAGE_PASSES) {
    item.quality = item.quality - item.quality;
  } else {
    decreaseQuality(item);
  }
}

function increaseQuality(item: Item): void {
  if (item.quality < MAX_QUALITY) {
    item.quality = item.quality + 1;
  }
}

function decreaseQuality(item: Item): void {
  if (item.quality > MIN_QUALITY) {
    item.quality = item.quality - 1;
  }
}
