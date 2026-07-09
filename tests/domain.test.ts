import { describe, expect, it } from "vitest";
import { dedupeRows, normalizeDomain, parsePrice } from "@/lib/domain";

describe("normalizeDomain", () => {
  it("normalizes full URLs to root hostnames", () => {
    expect(normalizeDomain("https://www.Example.com/path?x=1")).toEqual({
      input: "https://www.Example.com/path?x=1",
      domain: "example.com",
    });
  });

  it("accepts bare domains", () => {
    expect(normalizeDomain("ahrefs.com").domain).toBe("ahrefs.com");
  });

  it("rejects invalid domains", () => {
    expect(normalizeDomain("not a domain").domain).toBeNull();
  });
});

describe("parsePrice", () => {
  it("parses currency strings", () => {
    expect(parsePrice("$1,250")).toBe(1250);
  });

  it("returns null for blank prices", () => {
    expect(parsePrice(" ")).toBeNull();
  });
});

describe("dedupeRows", () => {
  it("deduplicates normalized domains", () => {
    const rows = dedupeRows([
      { domain: "https://www.example.com/a" },
      { domain: "example.com" },
      { domain: "openai.com" },
    ]);

    expect(rows).toHaveLength(2);
  });
});
