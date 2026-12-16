import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pickMatchThreadFixture } from "./matchThread.ts";

function fixture(id: number, date: string, source: "live" | "archive") {
  return { id, date, source };
}

describe("pickMatchThreadFixture", () => {
  it("returns null when neither table has this match", () => {
    assert.equal(pickMatchThreadFixture([], []), null);
  });

  it("opens an archived match after the live row has been deleted", () => {
    const picked = pickMatchThreadFixture(
      [],
      [fixture(1378999, "2025-09-13T11:30:00.000Z", "archive")],
    );
    assert.equal(picked?.id, 1378999);
    assert.equal(picked?.source, "archive");
  });

  it("keeps a later live meeting ahead of an older archived one", () => {
    const picked = pickMatchThreadFixture(
      [fixture(20, "2026-12-20T15:00:00.000Z", "live")],
      [fixture(10, "2026-09-13T14:00:00.000Z", "archive")],
    );
    assert.equal(picked?.id, 20);
    assert.equal(picked?.source, "live");
  });

  it("uses a newer archived meeting when the live table only has an older one", () => {
    const picked = pickMatchThreadFixture(
      [fixture(10, "2026-01-01T15:00:00.000Z", "live")],
      [fixture(30, "2026-12-01T15:00:00.000Z", "archive")],
    );
    assert.equal(picked?.id, 30);
  });

  it("prefers the live row when the same fixture is still in both tables", () => {
    const picked = pickMatchThreadFixture(
      [fixture(1388454, "2026-01-14T19:30:00.000Z", "live")],
      [fixture(1388454, "2026-01-14T19:30:00.000Z", "archive")],
    );
    assert.equal(picked?.source, "live");
  });

  it("breaks a kick-off tie by the higher fixture id", () => {
    const picked = pickMatchThreadFixture(
      [
        fixture(8, "2026-12-13T15:00:00.000Z", "live"),
        fixture(9, "2026-12-13T15:00:00.000Z", "live"),
      ],
      [],
    );
    assert.equal(picked?.id, 9);
  });

  it("sorts an unreadable date after real kick-offs", () => {
    const picked = pickMatchThreadFixture(
      [fixture(1, "not-a-date", "live"), fixture(2, "2026-12-01T15:00:00.000Z", "live")],
      [],
    );
    assert.equal(picked?.id, 2);
  });
});
