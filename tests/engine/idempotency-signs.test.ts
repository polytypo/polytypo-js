import { describe, expect, it } from "vitest";
import { transform } from "../../src/index";
import { LOCALES } from "../../src/generated/locales";

/**
 * The signs tier of spec/rules/pipeline-idempotency.md 6. `symbols` removes a letter or a
 * hyphen that `ranges` and `dashes` have already judged; `+/-` counts as one symbol here.
 */
describe("signs tier idempotency sweep", () => {
  const ALPHABET = ["1", "x", "-", " ", "%", "a", "+/-"];
  const MAX_LENGTH = 7;

  function* strings(prefix = "", depth = 0): Generator<string> {
    yield prefix;
    if (depth === MAX_LENGTH) return;
    for (const symbol of ALPHABET) yield* strings(prefix + symbol, depth + 1);
  }

  for (const locale of Object.keys(LOCALES)) {
    it(`every string up to ${MAX_LENGTH} symbols is idempotent in ${locale}`, () => {
      const broken: string[] = [];
      for (const input of strings()) {
        const once = transform(input, { locale });
        // `transform` is pure, so an unchanged first pass is already a fixed point.
        if (once === input) continue;
        if (transform(once, { locale }) !== once) {
          broken.push(JSON.stringify(input));
          if (broken.length >= 10) break;
        }
      }
      expect(broken, `first non-idempotent signs-tier inputs in ${locale}`).toEqual([]);
    });
  }
});
