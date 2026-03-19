import { describe, it, expect } from "vitest";
import { cleanJsonResponse, validateUrlForFetch } from "../utils.js";

describe("cleanJsonResponse", () => {
  it("returns raw JSON object as-is", () => {
    const input = '{"key": "value"}';
    expect(cleanJsonResponse(input)).toBe('{"key": "value"}');
  });

  it("extracts JSON from markdown code fence", () => {
    const input = '```json\n{"key": "value"}\n```';
    expect(cleanJsonResponse(input)).toBe('{"key": "value"}');
  });

  it("extracts JSON from code fence without json label", () => {
    const input = '```\n{"key": "value"}\n```';
    expect(cleanJsonResponse(input)).toBe('{"key": "value"}');
  });

  it("extracts JSON when there is preamble text before a fence", () => {
    const input = 'Here is the result:\n```json\n{"key": "value"}\n```';
    expect(cleanJsonResponse(input)).toBe('{"key": "value"}');
  });

  it("extracts JSON when there is preamble text before raw JSON", () => {
    const input = 'Here is the result:\n{"key": "value"}';
    const result = cleanJsonResponse(input);
    expect(JSON.parse(result)).toEqual({ key: "value" });
  });

  it("handles JSON arrays", () => {
    const input = '[1, 2, 3]';
    expect(cleanJsonResponse(input)).toBe('[1, 2, 3]');
  });

  it("handles JSON arrays with preamble", () => {
    const input = 'The data:\n[{"a": 1}, {"b": 2}]';
    const result = cleanJsonResponse(input);
    expect(JSON.parse(result)).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it("handles nested objects", () => {
    const input = '{"outer": {"inner": {"deep": true}}}';
    const result = cleanJsonResponse(input);
    expect(JSON.parse(result)).toEqual({
      outer: { inner: { deep: true } },
    });
  });

  it("handles JSON with escaped quotes in strings", () => {
    const input = '{"text": "he said \\"hello\\""}';
    const result = cleanJsonResponse(input);
    expect(JSON.parse(result)).toEqual({ text: 'he said "hello"' });
  });

  it("handles trailing text after JSON", () => {
    const input = '{"key": "value"}\n\nSome trailing text';
    const result = cleanJsonResponse(input);
    expect(JSON.parse(result)).toEqual({ key: "value" });
  });

  it("returns original text when no JSON found", () => {
    const input = "no json here";
    expect(cleanJsonResponse(input)).toBe("no json here");
  });
});

describe("validateUrlForFetch", () => {
  describe("allowed URLs", () => {
    it("allows https URLs", () => {
      expect(() =>
        validateUrlForFetch("https://example.com"),
      ).not.toThrow();
    });

    it("allows http URLs", () => {
      expect(() =>
        validateUrlForFetch("http://example.com"),
      ).not.toThrow();
    });

    it("allows URLs with paths", () => {
      expect(() =>
        validateUrlForFetch("https://example.com/pricing"),
      ).not.toThrow();
    });
  });

  describe("blocked protocols", () => {
    it("blocks file:// protocol", () => {
      expect(() => validateUrlForFetch("file:///etc/passwd")).toThrow(
        /Unsupported protocol/,
      );
    });

    it("blocks ftp:// protocol", () => {
      expect(() => validateUrlForFetch("ftp://example.com")).toThrow(
        /Unsupported protocol/,
      );
    });
  });

  describe("blocked hosts", () => {
    it("blocks localhost", () => {
      expect(() =>
        validateUrlForFetch("http://localhost:3000"),
      ).toThrow(/localhost/);
    });

    it("blocks 127.0.0.1", () => {
      expect(() =>
        validateUrlForFetch("http://127.0.0.1:8080"),
      ).toThrow(/localhost/);
    });

    it("blocks 0.0.0.0", () => {
      expect(() => validateUrlForFetch("http://0.0.0.0")).toThrow(
        /localhost/,
      );
    });
  });

  describe("blocked private IPs", () => {
    it("blocks 10.x.x.x range", () => {
      expect(() =>
        validateUrlForFetch("http://10.0.0.1"),
      ).toThrow(/private IP/);
    });

    it("blocks 172.16.x.x range", () => {
      expect(() =>
        validateUrlForFetch("http://172.16.0.1"),
      ).toThrow(/private IP/);
    });

    it("blocks 172.31.x.x range", () => {
      expect(() =>
        validateUrlForFetch("http://172.31.255.255"),
      ).toThrow(/private IP/);
    });

    it("blocks 192.168.x.x range", () => {
      expect(() =>
        validateUrlForFetch("http://192.168.1.1"),
      ).toThrow(/private IP/);
    });

    it("blocks 169.254.x.x (link-local / cloud metadata)", () => {
      expect(() =>
        validateUrlForFetch("http://169.254.169.254"),
      ).toThrow(/private IP/);
    });
  });

  describe("invalid URLs", () => {
    it("throws on completely invalid URL", () => {
      expect(() => validateUrlForFetch("not-a-url")).toThrow(/Invalid URL/);
    });
  });
});
