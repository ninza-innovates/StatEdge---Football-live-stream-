/**
 * What the dashboard should show under "Today's Fixtures".
 * The favourites toggle filters the list in the browser. An empty filtered
 * list is not the same as a day with no matches: the page used to check only
 * the unfiltered count and then render a blank section.
 */

export type FixturesListState = "loading" | "error" | "empty" | "no-favourites" | "ready";

export function fixturesListState(input: {
  loading: boolean;
  error: string | null;
  totalCount: number;
  visibleCount: number;
  favouritesOnly: boolean;
}): FixturesListState {
  if (input.loading) return "loading";
  if (input.error) return "error";
  if (input.totalCount === 0) return "empty";
  if (input.visibleCount === 0 && input.favouritesOnly) return "no-favourites";
  if (input.visibleCount === 0) return "empty";
  return "ready";
}
