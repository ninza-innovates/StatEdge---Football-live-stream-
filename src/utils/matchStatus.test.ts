import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  matchBadge,
  matchCountdownText,
  matchStatusLabel,
  shouldShowMatchCountdown,
} from "./matchStatus.ts";

const HOUR = 60 * 60 * 1000;
const MINUTE = 60 * 1000;

describe("matchBadge", () => {
  it("treats extra time, penalties, and awarded results as full time", () => {
    for (const status of ["FT", "AET", "PEN", "AWD", "WO"]) {
      assert.equal(matchBadge(status, -HOUR), "full-time");
      assert.equal(matchBadge(status, 2 * HOUR), "full-time");
    }
  });

  it("treats halftime, extra time, and a penalty shootout as live", () => {
    for (const status of ["LIVE", "1H", "HT", "2H", "ET", "BT", "P"]) {
      assert.equal(matchBadge(status, -30 * MINUTE), "live");
    }
  });

  it("keeps a not-started match starting soon inside 24 hours and upcoming after that", () => {
    assert.equal(matchBadge("NS", 2 * HOUR), "starting-soon");
    assert.equal(matchBadge("NS", 23 * HOUR), "starting-soon");
    assert.equal(matchBadge("NS", 24 * HOUR), "upcoming");
    assert.equal(matchBadge("NS", 3 * 24 * HOUR), "upcoming");
    assert.equal(matchBadge("TBD", -HOUR), "upcoming");
  });
});

describe("matchCountdownText", () => {
  it("names finished and in-play matches before counting the clock", () => {
    assert.equal(matchCountdownText("PEN", 2 * HOUR), "Match Finished");
    assert.equal(matchCountdownText("HT", -10 * MINUTE), "Match in Progress");
    assert.equal(matchCountdownText("NS", 0), "Match Started");
    assert.equal(matchCountdownText("NS", -MINUTE), "Match Started");
  });

  it("pluralises days, hours, and minutes, and does not show a zero-minute countdown", () => {
    assert.equal(matchCountdownText("NS", 24 * HOUR), "1 day until kick-off");
    assert.equal(matchCountdownText("NS", 48 * HOUR), "2 days until kick-off");
    assert.equal(matchCountdownText("NS", HOUR), "1 hour until kick-off");
    assert.equal(matchCountdownText("NS", 3 * HOUR), "3 hours until kick-off");
    assert.equal(matchCountdownText("NS", MINUTE), "1 minute until kick-off");
    assert.equal(matchCountdownText("NS", 5 * MINUTE), "5 minutes until kick-off");
    assert.equal(matchCountdownText("NS", 30 * 1000), "Less than a minute until kick-off");
  });
});

describe("shouldShowMatchCountdown", () => {
  it("shows the line only in the 72 hours before kick-off", () => {
    assert.equal(shouldShowMatchCountdown(71 * HOUR), true);
    assert.equal(shouldShowMatchCountdown(30 * 1000), true);
    assert.equal(shouldShowMatchCountdown(72 * HOUR), false);
    assert.equal(shouldShowMatchCountdown(0), false);
    assert.equal(shouldShowMatchCountdown(-HOUR), false);
  });
});

describe("matchStatusLabel", () => {
  it("names upcoming, in-play, finished, and stopped matches", () => {
    assert.equal(matchStatusLabel("NS"), "Upcoming");
    assert.equal(matchStatusLabel("HT"), "Half time");
    assert.equal(matchStatusLabel("1H"), "First half");
    assert.equal(matchStatusLabel("PEN"), "After penalties");
    assert.equal(matchStatusLabel("PST"), "Postponed");
    assert.equal(matchStatusLabel("WO"), "Walkover");
  });

  it("keeps an unknown code and treats a blank status as unknown", () => {
    assert.equal(matchStatusLabel("XYZ"), "XYZ");
    assert.equal(matchStatusLabel("  "), "Unknown");
    assert.equal(matchStatusLabel("ns"), "Upcoming");
  });
});
