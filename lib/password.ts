import { randomInt } from "node:crypto";

// Lowercase letters and digits without look-alikes (0/o, 1/l/i), so a
// grade 6 student can copy it from a note without mistakes.
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const GROUPS = 3;
const GROUP_SIZE = 4;

/**
 * A random password like "k7tm-qa4x-9rhe": 12 characters from a 31-symbol
 * alphabet (about 59 bits), from Node's cryptographic RNG. Always contains at
 * least one digit and one letter. Shown once to the teacher, never stored by
 * the LMS (Clerk keeps only a hash).
 */
export function generateStudentPassword(): string {
  for (;;) {
    const chars = Array.from({ length: GROUPS * GROUP_SIZE }, () => ALPHABET[randomInt(ALPHABET.length)]);
    const plain = chars.join("");
    if (/[0-9]/.test(plain) && /[a-z]/.test(plain)) {
      const groups: string[] = [];
      for (let i = 0; i < chars.length; i += GROUP_SIZE) groups.push(chars.slice(i, i + GROUP_SIZE).join(""));
      return groups.join("-");
    }
  }
}
