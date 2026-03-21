import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../llm.js", () => ({
  llm: vi.fn(),
  llmVision: vi.fn(),
}));

describe("compareVisual", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("compares two buffers and returns staleness assessment", async () => {
    const { llmVision } = await import("../llm.js");
    const mockVision = vi.mocked(llmVision);
    mockVision.mockResolvedValueOnce(
      JSON.stringify({
        staleness: "likely-stale",
        confidence: 0.85,
        explanation: "Navigation changed from horizontal to vertical",
      }),
    );

    const { compareVisual } = await import("../visual-comparator.js");

    // Create minimal PNG-like buffers (just need the magic bytes)
    const pngHeader = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    const marketing = Buffer.concat([pngHeader, Buffer.alloc(100)]);
    const current = Buffer.concat([pngHeader, Buffer.alloc(100)]);

    const result = await compareVisual(marketing, current);
    expect(result.staleness).toBe("likely-stale");
    expect(result.confidence).toBe(0.85);
    expect(result.explanation).toContain("Navigation");
    expect(mockVision).toHaveBeenCalledOnce();
  });

  it("rejects private IP URLs", async () => {
    const { compareVisual } = await import("../visual-comparator.js");
    const current = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);

    await expect(
      compareVisual("http://169.254.169.254/image.png", current),
    ).rejects.toThrow("Blocked");
  });

  it("includes productArea hint in the vision prompt", async () => {
    const { llmVision } = await import("../llm.js");
    const mockVision = vi.mocked(llmVision);
    mockVision.mockResolvedValueOnce(
      JSON.stringify({
        staleness: "current",
        confidence: 0.95,
        explanation: "Dashboard looks the same",
      }),
    );

    const { compareVisual } = await import("../visual-comparator.js");

    const pngHeader = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    const img = Buffer.concat([pngHeader, Buffer.alloc(100)]);

    await compareVisual(img, img, { productArea: "dashboard" });

    const prompt = mockVision.mock.calls[0]![0];
    expect(prompt).toContain("dashboard");
  });
});
