/**
 * Match-thread status labels.
 * API-Football short codes include results beyond FT (AET, PEN) and in-play
 * states beyond 1H/2H/LIVE (HT, ET, BT, P). Those used to fall through to
 * "Upcoming" on the match thread.
 */

const FINISHED_STATUSES = new Set(["FT", "AET", "PEN", "AWD", "WO"]);
const IN_PLAY_STATUSES = new Set(["LIVE", "1H", "HT", "2H", "ET", "BT", "P"]);

export type MatchBadge = "full-time" | "live" | "starting-soon" | "upcoming";

const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export function isFinishedMatchStatus(status: string): boolean {
  return FINISHED_STATUSES.has(status);
}

export function isInPlayMatchStatus(status: string): boolean {
  return IN_PLAY_STATUSES.has(status);
}

/** Badge shown next to the league name on a match thread. */
export function matchBadge(status: string, timeUntilMs: number): MatchBadge {
  if (isFinishedMatchStatus(status)) return "full-time";
  if (isInPlayMatchStatus(status)) return "live";

  const hoursUntil = Math.floor(timeUntilMs / HOUR_MS);
  if (timeUntilMs > 0 && hoursUntil < 24) return "starting-soon";
  return "upcoming";
}

/** Countdown line. Shown only inside the 72-hour window before kick-off. */
export function matchCountdownText(status: string, timeUntilMs: number): string {
  if (isFinishedMatchStatus(status)) return "Match Finished";
  if (isInPlayMatchStatus(status)) return "Match in Progress";
  if (!(timeUntilMs > 0)) return "Match Started";

  const hoursUntil = Math.floor(timeUntilMs / HOUR_MS);
  const daysUntil = Math.floor(hoursUntil / 24);
  if (daysUntil > 0) {
    return `${daysUntil} day${daysUntil === 1 ? "" : "s"} until kick-off`;
  }
  if (hoursUntil > 0) {
    return `${hoursUntil} hour${hoursUntil === 1 ? "" : "s"} until kick-off`;
  }

  const minutesUntil = Math.floor(timeUntilMs / MINUTE_MS);
  if (minutesUntil < 1) return "Less than a minute until kick-off";
  return `${minutesUntil} minute${minutesUntil === 1 ? "" : "s"} until kick-off`;
}

export function shouldShowMatchCountdown(timeUntilMs: number): boolean {
  const hoursUntil = Math.floor(timeUntilMs / HOUR_MS);
  return timeUntilMs > 0 && hoursUntil < 72;
}
