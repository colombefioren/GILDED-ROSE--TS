# Gilded Rose in TypeScript

The [Gilded Rose kata](https://github.com/emilybache/GildedRose-Refactoring-Kata) refactored step by step, then extended with "Conjured" items. The rules are in [`GildedRoseRequirements.md`](GildedRoseRequirements.md). The `Item` class is not modified, as the kata requires.

## Run it

```sh
npm install
npm test          # Jest: unit tests, golden masters, approval snapshots
npm run lint      # typescript-eslint
npm run compile   # type-check only (tsc --noEmit)
```

Print the stock over several days:

```sh
npx ts-node test/golden-master-text-test.ts 10
```

Node 20 or later is required. The original kata TextTest setup is not part of this repository; `texttest_rig.py` runs the fixture for it.

## Design

| File | Role |
| --- | --- |
| `app/gilded-rose.ts` | `Item` (unchanged) and `GildedRose`. Checks every item first, then asks the registry for a rule and is the only place that modifies an `Item`. |
| `app/item-updater-registry.ts` | Chooses the rule from the item name. |
| `app/item-updater.ts` | The `ItemUpdater` type, and `dailyUpdater`, which writes the steps of a day once. |
| `app/updaters.ts` | One rule per category, each reduced to its own quality changes. |
| `app/item-state.ts` | `sellIn` and `quality` as an immutable, frozen value. |

Rules are plain functions rather than classes: they have no state, so a function and a typed `ReadonlyMap` say the same thing with less code. `ItemState` stays a class because its methods read like the business (`today.increaseQuality().passOneDay()`).

To add a category, write its updater in `app/updaters.ts` and register it in `app/item-updater-registry.ts`.

### Rules beyond the original code

- A name that starts with `Conjured` loses quality twice as fast as a normal item.
- A missing inventory or a missing item throws a `TypeError` with an explicit message, before any item is changed.

### What is deliberately not changed

- A quality outside 0 to 50, and a name that is missing, are not rejected: the original code processes them, so they still are.
- Names are matched exactly, except that a `String` object matches its text, as in the original code.

### Known differences from the original code

Checked on 53,504 scenarios, including every integer quality from -20 to 120. The results are identical, except:

- a non-integer quality below 1 stops at 0 instead of going below it (0.5 became -0.5);
- an expired backstage pass whose quality is `NaN`, infinite or `undefined` gets 0 instead of `NaN`.

## Choices and the alternatives rejected

- **Plain functions and a typed map, not classes.** The rules have no state, so a function and a `ReadonlyMap` say the same as an interface with four classes, with less code. Classes would be the better choice if a rule needed its own state or dependencies.
- **A higher-order function, not a base class.** `dailyUpdater` receives the two quality changes of a category, so the shared steps live once without inheritance. The cost is that the rules are small anonymous objects instead of named classes; a template-method base class, as in the teacher's Java, would be equally valid.
- **`sulfurasUpdater` outside the day steps.** It changes nothing, so it returns its input instead of providing two empty rules.
- **A registry with a default.** An `if` chain on names would grow with every category. The map matches exact names; only the `Conjured` family is matched by prefix, and near-misses (`conjured Mana Cake`, `Mana Cake Conjured`) are tested to pin it.
- **`ItemState` apart from `Item`.** `Item` cannot be changed, so the rules compute on an immutable copy and one function writes it back. `readonly` alone only protects at compile time, hence the `Object.freeze`.
- **No rejection of a quality outside 0 to 50, or of a missing name.** The original code processes them, and a refactoring keeps behaviour, so they are recorded in tests instead of refused. The Java version rejects a missing name; this one keeps the original behaviour.

## The six principles

| Principle | Status | Evidence |
| --- | --- | --- |
| Nommer | acquis | Item names, bounds and thresholds are named constants; functions are named after the business step (`changeQualityForTheDay`, `changeQualityOncePastSellDate`). |
| Découper en fonctions | acquis | `GildedRose.updateQuality()` is a loop that delegates; each file does one thing. |
| Maîtriser les effets de bord | partiel | One function writes to an `Item` (`write`), and the whole inventory is checked before anything changes. The `Item` itself stays mutable because the kata forbids changing it. |
| Préférer l'immuable | partiel | `ItemState` is `readonly` and frozen at run time, the registry is a `ReadonlyMap`. Same limit as above for `Item`, and `items` stays a plain property because the kata forbids altering it. |
| Traiter les erreurs | acquis | A missing inventory or item throws a `TypeError` with an explicit message that a test checks. No behaviour is invented for odd qualities or names. |
| Éviter la duplication | acquis | The steps of a day exist once (`dailyUpdater`); normal and conjured items are one rule with a parameter. A new category touches two files: `updaters.ts` and the registry. |

## Tests

- `test/jest/gilded-rose.spec.ts`: the rules case by case, boundaries and odd inputs included.
- `test/jest/golden-master.spec.ts`: 3,690 combinations of name, sellIn and quality over 3 days, compared with files that are never regenerated from the current code. `golden-master.txt` was produced by the original kata code, `golden-master-conjured.txt` by the first Conjured implementation.
- `test/jest/item-state.spec.ts`: the state cannot be modified.
- `test/jest/approvals.spec.ts`: the snapshots that come with the kata.

## License

The original kata is published under the [MIT license](license.txt).
