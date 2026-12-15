import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fixturesListState } from "./dashboardFixtures.ts";

describe("fixturesListState", () => {
  it("stays on loading and error before looking at the lists", () => {
    assert.equal(
      fixturesListState({
        loading: true,
        error: null,
        totalCount: 0,
        visibleCount: 0,
        favouritesOnly: false,
      }),
      "loading",
    );
    assert.equal(
      fixturesListState({
        loading: false,
        error: "Failed to load today’s fixtures",
        totalCount: 4,
        visibleCount: 4,
        favouritesOnly: false,
      }),
      "error",
    );
  });

  it("reports a day with no matches even when favourites is selected", () => {
    assert.equal(
      fixturesListState({
        loading: false,
        error: null,
        totalCount: 0,
        visibleCount: 0,
        favouritesOnly: false,
      }),
      "empty",
    );
    assert.equal(
      fixturesListState({
        loading: false,
        error: null,
        totalCount: 0,
        visibleCount: 0,
        favouritesOnly: true,
      }),
      "empty",
    );
  });

  it("reports an empty favourites filter separately from a blank day", () => {
    assert.equal(
      fixturesListState({
        loading: false,
        error: null,
        totalCount: 6,
        visibleCount: 0,
        favouritesOnly: true,
      }),
      "no-favourites",
    );
  });

  it("shows the list when at least one fixture remains", () => {
    assert.equal(
      fixturesListState({
        loading: false,
        error: null,
        totalCount: 6,
        visibleCount: 2,
        favouritesOnly: true,
      }),
      "ready",
    );
    assert.equal(
      fixturesListState({
        loading: false,
        error: null,
        totalCount: 6,
        visibleCount: 6,
        favouritesOnly: false,
      }),
      "ready",
    );
  });
});
