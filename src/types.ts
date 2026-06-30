export interface Team {
  id: string;
  name: string;
  flag: string; // 2-letter ISO country code (lowercase) or custom FlagCDN code
  group: string; // 'A' to 'L'
}

export interface ApiGame {
  _id?: string;
  id: string;
  home_team_id: string;
  away_team_id: string;
  home_score: string;
  away_score: string;
  group: string;
  matchday: string;
  local_date: string;
  finished: string; // "TRUE" or "FALSE"
  time_elapsed?: string;
  type: string; // "group", "r32", "r16", "qf", "sf", "third", "final"
  home_team_name_en?: string;
  away_team_name_en?: string;
  home_team_label?: string; // e.g. "Winner Group E"
  away_team_label?: string; // e.g. "Runner-up Group F"
  home_penalty_score?: string;
  away_penalty_score?: string;
}

export interface MatchPrediction {
  homeScore: number;
  awayScore: number;
  winnerId?: string; // Selected team ID to advance in case of draw in knockouts
}

export interface GroupStanding {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export interface KnockoutMatch {
  id: string;
  type: 'r32' | 'r16' | 'qf' | 'sf' | 'third' | 'final';
  homeTeam: Team | null;
  awayTeam: Team | null;
  homeLabel: string;
  awayLabel: string;
  homeScore: number | null;
  awayScore: number | null;
  winnerId: string | null; // ID of team that advances (helps resolve draws)
  isActual: boolean; // True if match is finished in real life
  actualHomeScore?: number;
  actualAwayScore?: number;
}
