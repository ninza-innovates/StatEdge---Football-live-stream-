/**
 * Which fixture a match-thread slug should open.
 * Sync copies a finished match into `fixtures_archive` and deletes the live
 * row once it is older than 24 hours. A lookup that only reads `fixtures`
 * then shows "Match not found", including from a saved favourite.
 * The same id can sit in both tables while that move is in progress. The live
 * row is the current copy, so it wins. Otherwise the newest kick-off wins,
 * so a later meeting is not hidden by an older archived one.
 */

export type MatchThreadFixture = {
  id: number;
  date: string;
};

function kickoffTime(value: string): number {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY;
}

export function pickMatchThreadFixture<L extends MatchThreadFixture, A extends MatchThreadFixture>(
  live: readonly L[],
  archived: readonly A[],
): L | A | null {
  const byId = new Map<number, L | A>();

  for (const row of archived) byId.set(row.id, row);
  for (const row of live) byId.set(row.id, row);

  const rows = [...byId.values()];
  if (rows.length === 0) return null;

  rows.sort((a, b) => {
    const byDate = kickoffTime(b.date) - kickoffTime(a.date);
    if (byDate !== 0) return byDate;
    return b.id - a.id;
  });

  return rows[0] ?? null;
}
