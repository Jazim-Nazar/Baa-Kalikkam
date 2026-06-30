import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import type { Team, ApiGame, GroupStanding, KnockoutMatch } from '../types';
import { TEAMS, getTeamById, getTeamByName } from '../data/teams';
import { FALLBACK_GAMES } from '../data/fallbackGames';
import {
  calculateGroupStandings,
  getBestThirdPlaceTeams,
  assignThirdPlacesToKnockouts,
} from '../utils/predictor';

interface PredictorContextType {
  games: ApiGame[];
  userPredictions: Record<string, { homeScore: number; awayScore: number; winnerId?: string }>;
  manualGroupOrders: Record<string, string[]>;
  manualThirdPlaceOrder: string[];
  loading: boolean;
  error: string | null;
  groupStandings: Record<string, GroupStanding[]>;
  bestThirdPlaceTeams: GroupStanding[];
  knockoutMatches: Record<string, KnockoutMatch>;
  updatePrediction: (matchId: string, homeScore: number, awayScore: number, winnerId?: string) => void;
  resetPredictions: () => void;
  loadPredictions: (predictions: Record<string, { homeScore: number; awayScore: number; winnerId?: string }>) => void;
  updateManualGroupOrder: (group: string, teamIds: string[]) => void;
  resetManualGroupOrder: (group: string) => void;
  updateThirdPlaceOrder: (teamIds: string[]) => void;
  resetThirdPlaceOrder: () => void;
  isPredictionComplete: boolean;
  totalPredicted: number;
}

const PredictorContext = createContext<PredictorContextType | undefined>(undefined);

