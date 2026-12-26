import assert from "node:assert/strict";
import { test } from "node:test";
import { renderRadar } from "./radar.mjs";

const day = (date, contributionLevel = "NONE") => ({
  date,
  weekday: new Date(`${date}T00:00:00Z`).getUTCDay(),
  contributionLevel,
});

const weeks = [
  { contributionDays: [day("2026-01-25"), day("2026-01-26", "FIRST_QUARTILE")] },
  { contributionDays: [day("2026-02-01", "FOURTH_QUARTILE"), day("2026-02-02")] },
];

const blips = (svg) => svg.match(/<path class="l\d"/g) ?? [];

test("draws a blip only for days with contributions", () => {
  assert.equal(blips(renderRadar(weeks, "light")).length, 2);
});

test("marks how busy a day was", () => {
  assert.deepEqual(blips(renderRadar(weeks, "light")), ['<path class="l1"', '<path class="l4"']);
});

test("names a month at the week in which it starts", () => {
  const svg = renderRadar(weeks, "light");
  assert.match(svg, />Feb</);
  assert.doesNotMatch(svg, />Mar</);
});

test("lights a week up when the beam reaches it", () => {
  const delays = [...renderRadar(weeks, "light").matchAll(/animation-delay:(-[\d.]+)s/g)].map((m) => Number(m[1]));
  assert.equal(delays.length, 2);
  assert.ok(delays[0] < delays[1]);
});

test("stands still for people who prefer less motion", () => {
  assert.match(renderRadar(weeks, "dark"), /prefers-reduced-motion:reduce/);
});

test("uses different colours in both themes", () => {
  assert.notEqual(renderRadar(weeks, "light"), renderRadar(weeks, "dark"));
});

test("copes with a year without contributions", () => {
  const svg = renderRadar([{ contributionDays: [day("2026-01-25")] }], "light");
  assert.equal(blips(svg).length, 0);
  assert.doesNotMatch(svg, /NaN|undefined/);
});
