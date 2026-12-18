import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarResponse } from "../server/advent.mjs";

test("calendar protects surprises until midnight in Colombia, including year rollover", () => {
  for (const [id, before, after] of [
    ["2026-12-20", "2026-12-20T04:59:59Z", "2026-12-20T05:00:00Z"],
    ["2026-12-25", "2026-12-25T04:59:59Z", "2026-12-25T05:00:00Z"],
    ["2027-01-01", "2027-01-01T04:59:59Z", "2027-01-01T05:00:00Z"],
  ]) {
    const locked = calendarResponse(id, new Date(before));
    assert.equal(locked.status, 403);
    assert.equal(locked.body.title, undefined);
    assert.equal(calendarResponse(id, new Date(after)).status, 200);
    assert.equal(calendarResponse(id, new Date("2028-01-01T00:00:00Z")).status, 200);
  }
});
test("15 dates include two teasers and thirteen gifts without leaking content", () => {
  const { body } = calendarResponse(null, new Date("2026-12-19T17:00:00Z"));
  assert.equal(body.entries.length, 15);
  assert.equal(body.entries.filter((e) => e.kind === "gift").length, 13);
  assert.equal(body.entries.filter((e) => e.unlocked).length, 2);
  assert.ok(body.entries.every((e) => !e.title && !e.message));
  assert.equal(calendarResponse("2027-01-02").status, 404);
});
