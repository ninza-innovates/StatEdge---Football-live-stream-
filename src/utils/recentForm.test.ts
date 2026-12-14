import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mergeFinishedFixtures } from "./recentForm.ts";

function fixture(
  id: number,
  date: string,
  status = "FT",
  goals: { home: number | null; away: number | null } | null = null,
) {
  return { id, date, status, home_team_id: 1, away_team_id: 2, goals };
}

describe("mergeFinishedFixtures", () => {
  it("returns nothing when both lists are empty", () => {
    assert.deepEqual(mergeFinishedFixtures([], []), []);
  });

  it("keeps archived results that have left the live table, newest first", () => {
    const live = [fixture(3, "2026-12-13T15:00:00.000Z", "FT")];
    const archived = [
      fixture(1, "2026-12-01T15:00:00.000Z", "AET"),
      fixture(2, "2026-12-08T12:00:00.000Z", "PEN"),
    ];

    assert.deepEqual(
      mergeFinishedFixtures(live, archived).map((row) => row.id),
      [3, 2, 1],
    );
  });

  it("prefers the live row when the same fixture is still in both tables", () => {
    const live = [fixture(5, "2026-12-13T15:00:00.000Z", "FT", { home: 2, away: 1 })];
    const archived = [fixture(5, "2026-12-13T15:00:00.000Z", "FT", { home: null, away: null })];

    const merged = mergeFinishedFixtures(live, archived);
    assert.equal(merged.length, 1);
    assert.deepEqual(merged[0]?.goals, { home: 2, away: 1 });
  });

  it("drops fixtures that are not a finished result", () => {
    const live = [
      fixture(1, "2026-12-14T15:00:00.000Z", "NS"),
      fixture(2, "2026-12-14T15:00:00.000Z", "1H"),
      fixture(3, "2026-12-14T15:00:00.000Z", "HT"),
    ];
    const archived = [fixture(4, "2026-12-10T15:00:00.000Z", "PST")];

    assert.deepEqual(mergeFinishedFixtures(live, archived), []);
  });

  it("breaks a kick-off tie by the higher fixture id", () => {
    const rows = mergeFinishedFixtures(
      [fixture(8, "2026-12-13T15:00:00.000Z"), fixture(9, "2026-12-13T15:00:00.000Z")],
      [],
    );
    assert.deepEqual(
      rows.map((row) => row.id),
      [9, 8],
    );
  });

  it("sorts an unreadable date after real kick-offs", () => {
    const rows = mergeFinishedFixtures(
      [fixture(1, "not-a-date"), fixture(2, "2026-12-01T15:00:00.000Z")],
      [],
    );
    assert.deepEqual(
      rows.map((row) => row.id),
      [2, 1],
    );
  });
});
