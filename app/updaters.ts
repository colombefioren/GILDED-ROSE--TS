import type { ItemState } from './item-state';

/** The rule of one item category: it computes the state of the next day and changes nothing. */
export type ItemUpdater = (today: ItemState) => ItemState;

/** With fewer days left than this, a backstage pass gains one more point. */
const FIRST_BONUS_BELOW = 11;
const SECOND_BONUS_BELOW = 6;

const NORMAL_DAILY_LOSS = 1;
const CONJURED_DAILY_LOSS = 2;

/** Loses the same amount of quality every day, and the same amount again once past the sell date. */
const degradingUpdater = (dailyLoss: number): ItemUpdater => (today) => {
  const tomorrow = today.decreaseQuality(dailyLoss).passOneDay();
  return tomorrow.isPastSellDate() ? tomorrow.decreaseQuality(dailyLoss) : tomorrow;
};

export const normalUpdater = degradingUpdater(NORMAL_DAILY_LOSS);

/** Loses quality twice as fast as a normal item. */
export const conjuredUpdater = degradingUpdater(CONJURED_DAILY_LOSS);

/** Gains quality every day, twice as fast after the sell date. */
export const agedBrieUpdater: ItemUpdater = (today) => {
  const tomorrow = today.increaseQuality().passOneDay();
  return tomorrow.isPastSellDate() ? tomorrow.increaseQuality() : tomorrow;
};

/** Gains quality faster as the concert approaches, worth nothing after it. */
export const backstagePassUpdater: ItemUpdater = (today) => {
  const tomorrow = raiseQualityBeforeConcert(today).passOneDay();
  return tomorrow.isPastSellDate() ? tomorrow.dropQuality() : tomorrow;
};

function raiseQualityBeforeConcert(today: ItemState): ItemState {
  let raised = today.increaseQuality();
  if (today.sellIn < FIRST_BONUS_BELOW) {
    raised = raised.increaseQuality();
  }
  if (today.sellIn < SECOND_BONUS_BELOW) {
    raised = raised.increaseQuality();
  }
  return raised;
}

/** Legendary item: never sold, never loses quality. */
export const sulfurasUpdater: ItemUpdater = (today) => today;
