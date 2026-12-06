import { ItemState } from './item-state';
import { updaterFor } from './item-updater-registry';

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

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      const today = new ItemState(item.sellIn, item.quality);
      const tomorrow = updaterFor(item.name)(today);
      write(tomorrow, item);
    }

    return this.items;
  }
}

/** The only place that modifies an item. */
function write(state: ItemState, item: Item): void {
  item.sellIn = state.sellIn;
  item.quality = state.quality;
}
