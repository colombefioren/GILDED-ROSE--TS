const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

/** An item whose sellIn goes below this value has passed its sell date. */
const SELL_DATE = 0;

/**
 * The values of an item on a given day. Immutable: every change returns a new state.
 * `readonly` is only checked by the compiler, so the instance is also frozen at run time.
 */
export class ItemState {
  constructor(readonly sellIn: number, readonly quality: number) {
    Object.freeze(this);
  }

  increaseQuality(): ItemState {
    return this.quality < MAX_QUALITY ? new ItemState(this.sellIn, this.quality + 1) : this;
  }

  decreaseQuality(amount: number): ItemState {
    return this.quality > MIN_QUALITY ? new ItemState(this.sellIn, Math.max(MIN_QUALITY, this.quality - amount)) : this;
  }

  dropQuality(): ItemState {
    return new ItemState(this.sellIn, MIN_QUALITY);
  }

  passOneDay(): ItemState {
    return new ItemState(this.sellIn - 1, this.quality);
  }

  isPastSellDate(): boolean {
    return this.sellIn < SELL_DATE;
  }
}
