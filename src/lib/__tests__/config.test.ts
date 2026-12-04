import { describe, expect, it } from "vitest";
import { PASSSY_URL } from "@/lib/config";

describe("PASSSY_URL", () => {
  it("is a valid http(s) URL string", () => {
    expect(PASSSY_URL).toMatch(/^https?:\/\//);
  });
});
