import React from 'react';
import { usePredictor } from '../context/PredictorContext';
import { Home, LayoutGrid, Trophy, CheckSquare, RefreshCw, AlertCircle } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, setActiveTab }) => {
  const { games, totalPredicted, loading, error } = usePredictor();

  // Total future matches to predict
  const futureGames = games.filter((g) => g.finished !== 'TRUE');
  const totalToPredict = futureGames.length;
  const progressPercent = totalToPredict > 0 ? (totalPredicted / totalToPredict) * 100 : 100;

  const navItems = [
    { id: 'welcome', label: 'Dashboard', icon: Home },
    { id: 'groups', label: 'Group Stage', icon: LayoutGrid },
    { id: 'knockout', label: 'Knockout Stage', icon: Trophy },
    { id: 'summary', label: 'Crown Champion', icon: CheckSquare },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="logo-container">
          <Trophy className="logo-icon" size={28} color="#00ff66" />
          <div className="logo-text">baa kalikkam</div>
        </div>

        <nav style={{ flex: 1 }}>
          <ul className="nav-links">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.id)}
                    style={{ width: '100%', border: 'none', background: 'none', textAlign: 'left' }}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sync Status Banner */}
        <div style={{ marginBottom: '20px', fontSize: '12px' }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8' }}>
              <RefreshCw size={14} className="animate-spin" />
              <span>Syncing live scores...</span>
            </div>
          ) : error ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171' }}>
              <AlertCircle size={14} />
              <span>Offline Database loaded</span>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#00ff66' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#00ff66' }}></div>
              <span>Live API synced</span>
            </div>
          )}
        </div>

        {/* Prediction Progress widget */}
        <div className="progress-widget">
          <div className="progress-label">
            <span>Prediction Progress</span>
            <span>
              {totalPredicted}/{totalToPredict}
            </span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`mobile-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
              style={{ border: 'none', background: 'none' }}
            >
              <Icon size={22} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