export const PredictorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [games, setGames] = useState<ApiGame[]>(FALLBACK_GAMES);
  const [userPredictions, setUserPredictions] = useState<
    Record<string, { homeScore: number; awayScore: number; winnerId?: string }>
  >({});
  const [manualGroupOrders, setManualGroupOrders] = useState<Record<string, string[]>>({});
  const [manualThirdPlaceOrder, setManualThirdPlaceOrder] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load predictions and manual standings from localStorage on mount
  useEffect(() => {
    const savedPreds = localStorage.getItem('baa_kalikkam_predictions');
    if (savedPreds) {
      try {
        setUserPredictions(JSON.parse(savedPreds));
      } catch (e) {
        console.error('Failed to load predictions from local storage', e);
      }
    }
    const savedOrders = localStorage.getItem('baa_kalikkam_manual_orders');
    if (savedOrders) {
      try {
        setManualGroupOrders(JSON.parse(savedOrders));
      } catch (e) {
        console.error('Failed to load manual group orders from local storage', e);
      }
    }
    const savedThirds = localStorage.getItem('baa_kalikkam_manual_thirds');
    if (savedThirds) {
      try {
        setManualThirdPlaceOrder(JSON.parse(savedThirds));
      } catch (e) {
        console.error('Failed to load manual third place order from local storage', e);
      }
    }
  }, []);

  // Fetch games from live API
  useEffect(() => {
    async function fetchGames() {
      try {
        setLoading(true);
        const response = await fetch('https://worldcup26.ir/get/games');
        if (!response.ok) {
          throw new Error(`API returned status ${response.status}`);
        }
        const data = await response.json();
        if (data && data.games && Array.isArray(data.games)) {
          setGames(data.games);
        } else {
          throw new Error('Invalid API response shape');
        }
      } catch (err: any) {
        console.warn('API fetch failed, falling back to local tournament database:', err.message);
        setError('Could not connect to Live API. Using offline schedule.');
        setGames(FALLBACK_GAMES);
      } finally {
        setLoading(false);
      }
    }
    fetchGames();
  }, []);

  // Save predictions to localStorage when they change
  const savePredictions = (preds: Record<string, { homeScore: number; awayScore: number; winnerId?: string }>) => {
    setUserPredictions(preds);
    localStorage.setItem('baa_kalikkam_predictions', JSON.stringify(preds));
  };

  const updatePrediction = (matchId: string, homeScore: number, awayScore: number, winnerId?: string) => {
    const updated = {
      ...userPredictions,
      [matchId]: { homeScore, awayScore, winnerId },
    };
    savePredictions(updated);
  };

  const updateManualGroupOrder = (group: string, teamIds: string[]) => {
    const updated = { ...manualGroupOrders, [group]: teamIds };
    setManualGroupOrders(updated);
    localStorage.setItem('baa_kalikkam_manual_orders', JSON.stringify(updated));
  };

  const resetManualGroupOrder = (group: string) => {
    const updated = { ...manualGroupOrders };
    delete updated[group];
    setManualGroupOrders(updated);
    localStorage.setItem('baa_kalikkam_manual_orders', JSON.stringify(updated));
  };

  const updateThirdPlaceOrder = (teamIds: string[]) => {
    setManualThirdPlaceOrder(teamIds);
    localStorage.setItem('baa_kalikkam_manual_thirds', JSON.stringify(teamIds));
  };

  const resetThirdPlaceOrder = () => {
    setManualThirdPlaceOrder([]);
    localStorage.removeItem('baa_kalikkam_manual_thirds');
  };

  const resetPredictions = () => {
    savePredictions({});
    setManualGroupOrders({});
    setManualThirdPlaceOrder([]);
    localStorage.removeItem('baa_kalikkam_manual_orders');
    localStorage.removeItem('baa_kalikkam_manual_thirds');
  };

  const loadPredictions = (preds: Record<string, { homeScore: number; awayScore: number; winnerId?: string }>) => {
    savePredictions(preds);
  };

  // Derive group standings from played games, user predictions, and manual standings overrides
  const groupStandings = useMemo(() => {
    const standings = calculateGroupStandings(games, TEAMS, userPredictions);

    // Override groups that have manual orders
    Object.keys(manualGroupOrders).forEach((group) => {
      const order = manualGroupOrders[group];
      if (order && order.length === 4) {
        const groupTeams = TEAMS.filter((t) => t.group === group);
        const customStandings: GroupStanding[] = [];

        order.forEach((teamId, index) => {
          const team = groupTeams.find((t) => t.id === teamId);
          if (team) {
            let points = 0;
            let gd = 0;
            let gf = 0;
            let ga = 0;
            if (index === 0) { points = 9; gd = 3; gf = 6; ga = 3; }
            else if (index === 1) { points = 6; gd = 1; gf = 4; ga = 3; }
            else if (index === 2) { points = 4; gd = 0; gf = 3; ga = 3; }
            else { points = 0; gd = -4; gf = 1; ga = 5; }

            customStandings.push({
              team,
              played: 3,
              won: index === 0 ? 3 : (index === 1 ? 2 : (index === 2 ? 1 : 0)),
              drawn: index === 2 ? 1 : 0,
              lost: index === 0 ? 0 : (index === 1 ? 1 : (index === 2 ? 1 : 3)),
              goalsFor: gf,
              goalsAgainst: ga,
              goalDifference: gd,
              points,
            });
          }
        });

        if (customStandings.length === 4) {
          standings[group] = customStandings;
        }
      }
    });

    return standings;
  }, [games, userPredictions, manualGroupOrders]);

  // Derive the 8 best 3rd placed teams
  const bestThirdPlaceTeams = useMemo(() => {
    const rawThirds = getBestThirdPlaceTeams(groupStandings);

    if (manualThirdPlaceOrder && manualThirdPlaceOrder.length > 0) {
      rawThirds.sort((a, b) => {
        const indexA = manualThirdPlaceOrder.indexOf(a.team.id);
        const indexB = manualThirdPlaceOrder.indexOf(b.team.id);
        
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        
        if (b.points !== a.points) return b.points - a.points;
        if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
        return a.team.name.localeCompare(b.team.name);
      });
    }
    return rawThirds;
  }, [groupStandings, manualThirdPlaceOrder]);

  // Derive 3rd place assignments to Round of 32
  const thirdPlaceAssignments = useMemo(() => {
    const qualifyingTeams = bestThirdPlaceTeams.map((s) => s.team);
    return assignThirdPlacesToKnockouts(qualifyingTeams);
  }, [bestThirdPlaceTeams]);

  // Derive all knockout matches
  const knockoutMatches = useMemo(() => {
    const resolved: Record<string, KnockoutMatch> = {};

    const getGroupWinner = (group: string): Team | null => {
      const standings = groupStandings[group];
      return standings && standings.length > 0 ? standings[0].team : null;
    };

    const getGroupRunnerUp = (group: string): Team | null => {
      const standings = groupStandings[group];
      return standings && standings.length > 1 ? standings[1].team : null;
    };

    const resolveTeamFromLabel = (label: string, matchId: string): Team | null => {
      if (!label) return null;
      
      if (label.startsWith('Winner Group ')) {
        const group = label.replace('Winner Group ', '').trim();
        return getGroupWinner(group);
      }
      if (label.startsWith('Runner-up Group ')) {
        const group = label.replace('Runner-up Group ', '').trim();
        return getGroupRunnerUp(group);
      }
      if (label.startsWith('3rd Group ')) {
        const game = games.find((g) => g.id === matchId);
        if (game) {
          const isHome = game.home_team_label === label;
          const apiTeamId = isHome ? game.home_team_id : game.away_team_id;
          
          if (apiTeamId && apiTeamId !== '0') {
            const apiTeam = getTeamById(apiTeamId);
            if (apiTeam) {
              const apiTeamGroup = apiTeam.group;
              const qualifies = bestThirdPlaceTeams.some((s) => s.team.group === apiTeamGroup);
              if (qualifies) {
                const standings = groupStandings[apiTeamGroup];
                if (standings && standings.length >= 3) {
                  return standings[2].team;
                }
              }
            }
          }
        }
        const idNum = parseInt(matchId, 10);
        return thirdPlaceAssignments[idNum] || null;
      }
      if (label.startsWith('Winner Match ')) {
        const depId = label.replace('Winner Match ', '').trim();
        const depMatch = resolved[depId];
        return depMatch ? getWinner(depMatch) : null;
      }
      if (label.startsWith('Loser Match ')) {
        const depId = label.replace('Loser Match ', '').trim();
        const depMatch = resolved[depId];
        return depMatch ? getLoser(depMatch) : null;
      }
      return null;
    };

    const getWinner = (match: KnockoutMatch): Team | null => {
      if (!match.homeTeam || !match.awayTeam) return null;
      if (match.homeScore === null || match.awayScore === null) return null;

      if (match.homeScore > match.awayScore) return match.homeTeam;
      if (match.homeScore < match.awayScore) return match.awayTeam;

      if (match.winnerId) {
        return match.winnerId === match.homeTeam.id ? match.homeTeam : match.awayTeam;
      }
      return match.homeTeam;
    };

    const getLoser = (match: KnockoutMatch): Team | null => {
      const winner = getWinner(match);
      if (!winner) return null;
      return winner.id === match.homeTeam?.id ? match.awayTeam : match.homeTeam;
    };

    const knockoutGames = games
      .filter((g) => g.type !== 'group')
      .sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));

    knockoutGames.forEach((game) => {
      const isActual = game.finished === 'TRUE';
      const prediction = userPredictions[game.id];

      let homeTeam: Team | null = null;
      let awayTeam: Team | null = null;

      if (isActual) {
        homeTeam = getTeamById(game.home_team_id) || getTeamByName(game.home_team_name_en || '') || null;
        awayTeam = getTeamById(game.away_team_id) || getTeamByName(game.away_team_name_en || '') || null;
      } else {
        homeTeam = resolveTeamFromLabel(game.home_team_label || '', game.id);
        awayTeam = resolveTeamFromLabel(game.away_team_label || '', game.id);
      }

      let homeScore: number | null = null;
      let awayScore: number | null = null;
      let winnerId: string | null = null;

      if (isActual) {
        homeScore = parseInt(game.home_score, 10);
        awayScore = parseInt(game.away_score, 10);
        if (homeScore === awayScore && game.home_penalty_score !== undefined && game.away_penalty_score !== undefined) {
          const homePenalty = parseInt(game.home_penalty_score, 10);
          const awayPenalty = parseInt(game.away_penalty_score, 10);
          if (!isNaN(homePenalty) && !isNaN(awayPenalty)) {
            winnerId = homePenalty > awayPenalty ? game.home_team_id : game.away_team_id;
          }
        }
      } else if (prediction) {
        homeScore = prediction.homeScore;
        awayScore = prediction.awayScore;
        winnerId = prediction.winnerId || null;
      }

      resolved[game.id] = {
        id: game.id,
        type: game.type as any,
        homeTeam,
        awayTeam,
        homeLabel: game.home_team_label || '',
        awayLabel: game.away_team_label || '',
        homeScore,
        awayScore,
        winnerId,
        isActual,
        actualHomeScore: isActual ? parseInt(game.home_score, 10) : undefined,
        actualAwayScore: isActual ? parseInt(game.away_score, 10) : undefined,
      };
    });

    return resolved;
  }, [games, groupStandings, thirdPlaceAssignments, userPredictions]);

  // Statistics
  const totalPredicted = useMemo(() => {
    const futureMatches = games.filter((g) => g.finished !== 'TRUE');
    let count = 0;
    
    futureMatches.forEach((game) => {
      if (game.type === 'group' && manualGroupOrders[game.group] !== undefined) {
        count++;
        return;
      }

      const pred = userPredictions[game.id];
      if (pred !== undefined && pred.homeScore !== null && pred.awayScore !== null) {
        if (game.type !== 'group' && pred.homeScore === pred.awayScore && !pred.winnerId) {
          // tie not resolved yet
        } else {
          count++;
        }
      }
    });
    return count;
  }, [games, userPredictions, manualGroupOrders]);

  const isPredictionComplete = useMemo(() => {
    const futureMatches = games.filter((g) => g.finished !== 'TRUE');
    if (futureMatches.length === 0) return true;
    return totalPredicted === futureMatches.length;
  }, [games, totalPredicted]);

  return (
    <PredictorContext.Provider
      value={{
        games,
        userPredictions,
        manualGroupOrders,
        manualThirdPlaceOrder,
        loading,
        error,
        groupStandings,
        bestThirdPlaceTeams,
        knockoutMatches,
        updatePrediction,
        resetPredictions,
        loadPredictions,
        updateManualGroupOrder,
        resetManualGroupOrder,
        updateThirdPlaceOrder,
        resetThirdPlaceOrder,
        isPredictionComplete,
        totalPredicted,
      }}
    >
      {children}
    </PredictorContext.Provider>
  );
};

export const usePredictor = () => {
  const context = useContext(PredictorContext);
  if (context === undefined) {
    throw new Error('usePredictor must be used within a PredictorProvider');
  }
  return context;
};
