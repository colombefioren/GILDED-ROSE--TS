import type { ItemUpdater } from './updaters';
import { agedBrieUpdater, backstagePassUpdater, normalUpdater, sulfurasUpdater } from './updaters';

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';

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
  return UPDATERS_BY_NAME.get(String(name)) ?? normalUpdater;
}
