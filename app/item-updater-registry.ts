import type { ItemUpdater } from './item-updater';
import {
  agedBrieUpdater,
  backstagePassUpdater,
  conjuredUpdater,
  normalUpdater,
  sulfurasUpdater,
} from './updaters';

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const CONJURED_PREFIX = 'Conjured';

/**
 * The rules of the categories known by their exact name.
 * To add a category, write its updater and register it here.
 */
const UPDATERS_BY_NAME: ReadonlyMap<string, ItemUpdater> = new Map([
  [AGED_BRIE, agedBrieUpdater],
  [BACKSTAGE_PASSES, backstagePassUpdater],
  [SULFURAS, sulfurasUpdater],
]);

export function updaterFor(name: string): ItemUpdater {
  // String() so that a String object behaves like its text, as it did in the original code.
  const text = String(name);
  return UPDATERS_BY_NAME.get(text) ?? (text.startsWith(CONJURED_PREFIX) ? conjuredUpdater : normalUpdater);
}
