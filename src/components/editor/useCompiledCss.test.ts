import { act, renderHook } from "@testing-library/react";
import { useCompiledCss } from "./useCompiledCss";

const answer = (data: object, ok = true) =>
  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok,
    json: async () => data,
  });
const wait = () => act(() => jest.advanceTimersByTimeAsync(300));

beforeEach(() => {
  jest.useFakeTimers();
  global.fetch = jest.fn();
});
afterEach(() => jest.useRealTimers());

it("keeps the last CSS that worked, and asks once for the same SCSS", async () => {
  answer({ css: "good" });
  answer({ problem: "Line 1" });
  const { result, rerender } = renderHook(
    ({ source }) => useCompiledCss(source),
    { initialProps: { source: "top: 0" } },
  );
  await wait();
  expect(result.current).toEqual({ css: "good" });

  rerender({ source: "top: 0 {" });
  await wait();
  expect(result.current).toEqual({ css: "good", problem: "Line 1" });

  rerender({ source: "top: 0" });
  await wait();
  expect(result.current).toEqual({ css: "good" });
  expect(global.fetch).toHaveBeenCalledTimes(2);

  rerender({ source: " " });
  expect(result.current).toEqual({});
});

it("says when it can't check", async () => {
  answer({}, false);
  const { result } = renderHook(() => useCompiledCss("left: 0"));
  await wait();
  expect(result.current.problem).toMatch(/signed in/);
});
