import React, { useState } from 'react';
import { usePredictor } from '../context/PredictorContext';
import { getTeamById } from '../data/teams';
import { Award, ChevronLeft, ChevronRight, RefreshCw, GripVertical } from 'lucide-react';

export const GroupStage: React.FC = () => {
  const {
    games,
    userPredictions,
    manualGroupOrders,
    manualThirdPlaceOrder,
    updatePrediction,
    groupStandings,
    bestThirdPlaceTeams,
    updateManualGroupOrder,
    resetManualGroupOrder,
    updateThirdPlaceOrder,
    resetThirdPlaceOrder,
  } = usePredictor();

  const [activeGroup, setActiveGroup] = useState<string>('A');
  const [draggedOverGroupIdx, setDraggedOverGroupIdx] = useState<number | null>(null);
  const [draggedOverThirdIdx, setDraggedOverThirdIdx] = useState<number | null>(null);
  const [draggedGroupIdx, setDraggedGroupIdx] = useState<number | null>(null);
  const [draggedThirdIdx, setDraggedThirdIdx] = useState<number | null>(null);
  const groups = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

  const handleGroupDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', 'group_' + index.toString());
    setDraggedGroupIdx(index);
  };

  const handleGroupDragEnd = () => {
    setDraggedGroupIdx(null);
    setDraggedOverGroupIdx(null);
  };

  const handleGroupDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceData = e.dataTransfer.getData('text/plain');
    if (!sourceData.startsWith('group_')) return;

    const sourceIndex = parseInt(sourceData.replace('group_', ''), 10);
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    const currentOrder = (groupStandings[activeGroup] || []).map((s) => s.team.id);
    const newOrder = [...currentOrder];
    const [draggedItem] = newOrder.splice(sourceIndex, 1);
    newOrder.splice(targetIndex, 0, draggedItem);

    updateManualGroupOrder(activeGroup, newOrder);
    setDraggedOverGroupIdx(null);
    setDraggedGroupIdx(null);
  };

  const handleThirdDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', 'third_' + index.toString());
    setDraggedThirdIdx(index);
  };

  const handleThirdDragEnd = () => {
    setDraggedThirdIdx(null);
    setDraggedOverThirdIdx(null);
  };

  const handleThirdDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const sourceData = e.dataTransfer.getData('text/plain');
    if (!sourceData.startsWith('third_')) return;

    const sourceIndex = parseInt(sourceData.replace('third_', ''), 10);
    if (isNaN(sourceIndex) || sourceIndex === targetIndex) return;

    const reordered = [...bestThirdPlaceTeams];
    const [draggedItem] = reordered.splice(sourceIndex, 1);
    reordered.splice(targetIndex, 0, draggedItem);

    const teamIds = reordered.map((r) => r.team.id);
    updateThirdPlaceOrder(teamIds);
    setDraggedOverThirdIdx(null);
    setDraggedThirdIdx(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handlePrevGroup = () => {
    const currentIndex = groups.indexOf(activeGroup);
    if (currentIndex > 0) {
      setActiveGroup(groups[currentIndex - 1]);
    }
  };

  const handleNextGroup = () => {
    const currentIndex = groups.indexOf(activeGroup);
    if (currentIndex < groups.length - 1) {
      setActiveGroup(groups[currentIndex + 1]);
    }
  };

  // Filter matches of active group
  const groupMatches = games.filter((g) => g.type === 'group' && g.group === activeGroup);

  // Retrieve flagCDN URL
  const getFlagUrl = (id: string) => {
    const team = getTeamById(id);
    return team ? `https://flagcdn.com/w40/${team.flag}.png` : 'https://flagcdn.com/w40/un.png';
  };

  const handleScoreChange = (matchId: string, teamSide: 'home' | 'away', value: string) => {
    const scoreVal = parseInt(value, 10);
    const prediction = userPredictions[matchId] || { homeScore: 0, awayScore: 0 };
    
    let nextHome = prediction.homeScore;
    let nextAway = prediction.awayScore;

    if (teamSide === 'home') {
      nextHome = isNaN(scoreVal) ? 0 : scoreVal;
    } else {
      nextAway = isNaN(scoreVal) ? 0 : scoreVal;
    }

    // Keep it positive
    nextHome = Math.max(0, nextHome);
    nextAway = Math.max(0, nextAway);

    updatePrediction(matchId, nextHome, nextAway, prediction.winnerId);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Group Navigation Tabs with Arrows */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          className="tab-btn"
          onClick={handlePrevGroup}
          disabled={activeGroup === 'A'}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 12px' }}
        >
          <ChevronLeft size={18} />
        </button>

        <div className="tabs-container" style={{ margin: 0, flex: 1 }}>
          {groups.map((g) => (
            <button
              key={g}
              className={`tab-btn ${activeGroup === g ? 'active' : ''}`}
              onClick={() => setActiveGroup(g)}
            >
              Group {g}
            </button>
          ))}
        </div>

        <button
          className="tab-btn"
          onClick={handleNextGroup}
          disabled={activeGroup === 'L'}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 12px' }}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '32px' }} className="groups-grid">
        
        {/* Left Column: Matches */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 className="group-title">Group {activeGroup} Matches</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {groupMatches.map((match) => {
              const isActual = match.finished === 'TRUE';
              const prediction = userPredictions[match.id];

              const homeScore = isActual 
                ? match.home_score 
                : (prediction ? prediction.homeScore.toString() : '');
              const awayScore = isActual 
                ? match.away_score 
                : (prediction ? prediction.awayScore.toString() : '');

              return (
                <div key={match.id} className="match-card">
                  <div className="match-header">
                    <span>Match {match.id} • {match.local_date.split(' ')[0]}</span>
                    {isActual ? (
                      <span className="match-status-tag finished">Official Result</span>
                    ) : prediction ? (
                      <span className="match-status-tag prediction">Predicted</span>
                    ) : (
                      <span className="match-status-tag live">Unpredicted</span>
                    )}
                  </div>
                  
                  <div className="match-teams">
                    {/* Home Team */}
                    <div className="team-row">
                      <div className="team-info">
                        <img 
                          src={getFlagUrl(match.home_team_id)} 
                          alt={match.home_team_name_en} 
                          className="team-flag" 
                        />
                        <span>{match.home_team_name_en}</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        className="team-score-input"
                        disabled={isActual}
                        value={homeScore}
                        onChange={(e) => handleScoreChange(match.id, 'home', e.target.value)}
                      />
                    </div>

                    {/* Away Team */}
                    <div className="team-row">
                      <div className="team-info">
                        <img 
                          src={getFlagUrl(match.away_team_id)} 
                          alt={match.away_team_name_en} 
                          className="team-flag" 
                        />
                        <span>{match.away_team_name_en}</span>
                      </div>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        className="team-score-input"
                        disabled={isActual}
                        value={awayScore}
                        onChange={(e) => handleScoreChange(match.id, 'away', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Tables */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          {/* Current Group Table */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 className="group-title" style={{ margin: 0 }}>Group {activeGroup} Standings</h3>
              {manualGroupOrders[activeGroup] && (
                <button
                  className="btn"
                  onClick={() => resetManualGroupOrder(activeGroup)}
                  style={{ 
                    padding: '4px 10px', 
                    fontSize: '11px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '4px',
                    borderRadius: '6px',
                    background: 'rgba(225, 6, 0, 0.08)',
                    color: '#e10600',
                    border: '1px solid rgba(225, 6, 0, 0.2)'
                  }}
                >
                  <RefreshCw size={10} />
                  <span>Reset to Matches</span>
                </button>
              )}
            </div>
            
            <div style={{ overflowX: 'auto' }}>
              <table className="standings-table">
                <thead>
                  <tr>
                    <th>Pos</th>
                    <th style={{ width: '50px' }}>Rank</th>
                    <th>Team</th>
                    <th style={{ textAlign: 'center' }}>P</th>
                    <th style={{ textAlign: 'center' }}>GD</th>
                    <th style={{ textAlign: 'center' }}>Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {(groupStandings[activeGroup] || []).map((row, idx) => {
                    const isTopTwo = idx < 2;
                    const isThird = idx === 2;
                    const isDraggedOver = draggedOverGroupIdx === idx;
                    
                    let rowClass = 'standings-row';
                    if (isTopTwo) rowClass += ' qualifying-top';
                    else if (isThird) rowClass += ' qualifying-third';

                    return (
                      <tr 
                        key={row.team.id} 
                        className={`${rowClass} ${draggedGroupIdx === idx ? 'dragging' : ''}`}
                        draggable={true}
                        onDragStart={(e) => handleGroupDragStart(e, idx)}
                        onDragOver={handleDragOver}
                        onDragEnter={() => setDraggedOverGroupIdx(idx)}
                        onDragEnd={handleGroupDragEnd}
                        onDrop={(e) => handleGroupDrop(e, idx)}
                        style={{
                          cursor: 'grab',
                          background: isDraggedOver ? 'rgba(15, 43, 92, 0.08)' : undefined,
                          transition: 'background 0.2s ease',
                          opacity: 1
                        }}
                      >
                        <td style={{ fontWeight: 700, width: '30px', color: isTopTwo ? 'var(--accent-green)' : (isThird ? 'var(--accent-cyan)' : 'var(--text-muted)') }}>
                          {idx + 1}
                        </td>
                        <td style={{ width: '50px', color: 'var(--text-muted)', textAlign: 'center' }}>
                          <GripVertical size={14} style={{ cursor: 'grab' }} />
                        </td>
                        <td className="table-team-cell">
                          <img 
                            src={getFlagUrl(row.team.id)} 
                            alt={row.team.name} 
                            className="team-flag" 
                            style={{ width: '20px', height: '14px' }} 
                          />
                          <span style={{ fontSize: '14px', fontWeight: 600 }}>{row.team.name}</span>
                        </td>
                        <td className="table-num" style={{ textAlign: 'center', width: '30px' }}>{row.played}</td>
                        <td className="table-num" style={{ textAlign: 'center', width: '40px', color: row.goalDifference > 0 ? 'var(--accent-green)' : (row.goalDifference < 0 ? '#f87171' : 'inherit') }}>
                          {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                        </td>
                        <td className="table-num points" style={{ textAlign: 'center', width: '40px' }}>{row.points}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {manualGroupOrders[activeGroup] ? (
              <div style={{ padding: '8px 12px', background: 'rgba(15, 43, 92, 0.05)', borderRadius: '8px', fontSize: '11px', color: 'var(--bg-secondary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
                <span>⚡ Quick Standings mode active. Reordered using drag-and-drop.</span>
              </div>
            ) : (
              <div style={{ padding: '8px 12px', background: 'var(--bg-primary)', borderRadius: '8px', fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
                <span>💡 Tip: Drag and drop rows to rank teams directly.</span>
              </div>
            )}

            <div style={{ marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', background: 'var(--accent-green)', borderRadius: '2px' }}></div>
                <span>Top 2: Qualifies to Round of 32</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '8px', height: '8px', background: 'var(--accent-cyan)', borderRadius: '2px' }}></div>
                <span>3rd: Eligible for best 3rd-placed wildcard</span>
              </div>
            </div>
          </div>

          {/* Wildcard Standings: Best 3rd Placed Teams */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 className="group-title" style={{ margin: 0, borderLeftColor: 'var(--accent-cyan)' }}>
                Best 3rd-Placed Rankings
              </h3>
              {manualThirdPlaceOrder.length > 0 && (
                <button
                  className="btn"
                  onClick={resetThirdPlaceOrder}
                  style={{ 
                    padding: '4px 10px', 
                    fontSize: '11px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '4px',
                    borderRadius: '6px',
                    background: 'rgba(225, 6, 0, 0.08)',
                    color: '#e10600',
                    border: '1px solid rgba(225, 6, 0, 0.2)'
                  }}
                >
                  <RefreshCw size={10} />
                  <span>Reset to Auto</span>
                </button>
              )}
            </div>
            
            <div style={{ overflowX: 'auto' }}>
              <table className="standings-table" style={{ fontSize: '12px' }}>
                <thead>
                  <tr>
                    <th style={{ width: '30px' }}>Pos</th>
                    <th style={{ width: '30px' }}>Drag</th>
                    <th>Team</th>
                    <th style={{ textAlign: 'center' }}>Grp</th>
                    <th style={{ textAlign: 'center' }}>GD</th>
                    <th style={{ textAlign: 'center' }}>Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {bestThirdPlaceTeams.map((row, idx) => {
                    const qualifies = idx < 8;
                    const isDraggedOver = draggedOverThirdIdx === idx;
                    return (
                      <tr 
                        key={row.team.id} 
                        className={`standings-row ${draggedThirdIdx === idx ? 'dragging' : ''}`}
                        draggable={true}
                        onDragStart={(e) => handleThirdDragStart(e, idx)}
                        onDragOver={handleDragOver}
                        onDragEnter={() => setDraggedOverThirdIdx(idx)}
                        onDragEnd={handleThirdDragEnd}
                        onDrop={(e) => handleThirdDrop(e, idx)}
                        style={{ 
                          borderLeft: qualifies ? '3px solid var(--accent-green)' : '3px solid rgba(255,255,255,0.05)',
                          opacity: 1,
                          cursor: 'grab',
                          background: isDraggedOver ? 'rgba(0, 136, 204, 0.08)' : undefined,
                          transition: 'background 0.2s ease'
                        }}
                      >
                        <td style={{ fontWeight: 700, width: '30px', color: qualifies ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                          {idx + 1}
                        </td>
                        <td style={{ width: '30px', color: 'var(--text-muted)', textAlign: 'center' }}>
                          <GripVertical size={14} style={{ cursor: 'grab' }} />
                        </td>
                        <td className="table-team-cell">
                          <img 
                            src={getFlagUrl(row.team.id)} 
                            alt={row.team.name} 
                            className="team-flag" 
                            style={{ width: '18px', height: '12px' }} 
                          />
                          <span style={{ fontWeight: 600 }}>{row.team.name}</span>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{row.team.group}</td>
                        <td className="table-num" style={{ textAlign: 'center' }}>{row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}</td>
                        <td className="table-num points" style={{ textAlign: 'center' }}>{row.points}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {manualThirdPlaceOrder.length > 0 ? (
              <div style={{ padding: '8px 12px', background: 'rgba(0, 136, 204, 0.05)', borderRadius: '8px', fontSize: '11px', color: 'var(--accent-cyan)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
                <span>⚡ Drag-and-drop order active.</span>
              </div>
            ) : (
              <div style={{ padding: '8px 12px', background: 'var(--bg-primary)', borderRadius: '8px', fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px' }}>
                <span>💡 Tip: Drag and drop rows to customize wildcard rankings.</span>
              </div>
            )}

            <div style={{ marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={14} color="var(--accent-green)" />
              <span>Top 8 third-placed teams advance to Round of 32</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
