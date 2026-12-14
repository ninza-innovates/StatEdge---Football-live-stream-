/**
 * Recent results on the league form tab.
 * Sync copies finished fixtures into `fixtures_archive` and deletes the live
 * row once they are older than 24 hours. A form list that only reads `fixtures`
 * therefore drops every result except yesterday's.
 */

export const FINISHED_FORM_STATUSES = ["FT", "AET", "PEN"] as const;

const FINISHED = new Set<string>(FINISHED_FORM_STATUSES);

export type DatedFixture = {
  id: number;
  date: string;
  status: string;
};

function kickoffTime(value: string): number {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY;
}

/**
 * Combine live and archived finished fixtures for one league.
 * A live row wins when the same id is present in both lists.
 * Newest kick-off first, so the form tab can keep each club's latest matches.
 */
export function mergeFinishedFixtures<T extends DatedFixture>(
  live: readonly T[],
  archived: readonly T[],
): T[] {
  const byId = new Map<number, T>();

  for (const row of archived) {
    if (FINISHED.has(row.status)) byId.set(row.id, row);
  }
  for (const row of live) {
    if (FINISHED.has(row.status)) byId.set(row.id, row);
  }

  return [...byId.values()].sort((a, b) => {
    const byDate = kickoffTime(b.date) - kickoffTime(a.date);
    if (byDate !== 0) return byDate;
    return b.id - a.id;
  });
}
