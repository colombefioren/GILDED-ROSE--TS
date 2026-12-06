import type { ItemState } from './item-state';

/** The rule of one item category: it computes the state of the next day and changes nothing. */
export type ItemUpdater = (today: ItemState) => ItemState;

/** What differs from one category to another in the steps of a day. */
export interface DailyQualityRules {
  /** The quality change of the day, decided from the state before the sell date moves. */
  readonly changeQualityForTheDay: (today: ItemState) => ItemState;
  readonly changeQualityOncePastSellDate: (state: ItemState) => ItemState;
}

/**
 * The steps of one day, written once: the quality changes, the sell date gets one day closer, then an item
 * past its sell date gets a second quality change.
 */
export function dailyUpdater(rules: DailyQualityRules): ItemUpdater {
  return (today) => {
    const tomorrow = rules.changeQualityForTheDay(today).passOneDay();
    return tomorrow.isPastSellDate() ? rules.changeQualityOncePastSellDate(tomorrow) : tomorrow;
  };
}
