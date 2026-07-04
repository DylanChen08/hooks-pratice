import { describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import { useRequest } from "../src";

describe("useRequest", () => {
  it("tracks loading, data and success status", async () => {
    const request = useRequest(async () => "ok");
    const promise = request.run();
    expect(request.loading.value).toBe(true);
    await promise;
    expect(request.data.value).toBe("ok");
    expect(request.status.value).toBe("success");
    expect(request.loading.value).toBe(false);
  });

  it("retries failed requests", async () => {
    const service = vi
      .fn()
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce("recovered");
    const request = useRequest(service, { retry: 1, retryDelay: 1 });
    await expect(request.run()).resolves.toBe("recovered");
    expect(service).toHaveBeenCalledTimes(2);
  });

  it("drops concurrent calls when configured", async () => {
    let resolve!: (value: string) => void;
    const service = vi.fn(
      () =>
        new Promise<string>((next) => {
          resolve = next;
        })
    );
    const request = useRequest(service, { concurrency: "drop" });
    const first = request.run();
    const second = request.run();
    resolve("first");
    await first;
    await nextTick();
    expect(await second).toBeUndefined();
    expect(service).toHaveBeenCalledTimes(1);
  });
});
