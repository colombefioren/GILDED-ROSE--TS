import type { ItemState } from './item-state';
import { dailyUpdater, type ItemUpdater } from './item-updater';

/** With fewer days left than this, a backstage pass gains one more point. */
const FIRST_BONUS_BELOW = 11;
const SECOND_BONUS_BELOW = 6;

const NORMAL_DAILY_LOSS = 1;
const CONJURED_DAILY_LOSS = 2;

/** Loses the same amount of quality every day, and the same amount again once past the sell date. */
const degradingUpdater = (dailyLoss: number): ItemUpdater =>
  dailyUpdater({
    changeQualityForTheDay: (today) => today.decreaseQuality(dailyLoss),
    changeQualityOncePastSellDate: (state) => state.decreaseQuality(dailyLoss),
  });

export const normalUpdater = degradingUpdater(NORMAL_DAILY_LOSS);

/** Loses quality twice as fast as a normal item. */
export const conjuredUpdater = degradingUpdater(CONJURED_DAILY_LOSS);

/** Gains quality every day, twice as fast after the sell date. */
export const agedBrieUpdater = dailyUpdater({
  changeQualityForTheDay: (today) => today.increaseQuality(),
  changeQualityOncePastSellDate: (state) => state.increaseQuality(),
});

/** Gains quality faster as the concert approaches, worth nothing after it. */
export const backstagePassUpdater = dailyUpdater({
  changeQualityForTheDay: raiseQualityBeforeConcert,
  changeQualityOncePastSellDate: (state) => state.dropQuality(),
});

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
