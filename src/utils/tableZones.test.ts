import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { standingZone, standingZoneLegend, standingZoneTone } from "./tableZones.ts";

describe("standingZone", () => {
  it("keeps the Premier League bands: top four, next two, bottom three", () => {
    assert.equal(standingZone(39, 1, 20), "champions-league");
    assert.equal(standingZone(39, 4, 20), "champions-league");
    assert.equal(standingZone(39, 5, 20), "europa-league");
    assert.equal(standingZone(39, 6, 20), "europa-league");
    assert.equal(standingZone(39, 7, 20), null);
    assert.equal(standingZone(39, 17, 20), null);
    assert.equal(standingZone(39, 18, 20), "relegation");
    assert.equal(standingZone(39, 20, 20), "relegation");
  });

  it("uses the same European bands for Serie A and La Liga", () => {
    assert.equal(standingZone(135, 4, 20), "champions-league");
    assert.equal(standingZone(140, 6, 20), "europa-league");
    assert.equal(standingZone(140, 18, 20), "relegation");
  });

  it("marks Championship places as promotion, play-offs, and relegation", () => {
    assert.equal(standingZone(40, 1, 24), "promotion");
    assert.equal(standingZone(40, 2, 24), "promotion");
    assert.equal(standingZone(40, 3, 24), "playoff");
    assert.equal(standingZone(40, 6, 24), "playoff");
    assert.equal(standingZone(40, 7, 24), null);
    assert.equal(standingZone(40, 21, 24), null);
    assert.equal(standingZone(40, 22, 24), "relegation");
    assert.equal(standingZone(40, 24, 24), "relegation");
  });

  it("relegates four League One clubs and does not call the top a European place", () => {
    assert.equal(standingZone(41, 2, 24), "promotion");
    assert.equal(standingZone(41, 6, 24), "playoff");
    assert.equal(standingZone(41, 20, 24), null);
    assert.equal(standingZone(41, 21, 24), "relegation");
    assert.equal(standingZone(41, 24, 24), "relegation");
  });

  it("keeps the Bundesliga relegation play-off out of the automatic drop zone", () => {
    assert.equal(standingZone(78, 4, 18), "champions-league");
    assert.equal(standingZone(78, 5, 18), "europa-league");
    assert.equal(standingZone(78, 6, 18), null);
    assert.equal(standingZone(78, 15, 18), null);
    assert.equal(standingZone(78, 16, 18), "relegation-playoff");
    assert.equal(standingZone(78, 17, 18), "relegation");
    assert.equal(standingZone(78, 18, 18), "relegation");
  });

  it("does not invent Champions League or relegation bands for other competitions", () => {
    for (const leagueId of [2, 3, 61, 88, 94, 253]) {
      assert.equal(standingZone(leagueId, 1, 20), null);
      assert.equal(standingZone(leagueId, 18, 20), null);
      assert.equal(standingZone(leagueId, 20, 20), null);
    }
  });

  it("ignores a rank outside the loaded table", () => {
    assert.equal(standingZone(39, 0, 20), null);
    assert.equal(standingZone(39, 21, 20), null);
    assert.equal(standingZone(39, 1.5, 20), null);
    assert.equal(standingZone(40, 22, 0), null);
  });
});

describe("standingZoneLegend", () => {
  it("labels a Premier League table with the three European bands", () => {
    assert.deepEqual(
      standingZoneLegend(39, 20).map((item) => item.label),
      ["Champions League", "Europa League", "Relegation"],
    );
  });

  it("labels the Championship with promotion, play-offs, and relegation", () => {
    const legend = standingZoneLegend(40, 24);
    assert.deepEqual(
      legend.map((item) => item.label),
      ["Promotion", "Play-offs", "Relegation"],
    );
    assert.deepEqual(
      legend.map((item) => item.tone),
      ["green", "blue", "red"],
    );
  });

  it("includes the Bundesliga relegation play-off and omits a false sixth-place Europa band", () => {
    assert.deepEqual(
      standingZoneLegend(78, 18).map((item) => item.label),
      ["Champions League", "Europa League", "Relegation play-off", "Relegation"],
    );
  });

  it("shows no legend for MLS", () => {
    assert.deepEqual(standingZoneLegend(253, 15), []);
  });
});

describe("standingZoneTone", () => {
  it("shares a colour for places that mean the same thing", () => {
    assert.equal(standingZoneTone("champions-league"), standingZoneTone("promotion"));
    assert.equal(standingZoneTone("europa-league"), standingZoneTone("playoff"));
    assert.equal(standingZoneTone("relegation"), "red");
    assert.equal(standingZoneTone("relegation-playoff"), "amber");
  });
});
