export const TIMOVI: Record<string, string> = {
  ARI: 'Arizona', ATL: 'Atlanta', BAL: 'Baltimore', BUF: 'Buffalo', CAR: 'Carolina', CHI: 'Chicago',
  CIN: 'Cincinnati', CLE: 'Cleveland', DAL: 'Dallas', DEN: 'Denver', DET: 'Detroit', GB: 'Green Bay',
  HOU: 'Houston', IND: 'Indianapolis', JAX: 'Jacksonville', KC: 'Kansas City', LV: 'Las Vegas',
  LAC: 'LA Chargers', LA: 'LA Rams', MIA: 'Miami', MIN: 'Minnesota', NE: 'New England', NO: 'New Orleans',
  NYG: 'NY Giants', NYJ: 'NY Jets', PHI: 'Philadelphia', PIT: 'Pittsburgh', SF: 'San Francisco',
  SEA: 'Seattle', TB: 'Tampa Bay', TEN: 'Tennessee', WAS: 'Washington',
}

export const ime = (kod: string) => TIMOVI[kod] ?? kod
