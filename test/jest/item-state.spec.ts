import { ItemState } from '@/item-state';

describe('item state', () => {
  it('cannot be modified at run time, not only by the compiler', () => {
    const state = new ItemState(10, 20);

    expect(() => {
      (state as { quality: number }).quality = 0;
    }).toThrow(TypeError);
    expect(state.quality).toBe(20);
  });

  it('returns a new state for every change and leaves the previous one as it was', () => {
    const today = new ItemState(10, 20);

    const tomorrow = today.increaseQuality().passOneDay();

    expect(tomorrow).toEqual(new ItemState(9, 21));
    expect(today).toEqual(new ItemState(10, 20));
  });
});
