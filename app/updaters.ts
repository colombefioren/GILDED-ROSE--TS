import type { ItemState } from './item-state';

/** The rule of one item category: it computes the state of the next day and changes nothing. */
export type ItemUpdater = (today: ItemState) => ItemState;

/** With fewer days left than this, a backstage pass gains one more point. */
const FIRST_BONUS_BELOW = 11;
const SECOND_BONUS_BELOW = 6;

/** Loses quality every day, twice as fast after the sell date. */
export const normalUpdater: ItemUpdater = (today) => {
  const tomorrow = today.decreaseQuality().passOneDay();
  return tomorrow.isPastSellDate() ? tomorrow.decreaseQuality() : tomorrow;
};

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

/** Loses quality twice as fast as a normal item. */
export const conjuredUpdater: ItemUpdater = (today) => {
  const tomorrow = loseTwoQuality(today).passOneDay();
  return tomorrow.isPastSellDate() ? loseTwoQuality(tomorrow) : tomorrow;
};

function loseTwoQuality(state: ItemState): ItemState {
  return state.decreaseQuality().decreaseQuality();
}

/** Legendary item: never sold, never loses quality. */
export const sulfurasUpdater: ItemUpdater = (today) => today;
