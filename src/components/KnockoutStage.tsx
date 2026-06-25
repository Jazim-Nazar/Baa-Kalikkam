import React from 'react';
import { usePredictor } from '../context/PredictorContext';
import type { KnockoutMatch, Team } from '../types';
import { Swords, ShieldQuestion } from 'lucide-react';

interface KnockoutStageProps {
  activeRound: 'r32' | 'r16' | 'qf' | 'sf' | 'finals';
  setActiveRound: (round: 'r32' | 'r16' | 'qf' | 'sf' | 'finals') => void;
}

export const KnockoutStage: React.FC<KnockoutStageProps> = ({ activeRound, setActiveRound }) => {
  const { knockoutMatches, updatePrediction } = usePredictor();

  const roundTabs = [
    { id: 'r32', label: 'Round of 32' },
    { id: 'r16', label: 'Round of 16' },
    { id: 'qf', label: 'Quarter-Finals' },
    { id: 'sf', label: 'Semi-Finals' },
    { id: 'finals', label: 'Finals' },
  ];

  // Helper to filter matches for active round
  const getRoundMatches = (): KnockoutMatch[] => {
    const list = Object.values(knockoutMatches);
    if (activeRound === 'finals') {
      // Return both Final (104) and 3rd Place Play-off (103)
      return list.filter((m) => m.type === 'final' || m.type === 'third');
    }
    return list.filter((m) => m.type === activeRound);
  };

  const getFlagUrl = (team: Team | null) => {
    if (!team) return 'https://flagcdn.com/w40/un.png';
    return `https://flagcdn.com/w40/${team.flag}.png`;
  };

  const handleScoreChange = (matchId: string, teamSide: 'home' | 'away', value: string) => {
    const match = knockoutMatches[matchId];
    if (!match) return;

    const scoreVal = parseInt(value, 10);
    const homeScore = teamSide === 'home' ? (isNaN(scoreVal) ? 0 : scoreVal) : (match.homeScore ?? 0);
    const awayScore = teamSide === 'away' ? (isNaN(scoreVal) ? 0 : scoreVal) : (match.awayScore ?? 0);

    // Keep it positive
    const cleanHome = Math.max(0, homeScore);
    const cleanAway = Math.max(0, awayScore);

    // Clear winnerId if scores are not tied anymore
    let winnerId = match.winnerId || null;
    if (cleanHome > cleanAway && match.homeTeam) {
      winnerId = match.homeTeam.id;
    } else if (cleanHome < cleanAway && match.awayTeam) {
      winnerId = match.awayTeam.id;
    } else if (cleanHome === cleanAway) {
      // Tied: keep old winnerId if it belongs to one of the teams, or reset
      if (winnerId !== match.homeTeam?.id && winnerId !== match.awayTeam?.id) {
        winnerId = null;
      }
    }

    updatePrediction(matchId, cleanHome, cleanAway, winnerId || undefined);
  };

  const selectWinner = (matchId: string, winnerTeamId: string) => {
    const match = knockoutMatches[matchId];
    if (!match || match.homeScore === null || match.awayScore === null) return;
    updatePrediction(matchId, match.homeScore, match.awayScore, winnerTeamId);
  };

  const roundMatches = getRoundMatches().sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10));

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Round Selection Tabs */}
      <div className="tabs-container">
        {roundTabs.map((r) => (
          <button
            key={r.id}
            className={`tab-btn ${activeRound === r.id ? 'active' : ''}`}
            onClick={() => setActiveRound(r.id as any)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}>
        {roundMatches.map((match) => {
          const homeScore = match.homeScore !== null ? match.homeScore.toString() : '';
          const awayScore = match.awayScore !== null ? match.awayScore.toString() : '';
          
          const hasTeams = match.homeTeam !== null && match.awayTeam !== null;
          const isTied = match.homeScore !== null && match.awayScore !== null && match.homeScore === match.awayScore;
          
          // Determine status text
          let statusText = `Match ${match.id}`;
          if (match.type === 'third') statusText = `3rd Place Play-off • Match ${match.id}`;
          else if (match.type === 'final') statusText = `World Cup Final • Match ${match.id}`;

          return (
            <div key={match.id} className="match-card" style={{ borderLeft: match.type === 'final' ? '4px solid var(--accent-gold)' : undefined }}>
              <div className="match-header">
                <span>{statusText}</span>
                {match.isActual ? (
                  <span className="match-status-tag finished">Official Result</span>
                ) : match.homeScore !== null ? (
                  <span className="match-status-tag prediction">Predicted</span>
                ) : (
                  <span className="match-status-tag live" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>Pending</span>
                )}
              </div>

              <div className="match-teams">
                {/* Home Team */}
                <div className="team-row">
                  {match.homeTeam ? (
                    <div className="team-info">
                      <img src={getFlagUrl(match.homeTeam)} alt={match.homeTeam.name} className="team-flag" />
                      <span style={{ fontWeight: match.winnerId === match.homeTeam.id ? 800 : 500 }}>
                        {match.homeTeam.name}
                      </span>
                    </div>
                  ) : (
                    <div className="team-label-placeholder">
                      <ShieldQuestion size={18} />
                      <span>{match.homeLabel}</span>
                    </div>
                  )}
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    className="team-score-input"
                    disabled={!hasTeams || match.isActual}
                    value={homeScore}
                    onChange={(e) => handleScoreChange(match.id, 'home', e.target.value)}
                  />
                </div>

                {/* Away Team */}
                <div className="team-row">
                  {match.awayTeam ? (
                    <div className="team-info">
                      <img src={getFlagUrl(match.awayTeam)} alt={match.awayTeam.name} className="team-flag" />
                      <span style={{ fontWeight: match.winnerId === match.awayTeam.id ? 800 : 500 }}>
                        {match.awayTeam.name}
                      </span>
                    </div>
                  ) : (
                    <div className="team-label-placeholder">
                      <ShieldQuestion size={18} />
                      <span>{match.awayLabel}</span>
                    </div>
                  )}
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    className="team-score-input"
                    disabled={!hasTeams || match.isActual}
                    value={awayScore}
                    onChange={(e) => handleScoreChange(match.id, 'away', e.target.value)}
                  />
                </div>
              </div>

              {/* Extra Time/Penalty Shootout Selection (only if scores are entered and tied) */}
              {!match.isActual && hasTeams && isTied && (
                <div className="tiebreaker-panel">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Swords size={12} color="var(--accent-cyan)" />
                    <span>Match is tied. Who advances on penalties?</span>
                  </div>
                  <div className="advancing-selection">
                    <button
                      className={`advancing-btn ${match.winnerId === match.homeTeam?.id ? 'selected' : ''}`}
                      onClick={() => selectWinner(match.id, match.homeTeam!.id)}
                    >
                      {match.homeTeam?.name}
                    </button>
                    <button
                      className={`advancing-btn ${match.winnerId === match.awayTeam?.id ? 'selected' : ''}`}
                      onClick={() => selectWinner(match.id, match.awayTeam!.id)}
                    >
                      {match.awayTeam?.name}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {roundMatches.length === 0 && (
        <div className="glass-panel animate-fade-in" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          No matches found for this round.
        </div>
      )}
    </div>
  );
};
