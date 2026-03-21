import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("logger", () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let stderrSpy: any;
  const originalEnv = process.env.TRUTH_LOG_LEVEL;

  beforeEach(() => {
    stderrSpy = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    // Clear module cache so getCurrentLevel() re-reads env each time
    vi.resetModules();
  });

  afterEach(() => {
    stderrSpy.mockRestore();
    if (originalEnv === undefined) {
      delete process.env.TRUTH_LOG_LEVEL;
    } else {
      process.env.TRUTH_LOG_LEVEL = originalEnv;
    }
  });

  it("logger.warn writes JSON to stderr", async () => {
    delete process.env.TRUTH_LOG_LEVEL; // default level is "warn"
    const { logger } = await import("../logger.js");

    logger.warn("something went wrong", { detail: "test" });

    expect(stderrSpy).toHaveBeenCalledOnce();
    const output = stderrSpy.mock.calls[0]![0] as string;
    const parsed = JSON.parse(output.trim());
    expect(parsed.level).toBe("warn");
    expect(parsed.msg).toBe("something went wrong");
    expect(parsed.data.detail).toBe("test");
    expect(parsed.ts).toBeDefined();
  });

  it("respects TRUTH_LOG_LEVEL env var", async () => {
    process.env.TRUTH_LOG_LEVEL = "debug";
    const { logger } = await import("../logger.js");

    logger.debug("debug message");

    expect(stderrSpy).toHaveBeenCalledOnce();
    const output = stderrSpy.mock.calls[0]![0] as string;
    const parsed = JSON.parse(output.trim());
    expect(parsed.level).toBe("debug");
    expect(parsed.msg).toBe("debug message");
  });

  it("logger.debug does not write when level is 'warn'", async () => {
    process.env.TRUTH_LOG_LEVEL = "warn";
    const { logger } = await import("../logger.js");

    logger.debug("should be suppressed");

    expect(stderrSpy).not.toHaveBeenCalled();
  });
});
