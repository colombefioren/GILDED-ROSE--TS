import type { Item } from './gilded-rose';

/** Applies the rule of one category to an item for one day. */
export type ItemUpdater = (item: Item) => void;

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

/** An item whose sellIn goes below this value has passed its sell date. */
const SELL_DATE = 0;

/** With fewer days left than this, a backstage pass gains one more point. */
const FIRST_BONUS_BELOW = 11;
const SECOND_BONUS_BELOW = 6;

/** Loses quality every day, twice as fast after the sell date. */
export const normalUpdater: ItemUpdater = (item) => {
  decreaseQuality(item);
  item.sellIn = item.sellIn - 1;
  if (isPastSellDate(item)) {
    decreaseQuality(item);
  }
};

/** Gains quality every day, twice as fast after the sell date. */
export const agedBrieUpdater: ItemUpdater = (item) => {
  increaseQuality(item);
  item.sellIn = item.sellIn - 1;
  if (isPastSellDate(item)) {
    increaseQuality(item);
  }
};

/** Gains quality faster as the concert approaches, worth nothing after it. */
export const backstagePassUpdater: ItemUpdater = (item) => {
  increaseQuality(item);
  if (item.sellIn < FIRST_BONUS_BELOW) {
    increaseQuality(item);
  }
  if (item.sellIn < SECOND_BONUS_BELOW) {
    increaseQuality(item);
  }
  item.sellIn = item.sellIn - 1;
  if (isPastSellDate(item)) {
    item.quality = item.quality - item.quality;
  }
};

/** Loses quality twice as fast as a normal item. */
export const conjuredUpdater: ItemUpdater = (item) => {
  decreaseQuality(item);
  decreaseQuality(item);
  item.sellIn = item.sellIn - 1;
  if (isPastSellDate(item)) {
    decreaseQuality(item);
    decreaseQuality(item);
  }
};

/** Legendary item: never sold, never loses quality. */
export const sulfurasUpdater: ItemUpdater = () => {};

function isPastSellDate(item: Item): boolean {
  return item.sellIn < SELL_DATE;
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
