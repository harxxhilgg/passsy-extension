const LOWER = "abcdefghijklmnopqrstuvwxyz";
const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}";

function randomInt(max: number): number {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return (arr[0] ?? 0) % max;
}

/**
 * Generates an 8-character password with lowercase, uppercase, numbers, and symbols.
 */
export function generateQuickPassword(length = 8): string {
  const sets = [LOWER, UPPER, NUMBERS, SYMBOLS];
  const all = sets.join("");

  // Guarantee at least one character from each recommended set
  const chars = sets.map((set) => set[randomInt(set.length)]);

  while (chars.length < length) {
    chars.push(all[randomInt(all.length)]);
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}
