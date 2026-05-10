import assert from "node:assert/strict";
import test from "node:test";

import {
  calculateDimensionalWeight,
  cartonFitsItem,
  rankCartonsByFit
} from "../src/index.js";

test("calculates rounded dimensional weight", () => {
  assert.equal(
    calculateDimensionalWeight({ length: 16, width: 12, height: 8, divisor: 139 }),
    12
  );
});

test("checks carton fit with rotation and padding", () => {
  assert.equal(
    cartonFitsItem(
      { length: 10, width: 6, height: 4 },
      { length: 12, width: 8, height: 6 },
      { padding: 1 }
    ),
    true
  );

  assert.equal(
    cartonFitsItem(
      { length: 10, width: 6, height: 4 },
      { length: 11, width: 7, height: 5 },
      { padding: 1 }
    ),
    false
  );
});

test("ranks fitting cartons by unused volume", () => {
  const ranked = rankCartonsByFit(
    { length: 10, width: 6, height: 4 },
    [
      { id: "14x10x8", length: 14, width: 10, height: 8 },
      { id: "12x8x6", length: 12, width: 8, height: 6 }
    ],
    { padding: 1 }
  );

  assert.deepEqual(
    ranked.map((carton) => carton.id),
    ["12x8x6", "14x10x8"]
  );
});
