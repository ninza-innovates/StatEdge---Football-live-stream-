/**
 * Colour bands on a league table.
 * Every competition used the Premier League pattern: top four Champions
 * League, the next two Europa League, bottom three relegated. That painted
 * a Championship promotion place as Champions League, and it showed
 * relegation on MLS and the European cups, which do not relegate.
 * Rank is 1-based. A missing row does not move a club into another band.
 */

export type StandingZone =
  | "champions-league"
  | "europa-league"
  | "promotion"
  | "playoff"
  | "relegation-playoff"
  | "relegation";

export type StandingTone = "green" | "blue" | "amber" | "red";

export type StandingZoneLegendItem = {
  zone: StandingZone;
  label: string;
  tone: StandingTone;
};

const ZONE_LABEL: Record<StandingZone, string> = {
  "champions-league": "Champions League",
  "europa-league": "Europa League",
  promotion: "Promotion",
  playoff: "Play-offs",
  "relegation-playoff": "Relegation play-off",
  relegation: "Relegation",
};

const LEGEND_ORDER: readonly StandingZone[] = [
  "champions-league",
  "europa-league",
  "promotion",
  "playoff",
  "relegation-playoff",
  "relegation",
];

function validRank(rank: number, tableSize: number): boolean {
  return Number.isInteger(rank) && Number.isInteger(tableSize) && rank >= 1 && tableSize >= 1 && rank <= tableSize;
}

/**
 * 20-team leagues that already used this table's European bands.
 * Fifth and sixth keep the existing Europa League label.
 */
function standardEuropeanZone(rank: number, tableSize: number): StandingZone | null {
  if (rank <= 4) return "champions-league";
  if (rank <= 6) return "europa-league";
  if (rank > tableSize - 3) return "relegation";
  return null;
}

/** Championship and League One: two automatic places, then four play-off places. */
function englishSecondTierZone(rank: number, tableSize: number, relegationPlaces: number): StandingZone | null {
  if (rank <= 2) return "promotion";
  if (rank <= 6) return "playoff";
  if (rank > tableSize - relegationPlaces) return "relegation";
  return null;
}

/**
 * Bundesliga has 18 clubs. Sixteenth is a play-off, and only the last two
 * go down. Sixth is a Conference League place, so it is left uncoloured
 * rather than labelled Europa League.
 */
function bundesligaZone(rank: number, tableSize: number): StandingZone | null {
  if (rank <= 4) return "champions-league";
  if (rank === 5) return "europa-league";
  if (rank === tableSize - 2) return "relegation-playoff";
  if (rank > tableSize - 2) return "relegation";
  return null;
}

export function standingZone(leagueId: number, rank: number, tableSize: number): StandingZone | null {
  if (!validRank(rank, tableSize)) return null;

  // Premier League, Serie A, La Liga.
  if (leagueId === 39 || leagueId === 135 || leagueId === 140) {
    return standardEuropeanZone(rank, tableSize);
  }
  // Championship: bottom three relegated.
  if (leagueId === 40) return englishSecondTierZone(rank, tableSize, 3);
  // League One: bottom four relegated.
  if (leagueId === 41) return englishSecondTierZone(rank, tableSize, 4);
  if (leagueId === 78) return bundesligaZone(rank, tableSize);

  // Ligue 1, Eredivisie, Primeira Liga, MLS, and the European cups do not
  // share these bands. Leave them plain instead of copying the Premier League.
  return null;
}

export function standingZoneTone(zone: StandingZone): StandingTone {
  switch (zone) {
    case "champions-league":
    case "promotion":
      return "green";
    case "europa-league":
    case "playoff":
      return "blue";
    case "relegation-playoff":
      return "amber";
    case "relegation":
      return "red";
  }
}

/** Legend rows for the zones that appear in a table of this size, in display order. */
export function standingZoneLegend(leagueId: number, tableSize: number): StandingZoneLegendItem[] {
  if (!Number.isInteger(tableSize) || tableSize < 1) return [];

  const present = new Set<StandingZone>();
  for (let rank = 1; rank <= tableSize; rank += 1) {
    const zone = standingZone(leagueId, rank, tableSize);
    if (zone) present.add(zone);
  }

  return LEGEND_ORDER.filter((zone) => present.has(zone)).map((zone) => ({
    zone,
    label: ZONE_LABEL[zone],
    tone: standingZoneTone(zone),
  }));
}
