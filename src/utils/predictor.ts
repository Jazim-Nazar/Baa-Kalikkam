import type { Team, ApiGame, GroupStanding } from '../types';

// Calculates standings for all groups
export function calculateGroupStandings(
  games: ApiGame[],
  teams: Team[],
  userPredictions: Record<string, { homeScore: number; awayScore: number }>
): Record<string, GroupStanding[]> {
  const standings: Record<string, GroupStanding[]> = {};

  // Initialize standings for all groups
  teams.forEach((team) => {
    if (!standings[team.group]) {
      standings[team.group] = [];
    }
    if (!standings[team.group].some((s) => s.team.id === team.id)) {
      standings[team.group].push({
        team,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
        points: 0,
      });
    }
  });

  // Process group games
  games.forEach((game) => {
    if (game.type !== 'group') return;

    const prediction = userPredictions[game.id];
    let homeScore: number | null = null;
    let awayScore: number | null = null;

    if (game.finished === 'TRUE') {
      homeScore = parseInt(game.home_score, 10);
      awayScore = parseInt(game.away_score, 10);
    } else if (prediction !== undefined) {
      homeScore = prediction.homeScore;
      awayScore = prediction.awayScore;
    }

    if (homeScore === null || awayScore === null || isNaN(homeScore) || isNaN(awayScore)) {
      return; // Skip if match not played and no user prediction
    }

    const groupLetter = game.group;
    const groupStandings = standings[groupLetter];
    if (!groupStandings) return;

    const homeStanding = groupStandings.find((s) => s.team.id === game.home_team_id);
    const awayStanding = groupStandings.find((s) => s.team.id === game.away_team_id);

    if (homeStanding && awayStanding) {
      homeStanding.played += 1;
      awayStanding.played += 1;

      homeStanding.goalsFor += homeScore;
      homeStanding.goalsAgainst += awayScore;
      homeStanding.goalDifference = homeStanding.goalsFor - homeStanding.goalsAgainst;

      awayStanding.goalsFor += awayScore;
      awayStanding.goalsAgainst += homeScore;
      awayStanding.goalDifference = awayStanding.goalsFor - awayStanding.goalsAgainst;

      if (homeScore > awayScore) {
        homeStanding.won += 1;
        homeStanding.points += 3;
        awayStanding.lost += 1;
      } else if (homeScore < awayScore) {
        awayStanding.won += 1;
        awayStanding.points += 3;
        homeStanding.lost += 1;
      } else {
        homeStanding.drawn += 1;
        homeStanding.points += 1;
        awayStanding.drawn += 1;
        awayStanding.points += 1;
      }
    }
  });

  // Sort each group standings based on FIFA rules
  Object.keys(standings).forEach((group) => {
    standings[group].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
      // Fallback: alphabetical
      return a.team.name.localeCompare(b.team.name);
    });
  });

  return standings;
}

// Determines the 8 best third-placed teams
export function getBestThirdPlaceTeams(
  groupStandings: Record<string, GroupStanding[]>
): GroupStanding[] {
  const thirds: GroupStanding[] = [];

  Object.keys(groupStandings).forEach((group) => {
    const standings = groupStandings[group];
    if (standings.length >= 3) {
      thirds.push(standings[2]); // 3rd placed team (index 2)
    }
  });

  // Sort the 3rd placed teams
  thirds.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor;
    return a.team.name.localeCompare(b.team.name);
  });

  // Return the top 8
  return thirds.slice(0, 8);
}

