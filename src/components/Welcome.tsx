import React from 'react';
import { usePredictor } from '../context/PredictorContext';
import { Trophy, Calendar, CheckSquare, Sparkles } from 'lucide-react';
import { getTeamById } from '../data/teams';

interface WelcomeProps {
  setActiveTab: (tab: string) => void;
}

export const Welcome: React.FC<WelcomeProps> = ({ setActiveTab }) => {
  const { games, totalPredicted, loading } = usePredictor();

  // Calculate statistics
  const totalMatches = games.length;
  const playedMatches = games.filter((g) => g.finished === 'TRUE');
  const finishedCount = playedMatches.length;
  const futureMatches = games.filter((g) => g.finished !== 'TRUE');
  const upcomingCount = futureMatches.length;

  // Get last 4 completed matches for the "Recent Results" section
  const recentPlayed = [...playedMatches]
    .sort((a, b) => parseInt(b.id, 10) - parseInt(a.id, 10))
    .slice(0, 4);

  // Get next 3 upcoming matches
  const nextMatches = [...futureMatches]
    .sort((a, b) => parseInt(a.id, 10) - parseInt(b.id, 10))
    .slice(0, 3);

  // Get flagcdn URL
  const getFlagUrl = (id: string) => {
    const team = getTeamById(id);
    if (team) return `https://flagcdn.com/w40/${team.flag}.png`;
    return 'https://flagcdn.com/w40/un.png'; // default fallback flag
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Hero Welcome Banner */}
      <div 
        className="glass-panel" 
        style={{ 
          background: 'linear-gradient(135deg, var(--bg-secondary) 0%, #16366e 100%)', 
          borderLeft: '5px solid var(--accent-green)',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(15, 43, 92, 0.15)',
          padding: '32px'
        }}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 
            style={{ 
              fontFamily: 'var(--font-title)', 
              fontSize: '44px', 
              fontWeight: 800, 
              marginBottom: '12px', 
              letterSpacing: '-1px',
              textTransform: 'lowercase',
              background: 'linear-gradient(135deg, #ffffff 0%, var(--accent-gold) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            baa kalikkam
          </h1>
          <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '18px', maxWidth: '700px', lineHeight: '1.6', fontWeight: 500 }}>
            Welcome to the ultimate FIFA World Cup 2026 Predictor! <span style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>"Baa Kalikkam"</span> (Malayalam for <span style={{ fontStyle: 'italic', color: '#ffffff' }}>"Come, let's play"</span>) syncs real-life matches automatically, letting you predict future scores and unlock the entire tournament bracket.
          </p>
        </div>
        
        {/* Glow decorations */}
        <div 
          style={{ 
            position: 'absolute', 
            right: '-30px', 
            top: '-30px', 
            width: '260px', 
            height: '260px', 
            borderRadius: '50%', 
            background: 'radial-gradient(circle, rgba(0, 168, 89, 0.25) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />
        <div 
          style={{ 
            position: 'absolute', 
            left: '30%', 
            bottom: '-100px', 
            width: '300px', 
            height: '300px', 
            borderRadius: '50%', 
            background: 'radial-gradient(circle, rgba(209, 161, 16, 0.1) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />
      </div>

      {/* Metrics Dashboard */}
      <div className="dashboard-grid">
        <div className="metric-card">
          <div className="metric-icon-box green">
            <Calendar size={24} />
          </div>
          <div className="metric-details">
            <h4>Played Matches</h4>
            <p>{loading ? '...' : `${finishedCount} / ${totalMatches}`}</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box cyan">
            <CheckSquare size={24} />
          </div>
          <div className="metric-details">
            <h4>Your Predictions</h4>
            <p>{loading ? '...' : `${totalPredicted} / ${upcomingCount}`}</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box gold">
            <Trophy size={24} />
          </div>
          <div className="metric-details">
            <h4>Knockout Bracket</h4>
            <p>6 Rounds</p>
          </div>
        </div>
      </div>

      {/* Main split sections */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }} className="groups-grid">
        {/* Left Column: Live/Recent Real-Life Matches */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sparkles size={20} color="var(--accent-cyan)" />
            Recent Live Results
          </h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {recentPlayed.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                No matches completed yet. Tournament is starting soon!
              </div>
            ) : (
              recentPlayed.map((game) => (
                <div key={game.id} className="match-card">
                  <div className="match-header">
                    <span>Group {game.group} • Match {game.id}</span>
                    <span className="match-status-tag finished">Final Result</span>
                  </div>
                  <div className="match-teams">
                    <div className="team-row">
                      <div className="team-info">
                        <img 
                          src={getFlagUrl(game.home_team_id)} 
                          alt={game.home_team_name_en} 
                          className="team-flag" 
                        />
                        <span>{game.home_team_name_en}</span>
                      </div>
                      <span style={{ fontSize: '18px', fontWeight: 800, paddingRight: '12px' }}>{game.home_score}</span>
                    </div>
                    <div className="team-row">
                      <div className="team-info">
                        <img 
                          src={getFlagUrl(game.away_team_id)} 
                          alt={game.away_team_name_en} 
                          className="team-flag" 
                        />
                        <span>{game.away_team_name_en}</span>
                      </div>
                      <span style={{ fontSize: '18px', fontWeight: 800, paddingRight: '12px' }}>{game.away_score}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Matches to Predict */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={20} color="var(--accent-green)" />
            Next Matches to Predict
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {nextMatches.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                All matches predicted! Go to the Knockout Stage or Crown Champion tab to share.
              </div>
            ) : (
              nextMatches.map((game) => (
                <div key={game.id} className="match-card">
                  <div className="match-header">
                    <span>Group {game.group} • Match {game.id} • {game.local_date.split(' ')[0]}</span>
                    <span className="match-status-tag live">Predict Score</span>
                  </div>
                  <div className="match-teams">
                    <div className="team-row">
                      <div className="team-info">
                        <img 
                          src={getFlagUrl(game.home_team_id)} 
                          alt={game.home_team_name_en} 
                          className="team-flag" 
                        />
                        <span>{game.home_team_name_en}</span>
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontStyle: 'italic', paddingRight: '12px' }}>To Predict</span>
                    </div>
                    <div className="team-row">
                      <div className="team-info">
                        <img 
                          src={getFlagUrl(game.away_team_id)} 
                          alt={game.away_team_name_en} 
                          className="team-flag" 
                        />
                        <span>{game.away_team_name_en}</span>
                      </div>
                      <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontStyle: 'italic', paddingRight: '12px' }}>To Predict</span>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            <button 
              className="btn btn-primary" 
              onClick={() => setActiveTab('groups')}
              style={{ marginTop: '10px', width: '100%' }}
            >
              Start Predicting Group Stage
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
