import { describe, it, expect } from "vitest";
import { guessSurfaceType } from "../crawler.js";

describe("guessSurfaceType", () => {
  it("detects pricing URLs", () => {
    expect(guessSurfaceType("https://example.com/pricing")).toBe("pricing");
  });

  it("detects changelog URLs", () => {
    expect(guessSurfaceType("https://example.com/changelog")).toBe("changelog");
    expect(guessSurfaceType("https://example.com/whats-new")).toBe("changelog");
  });

  it("detects changelog via updates keyword", () => {
    expect(guessSurfaceType("https://example.com/updates")).toBe("changelog");
  });

  it("detects help center URLs", () => {
    expect(guessSurfaceType("https://help.example.com/article")).toBe(
      "helpcenter",
    );
    expect(guessSurfaceType("https://example.com/support/faq")).toBe(
      "helpcenter",
    );
  });

  it("detects help-center hyphenated URLs", () => {
    expect(guessSurfaceType("https://example.com/help-center/guide")).toBe(
      "helpcenter",
    );
  });

  it("detects docs URLs", () => {
    expect(guessSurfaceType("https://docs.example.com/api")).toBe("docs");
  });

  it("detects documentation URLs", () => {
    expect(guessSurfaceType("https://example.com/documentation/v2")).toBe(
      "docs",
    );
  });

  it("detects app URLs", () => {
    expect(guessSurfaceType("https://app.example.com/dashboard")).toBe("app");
  });

  it("detects dashboard URLs", () => {
    expect(guessSurfaceType("https://example.com/dashboard")).toBe("app");
  });

  it("detects marketing URLs via features", () => {
    expect(guessSurfaceType("https://example.com/features")).toBe("marketing");
  });

  it("detects marketing URLs via blog", () => {
    expect(guessSurfaceType("https://example.com/blog/post")).toBe("marketing");
  });

  it("detects marketing URLs via product", () => {
    expect(guessSurfaceType("https://example.com/product/overview")).toBe(
      "marketing",
    );
  });

  it("detects marketing URLs via landing", () => {
    expect(guessSurfaceType("https://example.com/landing/signup")).toBe(
      "marketing",
    );
  });

  it("returns other for unknown URLs", () => {
    expect(guessSurfaceType("https://example.com/about")).toBe("other");
  });

  it("returns other for bare domain", () => {
    expect(guessSurfaceType("https://example.com/")).toBe("other");
  });
});
