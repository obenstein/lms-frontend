import { test } from "node:test";
import assert from "node:assert/strict";
import { generateStudentPassword } from "./password.ts";

test("format is three groups of four", () => {
  for (let i = 0; i < 200; i++) {
    assert.match(generateStudentPassword(), /^[a-z2-9]{4}-[a-z2-9]{4}-[a-z2-9]{4}$/);
  }
});

test("no look-alike characters, always a letter and a digit", () => {
  for (let i = 0; i < 500; i++) {
    const p = generateStudentPassword();
    assert.doesNotMatch(p, /[01oli]/);
    assert.match(p, /[0-9]/);
    assert.match(p, /[a-z]/);
  }
});

test("passwords differ", () => {
  const seen = new Set(Array.from({ length: 1000 }, generateStudentPassword));
  assert.equal(seen.size, 1000);
});
