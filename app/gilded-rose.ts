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
    if (items == null) {
      throw new TypeError('inventory is required');
    }
    this.items = items;
  }

  updateQuality() {
    // Checked first, so that an invalid item leaves the whole inventory untouched.
    this.items.forEach(requireValid);

    for (const item of this.items) {
      const today = new ItemState(item.sellIn, item.quality);
      const tomorrow = updaterFor(item.name)(today);
      write(tomorrow, item);
    }

    return this.items;
  }
}

function requireValid(item: Item): void {
  if (item == null) {
    throw new TypeError('item is required');
  }
}

/** The only place that modifies an item. */
function write(state: ItemState, item: Item): void {
  item.sellIn = state.sellIn;
  item.quality = state.quality;
}
