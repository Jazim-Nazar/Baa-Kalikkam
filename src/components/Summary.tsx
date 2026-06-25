import React, { useState, useMemo } from 'react';
import { usePredictor } from '../context/PredictorContext';
import { encodePredictions } from '../utils/predictor';
import { Trophy, Share2, RefreshCw, Check, Copy } from 'lucide-react';
import type { Team } from '../types';

export const Summary: React.FC = () => {
  const {
    games,
    userPredictions,
    resetPredictions,
    knockoutMatches,
    isPredictionComplete,
    totalPredicted,
  } = usePredictor();

  const [copied, setCopied] = useState(false);

  // Retrieve matches
  const finalMatch = knockoutMatches['104'];
  const thirdMatch = knockoutMatches['103'];

  // Helper to determine winner of a match
  const getWinner = (match: any): Team | null => {
    if (!match || !match.homeTeam || !match.awayTeam) return null;
    if (match.homeScore === null || match.awayScore === null) return null;
    
    if (match.homeScore > match.awayScore) return match.homeTeam;
    if (match.homeScore < match.awayScore) return match.awayTeam;
    if (match.winnerId) {
      return match.winnerId === match.homeTeam.id ? match.homeTeam : match.awayTeam;
    }
    return match.homeTeam; // default fallback
  };

  // Helper to determine loser of a match
  const getLoser = (match: any): Team | null => {
    const winner = getWinner(match);
    if (!winner || !match.homeTeam || !match.awayTeam) return null;
    return winner.id === match.homeTeam.id ? match.awayTeam : match.homeTeam;
  };

  // Derive Podium Teams
  const champion = useMemo(() => getWinner(finalMatch), [finalMatch]);
  const runnerUp = useMemo(() => getLoser(finalMatch), [finalMatch]);
  const thirdPlace = useMemo(() => getWinner(thirdMatch), [thirdMatch]);
  const fourthPlace = useMemo(() => getLoser(thirdMatch), [thirdMatch]);

  const flagPrefix = 'https://flagcdn.com/w80/';

  // Generate shareable link
  const shareUrl = useMemo(() => {
    const hash = encodePredictions(userPredictions);
    return `${window.location.origin}${window.location.pathname}?p=${hash}`;
  }, [userPredictions]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Failed to copy', e);
    }
  };

  // Count total matches remaining to predict
  const futureGames = games.filter((g) => g.finished !== 'TRUE');
  const totalToPredict = futureGames.length;

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '800px', margin: '0 auto' }}>
      
      {isPredictionComplete ? (
        <>
          {/* Champion Presentation */}
          <div className="glass-panel" style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(255,215,0,0.05) 0%, rgba(13,20,35,0.8) 100%)', borderColor: 'rgba(255,215,0,0.2)' }}>
            <Trophy size={48} color="var(--accent-gold)" style={{ marginBottom: '16px', filter: 'drop-shadow(0 0 10px rgba(255,215,0,0.3))' }} />
            <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '28px', fontWeight: 800, marginBottom: '6px' }}>
              Your World Cup Champion
            </h2>
            <div style={{ fontSize: '36px', fontWeight: 800, color: 'var(--accent-gold)', fontFamily: 'var(--font-title)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', margin: '16px 0' }}>
              {champion && (
                <>
                  <img 
                    src={`${flagPrefix}${champion.flag}.png`} 
                    alt={champion.name} 
                    style={{ height: '36px', borderRadius: '4px', boxShadow: '0 4px 10px rgba(0,0,0,0.4)' }} 
                  />
                  <span>{champion.name}</span>
                </>
              )}
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
              Congratulations! You have completed predicting the entire World Cup.
            </p>
          </div>

          {/* Podium Representation */}
          <div className="glass-panel">
            <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '20px', fontWeight: 800, marginBottom: '16px', textAlign: 'center' }}>
              The Podium
            </h3>
            
            <div className="podium-container">
              {/* Runner Up - Silver */}
              <div className="podium-column silver">
                <div className="podium-avatar">
                  {runnerUp ? (
                    <img src={`${flagPrefix}${runnerUp.flag}.png`} alt={runnerUp.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span>2nd</span>
                  )}
                </div>
                <div className="podium-team-name">{runnerUp?.name || '2nd Place'}</div>
                <div className="podium-block">2</div>
              </div>

              {/* Champion - Gold */}
              <div className="podium-column gold">
                <div className="podium-avatar">
                  {champion ? (
                    <img src={`${flagPrefix}${champion.flag}.png`} alt={champion.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span>1st</span>
                  )}
                </div>
                <div className="podium-team-name">{champion?.name || 'Champion'}</div>
                <div className="podium-block">1</div>
              </div>

              {/* 3rd Place - Bronze */}
              <div className="podium-column bronze">
                <div className="podium-avatar">
                  {thirdPlace ? (
                    <img src={`${flagPrefix}${thirdPlace.flag}.png`} alt={thirdPlace.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span>3rd</span>
                  )}
                </div>
                <div className="podium-team-name">{thirdPlace?.name || '3rd Place'}</div>
                <div className="podium-block">3</div>
              </div>
            </div>

            {fourthPlace && (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '13px', marginTop: '12px' }}>
                4th Place: <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{fourthPlace.name}</span>
              </div>
            )}
          </div>

          {/* Share Widget */}
          <div className="glass-panel">
            <h3 style={{ fontFamily: 'var(--font-title)', fontSize: '18px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <Share2 size={18} color="var(--accent-cyan)" />
              Share Your Predictions
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '16px' }}>
              Copy this special URL. When your friends open it, your exact predictions will load automatically!
            </p>
            <div className="share-box">
              <input type="text" readOnly value={shareUrl} className="share-input" />
              <button 
                className="btn btn-primary" 
                onClick={handleCopyLink}
                style={{ background: copied ? 'var(--accent-green)' : 'var(--accent-cyan)', color: '#000', display: 'flex', alignItems: 'center', gap: '8px', minWidth: '130px' }}
              >
                {copied ? (
                  <>
                    <Check size={16} />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      ) : (
        /* Predictions Incomplete State */
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <Trophy size={48} color="var(--text-muted)" style={{ marginBottom: '20px' }} />
          <h2 style={{ fontFamily: 'var(--font-title)', fontSize: '24px', fontWeight: 800, marginBottom: '8px' }}>
            Crown Your Champion
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '24px', maxWidth: '500px', margin: '0 auto 24px' }}>
            You need to predict all matches to crown your champion! Predict all group matches and advance teams through the knockout brackets.
          </p>
          
          <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', maxWidth: '360px', margin: '0 auto 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '8px' }}>
              <span>Progress</span>
              <span style={{ fontWeight: 'bold' }}>{totalPredicted} / {totalToPredict} predicted</span>
            </div>
            <div className="progress-bar-bg">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${totalToPredict > 0 ? (totalPredicted / totalToPredict) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Reset Control */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <button 
          className="btn btn-secondary" 
          onClick={() => {
            if (window.confirm('Are you sure you want to reset all your predictions? This cannot be undone.')) {
              resetPredictions();
            }
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={16} />
          <span>Reset All Predictions</span>
        </button>
      </div>

    </div>
  );
};
