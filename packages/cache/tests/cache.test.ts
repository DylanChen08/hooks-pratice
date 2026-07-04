import { describe, expect, it, vi } from "vitest";
import { createMemoryCache, useRequestCache } from "../src";

describe("cache hooks", () => {
  it("expires memory cache entries by ttl", () => {
    vi.useFakeTimers();
    const cache = createMemoryCache("unit");
    cache.set("token", "abc", 100);
    expect(cache.get("token")).toBe("abc");
    vi.advanceTimersByTime(101);
    expect(cache.get("token")).toBeUndefined();
    vi.useRealTimers();
  });

  it("dedupes request cache inflight loaders", async () => {
    const loader = vi.fn(async () => "payload");
    const { remember } = useRequestCache();
    const [a, b] = await Promise.all([
      remember("dedupe-key", loader),
      remember("dedupe-key", loader)
    ]);
    expect(a).toBe("payload");
    expect(b).toBe("payload");
    expect(loader).toHaveBeenCalledTimes(1);
  });
});
