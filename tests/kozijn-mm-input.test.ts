import assert from "node:assert/strict";
import test from "node:test";

import { priceLayoutConfig } from "../src/lib/kozijnen/quote-price.ts";
import { getLayoutBySlug } from "../src/lib/kozijnen/layouts.ts";
import { commitMmInput, mmFieldText } from "../src/lib/kozijnen/mm-input.ts";
import { defaultConfig, sizeMessage } from "../src/lib/kozijnen/model.ts";

test("an empty millimetre draft is empty and a leading zero is not kept", () => {
  assert.deepEqual(commitMmInput(""), { text: "", value: null });
  assert.deepEqual(commitMmInput("0"), { text: "", value: null });
  assert.deepEqual(commitMmInput("000"), { text: "", value: null });
  assert.deepEqual(commitMmInput("0111"), { text: "111", value: 111 });
  assert.deepEqual(commitMmInput("111"), { text: "111", value: 111 });
  assert.equal(mmFieldText(0), "");
  assert.equal(mmFieldText(null), "");
  assert.equal(mmFieldText(111), "111");
});

test("an empty size stays invalid for the existing message and is not priced", () => {
  const layout = getLayoutBySlug("draairaam");
  assert.ok(layout);
  const config = defaultConfig(layout);
  assert.match(sizeMessage(layout, 0, config.height), /Vul een breedte en een hoogte in millimeters in/);
  assert.equal(priceLayoutConfig(layout, { ...config, width: 0 }, true).pricesActive, false);
  assert.equal(priceLayoutConfig(layout, { ...config, width: 111, height: 1200 }, true).pricesActive, true);
});