// Backtracking matcher to assign 3rd placed teams to Round of 32 matches
export function assignThirdPlacesToKnockouts(
  thirdPlaceTeams: Team[]
): Record<number, Team> {
  const result: Record<number, Team> = {};

  // Define slots and the groups they accept
  const slots = [
    { matchId: 74, accepted: ['A', 'B', 'C', 'D', 'F'] }, // vs Winner E
    { matchId: 77, accepted: ['C', 'D', 'F', 'G', 'H'] }, // vs Winner I
    { matchId: 79, accepted: ['C', 'E', 'F', 'H', 'I'] }, // vs Winner A
    { matchId: 80, accepted: ['E', 'H', 'I', 'J', 'K'] }, // vs Winner L
    { matchId: 81, accepted: ['B', 'E', 'F', 'I', 'J'] }, // vs Winner D
    { matchId: 82, accepted: ['A', 'E', 'H', 'I', 'J'] }, // vs Winner G
    { matchId: 85, accepted: ['E', 'F', 'G', 'I', 'J'] }, // vs Winner B
    { matchId: 87, accepted: ['D', 'E', 'I', 'J', 'L'] }, // vs Winner K
  ];

  const usedTeams = new Set<string>();

  function backtrack(slotIndex: number): boolean {
    if (slotIndex === slots.length) return true;
    const slot = slots[slotIndex];

    for (const t of thirdPlaceTeams) {
      if (!usedTeams.has(t.id) && slot.accepted.includes(t.group)) {
        usedTeams.add(t.id);
        result[slot.matchId] = t;
        if (backtrack(slotIndex + 1)) return true;
        usedTeams.delete(t.id);
        delete result[slot.matchId];
      }
    }
    return false;
  }

  // Attempt perfect assignment
  if (backtrack(0)) {
    return result;
  }

  // Fallback: greedy match with absolute backup if backtrack fails
  const fallbackResult: Record<number, Team> = {};
  const assignedIds = new Set<string>();

  slots.forEach((slot) => {
    let match = thirdPlaceTeams.find(t => !assignedIds.has(t.id) && slot.accepted.includes(t.group));
    if (!match) {
      // General fallback if no compatible team is left
      match = thirdPlaceTeams.find(t => !assignedIds.has(t.id));
    }
    if (match) {
      fallbackResult[slot.matchId] = match;
      assignedIds.add(match.id);
    }
  });

  return fallbackResult;
}

// URL-safe Predictions State Compression
// Encodes user predictions as a compact URL hash
export function encodePredictions(
  predictions: Record<string, { homeScore: number; awayScore: number; winnerId?: string }>
): string {
  // Serializes prediction object into: "id:h_a_w,id:h_a_w..."
  const parts: string[] = [];
  Object.keys(predictions).forEach((matchId) => {
    const pred = predictions[matchId];
    let part = `${matchId}:${pred.homeScore}_${pred.awayScore}`;
    if (pred.winnerId) {
      part += `_${pred.winnerId}`;
    }
    parts.push(part);
  });
  
  const serialized = parts.join(',');
  try {
    return btoa(serialized)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, ''); // url-safe base64
  } catch (e) {
    return encodeURIComponent(serialized);
  }
}

// Decodes predictions state from URL hash
export function decodePredictions(
  hash: string
): Record<string, { homeScore: number; awayScore: number; winnerId?: string }> {
  let decoded = '';
  try {
    const base64 = hash
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      + '=='.substring(0, (3 * hash.length) % 4);
    decoded = atob(base64);
  } catch (e) {
    try {
      decoded = decodeURIComponent(hash);
    } catch (e2) {
      return {};
    }
  }

  const predictions: Record<string, { homeScore: number; awayScore: number; winnerId?: string }> = {};
  if (!decoded) return predictions;

  const parts = decoded.split(',');
  parts.forEach((part) => {
    const [matchId, scoreStr] = part.split(':');
    if (!matchId || !scoreStr) return;

    const subparts = scoreStr.split('_');
    const homeScore = parseInt(subparts[0], 10);
    const awayScore = parseInt(subparts[1], 10);
    
    if (isNaN(homeScore) || isNaN(awayScore)) return;

    predictions[matchId] = {
      homeScore,
      awayScore,
      winnerId: subparts[2] || undefined,
    };
  });

  return predictions;
}
