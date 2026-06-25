import React, { useState, useEffect } from 'react';
import { PredictorProvider, usePredictor } from './context/PredictorContext';
import { Navigation } from './components/Navigation';
import { Welcome } from './components/Welcome';
import { GroupStage } from './components/GroupStage';
import { KnockoutStage } from './components/KnockoutStage';
import { Summary } from './components/Summary';
import { decodePredictions } from './utils/predictor';
import { Info } from 'lucide-react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('welcome');
  const [activeRound, setActiveRound] = useState<'r32' | 'r16' | 'qf' | 'sf' | 'finals'>('r32');
  const [shareLoaded, setShareLoaded] = useState<boolean>(false);
  const { games, userPredictions, loadPredictions } = usePredictor();

  // Load share tokens from URL query parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shareToken = params.get('p');
    if (shareToken) {
      try {
        const decoded = decodePredictions(shareToken);
        if (decoded && Object.keys(decoded).length > 0) {
          loadPredictions(decoded);
          setShareLoaded(true);
          // Redirect to Crown Champion tab to see the outcome!
          setActiveTab('summary');
          
          // Clear query param so refreshes don't reset state changes
          const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
          window.history.replaceState({ path: cleanUrl }, '', cleanUrl);
        }
      } catch (e) {
        console.error('Failed to load predictions from share URL', e);
      }
    }
  }, [loadPredictions]);

  // Debounced Auto-Advance Transitions
  useEffect(() => {
    const checkGroupComplete = () =>
      games.filter((g) => g.type === 'group').every((g) => g.finished === 'TRUE' || userPredictions[g.id] !== undefined);

    const checkKnockoutComplete = (roundType: string) => {
      const roundGames = games.filter((g) => g.type === roundType);
      if (roundGames.length === 0) return false;
      return roundGames.every((g) => {
        if (g.finished === 'TRUE') return true;
        const pred = userPredictions[g.id];
        if (!pred) return false;
        // Score entered. If equal, winnerId must be set
        if (pred.homeScore === pred.awayScore) {
          return pred.winnerId !== undefined;
        }
        return true;
      });
    };

    const isGroupComplete = checkGroupComplete();
    const isR32Complete = checkKnockoutComplete('r32');
    const isR16Complete = checkKnockoutComplete('r16');
    const isQFComplete = checkKnockoutComplete('qf');
    const isSFComplete = checkKnockoutComplete('sf');
    const isFinalsComplete = checkKnockoutComplete('final') && checkKnockoutComplete('third');

    const timer = setTimeout(() => {
      if (!isGroupComplete) {
        // Group stage not complete yet
      } else if (!isR32Complete) {
        if (activeTab === 'groups') {
          setActiveTab('knockout');
          setActiveRound('r32');
        }
      } else if (!isR16Complete) {
        if (activeTab === 'knockout' && activeRound === 'r32') {
          setActiveRound('r16');
        }
      } else if (!isQFComplete) {
        if (activeTab === 'knockout' && activeRound === 'r16') {
          setActiveRound('qf');
        }
      } else if (!isSFComplete) {
        if (activeTab === 'knockout' && activeRound === 'qf') {
          setActiveRound('sf');
        }
      } else if (!isFinalsComplete) {
        if (activeTab === 'knockout' && activeRound === 'sf') {
          setActiveRound('finals');
        }
      } else {
        if (activeTab === 'knockout' && activeRound === 'finals') {
          setActiveTab('summary');
        }
      }
    }, 1500); // Wait 1.5 seconds for user to stop predicting

    return () => clearTimeout(timer);
  }, [games, userPredictions, activeTab, activeRound]);

  return (
    <div className="app-container">
      {/* Navigation Panels */}
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Panel Viewport */}
      <main className="main-content">
        {/* URL share confirmation banner */}
        {shareLoaded && (
          <div 
            className="glass-panel" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '12px', 
              marginBottom: '24px', 
              background: 'rgba(0, 240, 255, 0.1)', 
              borderColor: 'rgba(0, 240, 255, 0.3)',
              padding: '12px 18px',
              borderRadius: '12px'
            }}
          >
            <Info size={18} color="var(--accent-cyan)" />
            <span style={{ fontSize: '14px', fontWeight: 600 }}>
              Predictions loaded successfully from shared bracket! You can edit them or create your own.
            </span>
            <button 
              onClick={() => setShareLoaded(false)} 
              style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: 'bold' }}
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Content Router */}
        {activeTab === 'welcome' && <Welcome setActiveTab={setActiveTab} />}
        {activeTab === 'groups' && <GroupStage />}
        {activeTab === 'knockout' && <KnockoutStage activeRound={activeRound} setActiveRound={setActiveRound} />}
        {activeTab === 'summary' && <Summary />}
      </main>
    </div>
  );
};

function App() {
  return (
    <PredictorProvider>
      <AppContent />
    </PredictorProvider>
  );
}

export default App;
