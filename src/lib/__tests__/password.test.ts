import { describe, expect, it } from "vitest";
import { generateQuickPassword } from "@/lib/password";

describe("generateQuickPassword", () => {
  it("generates a password of the default length (8)", () => {
    const pwd = generateQuickPassword();
    expect(pwd).toHaveLength(8);
  });

  it("generates a password of a custom length (16)", () => {
    const pwd = generateQuickPassword(16);
    expect(pwd).toHaveLength(16);
  });

  it("includes lowercase, uppercase, numbers, and symbols", () => {
    const pwd = generateQuickPassword(16);
    expect(pwd).toMatch(/[a-z]/);
    expect(pwd).toMatch(/[A-Z]/);
    expect(pwd).toMatch(/[0-9]/);
    expect(pwd).toMatch(/[!@#$%^&*()\-_=+[\]{}]/);
  });
});
