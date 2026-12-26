const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const TW = require("../logic.js");

const data = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data.json"), "utf8"));
const bySlug = Object.fromEntries(data.destinations.map((d) => [d.slug, d]));

test("bundled data: 158 destinations x 12 months, real values", () => {
  assert.equal(data.destinations.length, 158);
  for (const d of data.destinations) assert.equal(d.months.length, 12, d.slug);
  const baliJan = bySlug["bali"].months[0];
  assert.equal(baliJan.month, "January");
  assert.equal(baliJan.rainMm, 316.4); // wet-season Bali, from the source CSV
  assert.ok(data.attribution.includes("NASA POWER"));
});

test("verdict bands follow the comfort score", () => {
  const base = { highC: 24, lowC: 16, rainMm: 20, rainDays: 3, humidity: 60, sunHours: 8 };
  assert.equal(TW.comfortVerdict({ ...base, comfort: 9 }).label, "Excellent");
  assert.equal(TW.comfortVerdict({ ...base, comfort: 6 }).label, "Good");
  assert.equal(TW.comfortVerdict({ ...base, comfort: 4 }).label, "Mixed");
  assert.equal(TW.comfortVerdict({ ...base, comfort: 2 }).label, "Challenging");
  assert.equal(TW.comfortVerdict({ ...base, comfort: 1 }).label, "Harsh");
});

test("packing reacts to rain, cold and heat", () => {
  const wet = TW.packingList(bySlug["bali"].months[0], "honeymoon").map((p) => p.item).join(" | ");
  assert.match(wet, /waterproof jacket/i);
  assert.match(wet, /dressier outfit/i); // honeymoon extra
  const coldRow = { highC: -2, lowC: -9, rainMm: 30, rainDays: 6, humidity: 70, sunHours: 3, comfort: 1 };
  const cold = TW.packingList(coldRow, "city-break").map((p) => p.item).join(" | ");
  assert.match(cold, /winter coat/i);
  assert.match(cold, /gloves/i);
  const hotRow = { highC: 38, lowC: 26, rainMm: 0, rainDays: 0, humidity: 30, sunHours: 11, comfort: 3 };
  assert.match(TW.packingList(hotRow, "beach").map((p) => p.item).join(" | "), /swimwear/i);
});

test("planTrip returns verdict, packing, best months and guide link", () => {
  const plan = TW.planTrip(bySlug["paris"], 9, "honeymoon");
  assert.equal(plan.month, "September");
  assert.equal(plan.bestMonths.length, 3);
  assert.ok(plan.packing.length >= 4);
  assert.equal(plan.guideUrl, "https://worldweatherweb.com/weather/paris/september/");
  const scores = plan.bestMonths.map((m) => m.comfort);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));
  assert.throws(() => TW.planTrip(bySlug["paris"], 13), /month must be 1-12/);
});

test("best month beats worst month for every destination", () => {
  for (const d of data.destinations) {
    const best = TW.bestMonths(d, 1)[0];
    const worst = Math.min(...d.months.map((m) => m.comfort));
    assert.ok(best.comfort >= worst, d.slug);
  }
});
