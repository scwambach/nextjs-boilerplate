import { startAutoplay } from "./logic";

describe("startAutoplay", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("waits, then moves on", () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    const onNext = jest.fn();
    startAutoplay(onNext, 1000);
    expect(onNext).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1000);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("can be cancelled", () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    const onNext = jest.fn();
    startAutoplay(onNext, 1000)?.();
    jest.advanceTimersByTime(2000);
    expect(onNext).not.toHaveBeenCalled();
  });

  it("does nothing with reduced motion", () => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: true });
    expect(startAutoplay(jest.fn(), 1000)).toBeUndefined();
  });
});
