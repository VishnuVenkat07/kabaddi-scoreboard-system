import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Settings, Eye, Shield, Clock, Plus, Minus, Maximize, Minimize, X, Users, Award } from 'lucide-react';

// Helper hook to detect screen size for responsive components
const useMediaQuery = (query) => {
    const [matches, setMatches] = useState(false);
    useEffect(() => {
        const mediaQueryList = window.matchMedia(query);
        const listener = (event) => setMatches(event.matches);
        setMatches(mediaQueryList.matches);
        mediaQueryList.addEventListener('change', listener);
        return () => {
            mediaQueryList.removeEventListener('change', listener);
        };
    }, [query]);
    return matches;
};

// Helper function to create a darker shade of a color for gradients
const adjustColor = (color, amount) => {
    return '#' + color.replace(/^#/, '').replace(/../g, color => ('0'+Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
};

// Helper function
const calculateTotalScore = (team) => {
  if (!team) return 0; // Guard against undefined team
  const playerRaidPoints = team.players.reduce((sum, player) => sum + (player.points.raid || 0), 0);
  const otherPoints = team.points.bonus + team.points.tackle + team.points.allOut + team.points.technical;
  return playerRaidPoints + otherPoints;
};

// Reusable Team Logo Component
const TeamLogo = ({ team }) => (
  team.logoUrl ?
    <img src={team.logoUrl} alt={`${team.name} logo`} style={{ height: 'clamp(1.8rem, 4vw, 3rem)', maxHeight: '50px', width: 'auto', objectFit: 'contain' }} /> :
    <div style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}>{team.logo}</div>
);

const PlayerIcons = ({ count, max = 7 }) => {
    const PlayerIcon = ({ isActive }) => (
        <svg
            width="100%"
            height="100%"
            viewBox="0 0 20 20"
            fill={isActive ? '#fff' : 'rgba(255,255,255,0.3)'}
            stroke={isActive ? 'none' : 'rgba(255,255,255,0.5)'}
            strokeWidth="1"
            style={{ transition: 'fill 0.3s ease' }}
        >
            <path
                d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                fillRule="evenodd"
                clipRule="evenodd"
            ></path>
        </svg>
    );

    return (
        <div className="player-icons-wrapper" style={{ display: 'flex', gap: 'clamp(3px, 0.6vw, 5px)', justifyContent: 'center', alignItems: 'center' }}>
            {Array.from({ length: max }, (_, i) => (
                <div key={i} className="player-icon-container" style={{ width: 'clamp(10px, 1.5vw, 14px)', height: 'clamp(10px, 1.5vw, 14px)' }}>
                    <PlayerIcon isActive={i < count} />
                </div>
            ))}
        </div>
    );
};

const PointBreakdownModal = ({ teams, onClose }) => {
    const isMobileOrTablet = useMediaQuery('(max-width: 768px)');
    const [activeTeam, setActiveTeam] = useState('team1');
    
    const pointTypes = [
      { key: 'raid', label: 'Raid Points' }, { key: 'bonus', label: 'Bonus Points' },
      { key: 'tackle', label: 'Tackle Points' }, { key: 'allOut', label: 'All-Out Points' },
      { key: 'technical', label: 'Technical Points' }
    ];

    const TeamCard = ({ teamData }) => {
      const teamRaidPoints = teamData.players.reduce((sum, p) => sum + p.points.raid, 0);
      return (
        <div className="team-breakdown-card">
            <div className="breakdown-header" style={{ background: teamData.color }}>
              <TeamLogo team={teamData} />
              <h3>{teamData.name}</h3>
              <span className="breakdown-total">{calculateTotalScore(teamData)}</span>
            </div>
            <div className="breakdown-list">
              {pointTypes.map(pt => (
                <div key={pt.key} className="breakdown-item">
                  <span>{pt.label}</span>
                  <span>{pt.key === 'raid' ? teamRaidPoints : teamData.points[pt.key]}</span>
                </div>
              ))}
            </div>
        </div>
      );
    };

    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Points Breakdown</h2>
            <button className="close-button" onClick={onClose}><X size={24} /></button>
          </div>
          <div className="modal-body">
            {isMobileOrTablet ? (
              <>
                <div className="breakdown-tabs">
                    {['team1', 'team2'].map(teamId => (
                        <button 
                            key={teamId} 
                            className={`tab-button ${activeTeam === teamId ? 'active' : ''}`}
                            onClick={() => setActiveTeam(teamId)}
                            style={{
                                borderColor: teams[teamId].color,
                                color: activeTeam === teamId ? teams[teamId].color : '#fff'
                            }}
                        >
                            {teams[teamId].name}
                        </button>
                    ))}
                </div>
                <div className="breakdown-container">
                    <TeamCard teamData={teams[activeTeam]} />
                </div>
              </>
            ) : (
              <div className="breakdown-container desktop">
                <TeamCard teamData={teams.team1} />
                <TeamCard teamData={teams.team2} />
              </div>
            )}
          </div>
        </div>
      </div>
    );
};

const PlayerListModal = ({ teams, onClose }) => {
    const getTypeAbbreviation = (type) => {
        if (type === 'Raider') return 'R';
        if (type === 'Defender') return 'D';
        if (type === 'All-Rounder') return 'A';
        return type.substring(0, 1);
    };

    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-content player-list-modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Player Lists</h2>
            <button className="close-button" onClick={onClose}><X size={24} /></button>
          </div>
          <div className="modal-body">
            <div className="player-list-container">
              {['team1', 'team2'].map(teamId => (
                <div key={teamId} className="player-list-team-card">
                  <div className="breakdown-header" style={{ background: teams[teamId].color }}>
                    <TeamLogo team={teams[teamId]} />
                    <h3>{teams[teamId].name}</h3>
                  </div>
                  <div className="player-list-items">
                    <div className="player-list-header">
                      <span>#</span>
                      <span style={{textAlign: 'left'}}>Name</span>
                      <span>Type</span>
                      <span>Status</span>
                      <span>Points</span>
                    </div>
                    {teams[teamId].players.map((player, index) => (
                      <div key={index} className="player-list-item" style={{ opacity: player.status === 'Substitute' ? 0.6 : 1 }}>
                        <span>{player.jersey}</span>
                        <span style={{textAlign: 'left'}}>{player.name}</span>
                        <span>{getTypeAbbreviation(player.type)}</span>
                        <span>{player.status.substring(0,3)}</span>
                        <span>{player.points.raid}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
};

const ViewerMode = ({ teams, gameState, backgroundUrl, backgroundType, isFullscreen, showBreakdownModal, setShowBreakdownModal, showPlayerListModal, setShowPlayerListModal, toggleFullScreen, setMode, formatTime }) => {
    const isMobile = useMediaQuery('(max-width: 600px)');
    
    const isSecondHalf = gameState.half === 2;
    const teamLeftId = isSecondHalf ? 'team2' : 'team1';
    const teamRightId = isSecondHalf ? 'team1' : 'team2';
    const teamLeft = teams[teamLeftId];
    const teamRight = teams[teamRightId];

    const isRaidingLeft = gameState.raidingTeam === teamLeftId;
    
    // UPDATED: Corrected banner logic
    const showBanner = gameState.isDoOrDieRaid || (gameState.currentRaider && gameState.raidingTeam === gameState.currentRaider.teamId);
    let bannerText = '';
    if (gameState.isDoOrDieRaid && gameState.currentRaider && gameState.raidingTeam === gameState.currentRaider.teamId) {
        bannerText = `DO OR DIE: ${gameState.currentRaider.name.toUpperCase()}`;
    } else if (gameState.isDoOrDieRaid) {
        bannerText = 'DO OR DIE';
    } else if (gameState.currentRaider && gameState.raidingTeam === gameState.currentRaider.teamId) {
        bannerText = `RAIDER: ${gameState.currentRaider.name.toUpperCase()}`;
    }
    const raidingTeamColor = teams[gameState.raidingTeam]?.color || '#e52d27';


    return (
    <div style={{
      height: '100vh', width: '100vw', 
      background: backgroundType === 'image' && backgroundUrl ? 
      `url(${backgroundUrl})` :
      'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', flexDirection: 'column',
      fontFamily: "'Segoe UI', 'Roboto', 'Arial', sans-serif", color: 'white', overflow: 'hidden', position: 'relative'
    }}>
      {backgroundType === 'video' && backgroundUrl && (
        <video autoPlay loop muted playsInline key={backgroundUrl} style={{
          position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
          objectFit: 'cover', zIndex: 0, pointerEvents: 'none'
        }}>
          <source src={backgroundUrl} />
        </video>
      )}
      <div style={{
        position: 'relative', zIndex: 1, height: '100%', width: '100%', 
        display: 'flex', flexDirection: 'column', 
        background: 'transparent'
      }}>
        {showBreakdownModal && <PointBreakdownModal teams={teams} onClose={() => setShowBreakdownModal(false)} />}
        {showPlayerListModal && <PlayerListModal teams={teams} onClose={() => setShowPlayerListModal(false)} />}

        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ position: 'relative', zIndex: 2 }}>
            <header className="main-header">
              {isMobile ? (
                <>
                  <div className="viewer-glass-panel mobile-team-panel" style={{ background: `linear-gradient(135deg, ${teamLeft.color}dd, ${teamLeft.color}aa)` }}>
                      <TeamLogo team={teamLeft} />
                      <h2 className="team-name">{teamLeft.name}</h2>
                      <div className="team-score">{calculateTotalScore(teamLeft)}</div>
                      <PlayerIcons count={teamLeft.playersRemaining} />
                  </div>

                  <div className="viewer-glass-panel timer-panel-header">
                    <div className="match-info-banner">{gameState.half === 1 ? '1st HALF' : '2nd HALF'}</div>
                    <div className="main-timer">{formatTime(gameState.mainTimer)}</div>
                    {gameState.isTimeout && <div className="timeout-indicator">🚨 TIMEOUT 🚨</div>}
                  </div>
                  
                  <div className="viewer-glass-panel mobile-team-panel" style={{ background: `linear-gradient(135deg, ${teamRight.color}dd, ${teamRight.color}aa)` }}>
                      <TeamLogo team={teamRight} />
                      <h2 className="team-name">{teamRight.name}</h2>
                      <div className="team-score">{calculateTotalScore(teamRight)}</div>
                      <PlayerIcons count={teamRight.playersRemaining} />
                  </div>
                </>
              ) : (
                <>
                  {/* Original Desktop Header structure */}
                  <div className="viewer-glass-panel team-panel-header" style={{ background: `linear-gradient(135deg, ${teamLeft.color}dd, ${teamLeft.color}aa)`, borderRadius: '12px 0 0 12px', transform: gameState.raidingTeam === teamLeftId ? 'scale(1.02)' : 'scale(1)', transition: 'all 0.3s ease', border: gameState.raidingTeam === teamLeftId ? '2px solid #ffd700' : '2px solid transparent', overflow: 'hidden' }}>
                      {gameState.raidingTeam === teamLeftId && (<div className="raid-line-container left"><div className="raid-line-fill" style={{ height: `${(gameState.riderTimer / 30) * 100}%` }}></div></div>)}
                      <div style={{ marginRight: 'clamp(0.2rem, 1.5vw, 0.75rem)' }}><TeamLogo team={teamLeft} /></div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                          <h2 className="team-name">{teamLeft.name}</h2>
                          <div style={{ marginTop: '0.25rem' }}><PlayerIcons count={teamLeft.playersRemaining} /></div>
                          {gameState.raidingTeam === teamLeftId && (<div className="raid-progress-bar-container"><div className="raid-progress-bar" style={{ width: `${(gameState.riderTimer / 30) * 100}%` }}></div></div>)}
                      </div>
                      <div className="team-score">{calculateTotalScore(teamLeft)}</div>
                  </div>
                  <div className="viewer-glass-panel timer-panel-header">
                      <div className="match-info-banner">{gameState.half === 1 ? '1st HALF' : '2nd HALF'} / M{gameState.matchNumber}</div>
                      <div className="main-timer">{formatTime(gameState.mainTimer)}</div>
                      {gameState.isTimeout && <div className="timeout-indicator">🚨 TIMEOUT 🚨</div>}
                  </div>
                  <div className="viewer-glass-panel team-panel-header" style={{ background: `linear-gradient(135deg, ${teamRight.color}dd, ${teamRight.color}aa)`, borderRadius: '0 12px 12px 0', transform: gameState.raidingTeam === teamRightId ? 'scale(1.02)' : 'scale(1)', transition: 'all 0.3s ease', border: gameState.raidingTeam === teamRightId ? '2px solid #ffd700' : '2px solid transparent', overflow: 'hidden' }}>
                      {gameState.raidingTeam === teamRightId && (<div className="raid-line-container right"><div className="raid-line-fill" style={{ height: `${(gameState.riderTimer / 30) * 100}%` }}></div></div>)}
                      <div className="team-score">{calculateTotalScore(teamRight)}</div>
                      <div style={{ flex: 1, textAlign: 'right', minWidth: 0 }}>
                          <h2 className="team-name">{teamRight.name}</h2>
                          <div style={{ marginTop: '0.25rem' }}><PlayerIcons count={teamRight.playersRemaining} /></div>
                          {gameState.raidingTeam === teamRightId && (<div className="raid-progress-bar-container"><div className="raid-progress-bar" style={{ width: `${(gameState.riderTimer / 30) * 100}%` }}></div></div>)}
                      </div>
                      <div style={{ marginLeft: 'clamp(0.2rem, 1.5vw, 0.75rem)' }}><TeamLogo team={teamRight} /></div>
                  </div>
                </>
              )}
            </header>
            {showBanner && (
                <div 
                  className={`raid-info-banner ${isRaidingLeft ? 'left' : 'right'}`}
                  style={{ background: `linear-gradient(90deg, ${raidingTeamColor} 0%, ${adjustColor(raidingTeamColor, -30)} 100%)` }}
                >
                    {bannerText}
                </div>
            )}
          </div>
        </div>

        {gameState.isRiderTimerRunning && (
            <div className={`raid-timer-box ${gameState.isDoOrDieRaid ? 'do-or-die' : ''}`} style={{ 
                background: `linear-gradient(135deg, ${teams[gameState.raidingTeam].color}dd, ${teams[gameState.raidingTeam].color}aa)`,
                borderColor: gameState.riderTimer <= 10 ? '#ff4757' : teams[gameState.raidingTeam].color,
                animation: gameState.riderTimer <= 10 && !gameState.isDoOrDieRaid ? 'red-pulse 1s infinite' : 'none' 
            }}>
                {gameState.riderTimer}
            </div>
        )}

        <div className="fixed-buttons-container">
          <button className="fixed-button" onClick={() => setShowBreakdownModal(true)} title="Points Breakdown"><Award size={20}/> <span>Points</span></button>
          <button className="fixed-button" onClick={() => setShowPlayerListModal(true)} title="Player List"><Users size={20}/> <span>Players</span></button>
          <button onClick={toggleFullScreen} className="fixed-button" title="Toggle Fullscreen"> {isFullscreen ? <Minimize size={20}/> : <Maximize size={20}/>} <span>Fullscreen</span></button>
          <button onClick={() => setMode('admin')} className="fixed-button" title="Admin Panel"> <Settings size={20}/> <span>Admin</span></button>
        </div>
      </div>

      <style jsx>{`
        /* Animations */
        @keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.8; transform: scale(1.05); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes red-pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
        @keyframes do-or-die-pulse { 0% { box-shadow: 0 0 20px 5px #ff4757; } 50% { box-shadow: 0 0 30px 10px #ff4757; } 100% { box-shadow: 0 0 20px 5px #ff4757; } }
        @keyframes banner-slide-in { from { opacity: 0; transform: translateY(-100%); } to { opacity: 1; transform: translateY(0); } }

        /* Main Header */
       .main-header { 
            padding: clamp(0.25rem, 1.5vh, 0.5rem) clamp(0.25rem, 1.5vw, 1rem); 
            display: flex; 
            align-items: stretch; 
            box-shadow: 0 4px 20px rgba(0,0,0,0.5); 
            border-bottom: 2px solid #ffd700; 
            flex-wrap: nowrap; 
            gap: clamp(5px, 1.5vw, 10px);
        }
        .team-name { 
            margin: 0; 
            font-size: clamp(0.7rem, 2vw, 1.2rem); 
            font-weight: bold; 
            text-shadow: 0 2px 4px rgba(0,0,0,0.8);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .team-score { font-size: clamp(1.5rem, 4.5vw, 3rem); font-weight: bold; text-shadow: 0 3px 6px rgba(0,0,0,0.8);    }
        .timer-panel-header { background: rgba(255, 255, 255, 0.1); border-left: 1px solid rgba(255, 255, 255, 0.2); border-right: 1px solid rgba(255, 255, 255, 0.2); display: flex; flex-direction: column; align-items: center; justify-content: center;  }
        .match-info-banner { background: rgba(0,0,0,0.5); color: white; padding: 0.2rem 0.8rem; border-radius: 20px; font-size: clamp(0.6rem, 1.3vw, 0.9rem); font-weight: bold; margin-bottom: 0.25rem; }
        .main-timer { font-size: clamp(1.2rem, 3vw, 2.2rem); font-weight: bold; color: #fff; text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
        .timeout-indicator { position: absolute; bottom: -35px; background: #ff4757; color: white; padding: 0.4rem 0.8rem; border-radius: 8px; font-size: 0.9rem; font-weight: bold; animation: pulse 1s infinite; z-index: 10; }
        .raid-progress-bar-container { width: 100%; height: 5px; background: rgba(0,0,0,0.3); border-radius: 3px; margin-top: 6px; overflow: hidden; }
        .raid-progress-bar { width: 100%; height: 100%; background: #ff4757; transition: width 0.1s linear; border-radius: 3px; }
        
        .raid-info-banner {
            position: absolute;
            top: calc(100% + 5px);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 0 0 10px 10px;
            font-size: clamp(0.8rem, 2vw, 1.1rem);
            font-weight: bold;
            text-transform: uppercase;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
            animation: banner-slide-in 0.3s ease-out;
            max-width: 40%;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .raid-info-banner.left { left: 1rem; }
        .raid-info-banner.right { right: 1rem; }

        .raid-timer-box.do-or-die { border-color: #ff4757; animation: do-or-die-pulse 1.5s infinite; }
        .raid-timer-box { position: fixed; left: clamp(1rem, 3vw, 2rem); bottom: clamp(5rem, 12vh, 6rem); width: clamp(60px, 15vw, 100px); height: clamp(60px, 15vw, 100px); font-size: clamp(1.5rem, 6vw, 3rem); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: white; text-shadow: 0 2px 4px rgba(0,0,0,0.7); border: 4px solid; backdrop-filter: blur(8px); z-index: 100; transition: all 0.3s ease; }
        
        .raid-line-container { position: absolute; top: 0; bottom: 0; width: 6px; background-color: rgba(0, 0, 0, 0.4); }
        .raid-line-container.left { left: 0; }
        .raid-line-container.right { right: 0; }
        .raid-line-fill { position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(to top, #ff4757, #ffd700); transition: height 1s linear; }

        .viewer-glass-panel { background: rgba(255, 255, 255, 0.05); backdrop-filter: blur(10px); border: 1px solid rgba(255, 255, 255, 0.1); box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37); padding: clamp(0.25rem, 1.5vh, 0.75rem) clamp(0.5rem, 1.5vw, 1rem); flex: 1; display: flex; align-items: center; }
        .modal-backdrop { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); display: flex; justify-content: center; align-items: center; z-index: 1000; }
        .modal-content { background: #1f283e; color: white; padding: 1.5rem; border-radius: 15px; width: 90%; border: 1px solid #4a5568; display: flex; flex-direction: column; max-height: 85vh; }
        .modal-content.player-list-modal { max-width: 1100px; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #4a5568; padding-bottom: 1rem; flex-shrink: 0; }
        .modal-header h2 { margin: 0; font-size: 1.5rem; }
        .modal-body { overflow-y: auto; flex-grow: 1; margin-top: 1rem; }
        .close-button { background: none; border: none; color: white; cursor: pointer; }

        .breakdown-container.desktop { display: flex; gap: 1.5rem; }
        .breakdown-tabs { display: flex; margin-bottom: 1rem; }
        .tab-button { flex: 1; background: transparent; color: #fff; border: none; border-bottom: 2px solid #4a5568; padding: 0.75rem 0.5rem; cursor: pointer; font-size: 1rem; transition: all 0.2s ease; }
        .tab-button.active { border-bottom-width: 3px; font-weight: bold; }
        .team-breakdown-card { background: rgba(0, 0, 0, 0.2); border-radius: 10px; overflow: hidden; width: 100%; }
        .breakdown-header { display: flex; align-items: center; padding: 0.75rem 1rem; gap: 0.75rem; }
        .breakdown-header h3 { margin: 0; flex-grow: 1; font-size: 1.1rem; }
        .breakdown-total { font-size: 1.5rem; font-weight: bold; }
        .breakdown-list { padding: 1rem; }
        .breakdown-item { display: flex; justify-content: space-between; padding: 0.6rem 0; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
        .breakdown-item:last-child { border-bottom: none; }
        .breakdown-item span:last-child { font-weight: bold; }

        .player-list-container { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .player-list-team-card { background: rgba(0, 0, 0, 0.2); border-radius: 10px; overflow: hidden; }
        .player-list-items { padding: 1rem; }
        .player-list-header, .player-list-item { display: grid; grid-template-columns: 40px 1fr 60px 80px 60px; gap: 1rem; padding: 0.6rem 0; align-items: center; text-align: center; }
        .player-list-header { font-weight: bold; color: #9ca3af; border-bottom: 1px solid rgba(255, 255, 255, 0.2); }
        .player-list-item { border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
        .player-list-item:last-child { border-bottom: none; }
        
        .fixed-buttons-container { position: fixed; bottom: 20px; right: 20px; display: flex; flex-direction: column; gap: 10px; z-index: 100; align-items: flex-end; }
        .fixed-button { background: rgba(0, 0, 0, 0.7); color: white; border: 1px solid rgba(255, 255, 255, 0.4); border-radius: 30px; width: auto; height: auto; padding: 8px 16px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 0.9rem; font-weight: 600; box-shadow: 0 4px 15px rgba(0,0,0,0.5); transition: all 0.2s ease; backdrop-filter: blur(8px); }
        .fixed-button:hover { transform: scale(1.05); background: rgba(30,30,30,0.8); border-color: #ffd700; }
        .fixed-button span { margin-top: 2px; }

        /* Responsive */
        @media (max-width: 900px) {
          .player-list-container { grid-template-columns: 1fr; }
        }
        @media (max-width: 768px) {
          .raid-timer-box { bottom: 20px; left: 1rem; }
        }
        @media (max-width: 600px) {
          .modal-content { padding: 1rem; }
          .modal-header h2 { font-size: 1.25rem; }
          .player-list-header, .player-list-item { grid-template-columns: 25px 1fr 40px 50px 50px; gap: 0.5rem; font-size: 0.8rem; }
          .raid-info-banner.left { left: 0.5rem; }
          .raid-info-banner.right { right: 0.5rem; }
          .fixed-buttons-container { right: 10px; bottom: 10px; }
          .fixed-button { padding: 6px 12px; font-size: 0.8rem; }
          
          /* UPDATED: Styles for the stacked, centered mobile header */
          .main-header {
            flex-direction: column;
            gap: 8px;
            padding: 8px;
          }
          .main-header .viewer-glass-panel {
            flex: 1;
            width: 100%;
          }
          .timer-panel-header {
            border-left: none;
            border-right: none;
            border-radius: 8px !important;
            padding: 4px 8px;
          }
          .mobile-team-panel {
            padding: 8px;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 4px;
            border-radius: 12px !important;
          }
          .mobile-team-panel .team-name {
            font-size: 0.8rem;
            text-align: center;
          }
           .mobile-team-panel .team-score {
            font-size: 1.5rem;
            margin: 4px 0;
          }
        }
      `}</style>
    </div>
)};

const FullAdminMode = ({ 
    teams, gameState, backgroundUrl, setBackgroundUrl, backgroundType, setBackgroundType, setTeams, setGameState, 
    updateTeamName, updateTeamColor, updatePoints, updatePlayers, takeTimeout, updateReviews,
    toggleMainTimer, toggleRiderTimer, resetRiderTimer,
    switchRaidingTeam, endTimeout, setMode, resetMatch, formatTime, toggleDoOrDieRaid,
    addPlayer, removePlayer, updatePlayerDetails, updatePlayerRaidPoints
}) => {
    const pointControls = [
      { key: 'bonus', label: 'Bonus', value: 1 },
      { key: 'tackle', label: 'Tackle', value: 1 },
      { key: 'allOut', label: 'All-Out', value: 2 },
      { key: 'technical', label: 'Technical', value: 1 }
    ];

    const modernInputStyle = {
      width: '100%', padding: '0.75rem', borderRadius: '8px',
      border: '1px solid rgba(255, 255, 255, 0.2)', background: 'rgba(0, 0, 0, 0.3)',
      color: 'white', fontSize: '1rem', transition: 'all 0.2s ease', marginTop: '0.5rem',
    };

    const handleRaiderSelect = (teamId, playerIndex) => {
        if (playerIndex === "-1") {
            setGameState(prev => ({ ...prev, currentRaider: null }));
            return;
        }
        const player = teams[teamId].players[playerIndex];
        setGameState(prev => ({
            ...prev,
            currentRaider: { teamId, playerIndex, name: player.name }
        }));
    };
    
    return (
    <div className="admin-container">
        <div className="admin-header">
            <h1 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Shield /> ADMIN PANEL</h1>
            <div style={{ display: 'flex', gap: '1rem' }}>
                <button onClick={() => setMode('viewer')} className="admin-button viewer-button"><Eye /> Viewer Mode</button>
                <button onClick={resetMatch} className="admin-button reset-button"><RotateCcw /> Reset Match</button>
            </div>
        </div>
        
        <div className="glass-panel">
            <h3>Background Settings</h3>
            <div className="background-type-selector">
                <label><input type="radio" name="bg-type" value="gradient" checked={backgroundType === 'gradient'} onChange={(e) => setBackgroundType(e.target.value)} /> Gradient</label>
                <label><input type="radio" name="bg-type" value="image" checked={backgroundType === 'image'} onChange={(e) => setBackgroundType(e.target.value)} /> Image</label>
                <label><input type="radio" name="bg-type" value="video" checked={backgroundType === 'video'} onChange={(e) => setBackgroundType(e.target.value)} /> Video</label>
            </div>
            {backgroundType !== 'gradient' && (
              <input type="text" value={backgroundUrl} onChange={(e) => setBackgroundUrl(e.target.value)} placeholder={`Enter ${backgroundType} URL...`} style={modernInputStyle}/>
            )}
        </div>
        
        <div className="team-panels-grid">
            {['team1', 'team2'].map(teamId => (
                <div key={teamId} className="team-panel glass-panel">
                    <h2 style={{ marginTop: 0 }}><TeamLogo team={teams[teamId]} /> {teams[teamId].name}</h2>
                    <div className="form-group">
                        <label>Team Name:</label>
                        <input type="text" value={teams[teamId].name} onChange={(e) => updateTeamName(teamId, e.target.value)} style={modernInputStyle}/>
                    </div>
                    <div className="form-group">
                        <label>Team Color:</label>
                        <input type="color" value={teams[teamId].color} onChange={(e) => updateTeamColor(teamId, e.target.value)} style={{ ...modernInputStyle, padding: '0.2rem', height: '45px' }}/>
                    </div>
                    <div className="form-group">
                        <label>Logo (emoji fallback):</label>
                        <input type="text" value={teams[teamId].logo} onChange={(e) => setTeams(prev => ({...prev, [teamId]: {...prev[teamId], logo: e.target.value}}))} style={modernInputStyle}/>
                    </div>
                    <div className="form-group">
                        <label>Logo Image URL:</label>
                        <input type="text" value={teams[teamId].logoUrl} onChange={(e) => setTeams(prev => ({...prev, [teamId]: {...prev[teamId], logoUrl: e.target.value}}))} placeholder="https://example.com/logo.png" style={modernInputStyle}/>
                    </div>
                    
                    <div className="section-divider"><strong>Score: {calculateTotalScore(teams[teamId])}</strong></div>
                    <div className="point-controls">
                        {pointControls.map(pc => (
                            <div key={pc.key} className="point-control-item">
                                <span>{pc.label} (+{pc.value}): <strong>{teams[teamId].points[pc.key]}</strong></span>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button onClick={() => updatePoints(teamId, pc.key, -pc.value)} className="admin-button small-button red-button"><Minus size={16} /></button>
                                    <button onClick={() => updatePoints(teamId, pc.key, pc.value)} className="admin-button small-button green-button"><Plus size={16} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="section-divider">
                        <label style={{ display: 'block', color: '#9ca3af' }}>Current Raider:</label>
                        <select
                            onChange={(e) => handleRaiderSelect(teamId, e.target.value)}
                            value={gameState.currentRaider?.teamId === teamId ? gameState.currentRaider.playerIndex : "-1"}
                            style={{ ...modernInputStyle, marginTop: 0 }}
                        >
                            <option value="-1">-- Select Raider --</option>
                            {teams[teamId].players.map((p, index) => (
                                p.status === 'Playing' && <option key={index} value={index}>{p.jersey} - {p.name}</option>
                            ))}
                        </select>
                    </div>

                     <div className="section-divider">
                        <strong><Users /> Manage Players</strong>
                        <div className="player-management-list">
                            {teams[teamId].players.map((player, index) => (
                                <div key={index} className="player-management-item glass-panel">
                                    <div className="player-details-grid">
                                        <input type="number" value={player.jersey} onChange={(e) => updatePlayerDetails(teamId, index, 'jersey', e.target.value)} placeholder="J#" style={{ ...modernInputStyle, marginTop: 0 }}/>
                                        <input type="text" value={player.name} onChange={(e) => updatePlayerDetails(teamId, index, 'name', e.target.value)} placeholder="Name" style={{ ...modernInputStyle, marginTop: 0 }}/>
                                        <select value={player.type} onChange={(e) => updatePlayerDetails(teamId, index, 'type', e.target.value)} style={{ ...modernInputStyle, marginTop: 0 }}>
                                            <option value="Raider">Raider</option>
                                            <option value="Defender">Defender</option>
                                            <option value="All-Rounder">All-Rounder</option>
                                        </select>
                                        <select value={player.status} onChange={(e) => updatePlayerDetails(teamId, index, 'status', e.target.value)} style={{ ...modernInputStyle, marginTop: 0 }}>
                                            <option value="Playing">Playing</option>
                                            <option value="Substitute">Substitute</option>
                                        </select>
                                    </div>
                                    <div className="player-point-controls">
                                        <span>Raid Points: <strong>{player.points.raid}</strong></span>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button onClick={() => updatePlayerRaidPoints(teamId, index, -1)} className="admin-button small-button red-button"><Minus size={16}/></button>
                                            <button onClick={() => updatePlayerRaidPoints(teamId, index, 1)} className="admin-button small-button green-button"><Plus size={16}/></button>
                                        </div>
                                         <button onClick={() => removePlayer(teamId, index)} className="admin-button small-button red-button"><X size={16} /></button>
                                    </div>
                                </div>
                            ))}
                            <button onClick={() => addPlayer(teamId)} className="admin-button" style={{width: '100%', marginTop: '1rem'}}>
                                <Plus /> Add Player
                            </button>
                        </div>
                    </div>
                    
                    <div className="section-divider">
                        <strong>Players on Mat: {teams[teamId].playersRemaining}/7</strong>
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                            <button onClick={() => updatePlayers(teamId, -1)} className="admin-button red-button"><Minus/> Player</button>
                            <button onClick={() => updatePlayers(teamId, 1)} className="admin-button green-button"><Plus/> Player</button>
                        </div>
                    </div>
                    
                    <div className="section-divider">
                        <strong>Timeouts Left: {teams[teamId].timeouts}</strong>
                        <div style={{ marginTop: '0.5rem' }}>
                           <button onClick={() => takeTimeout(teamId)} className="admin-button" disabled={teams[teamId].timeouts === 0 || gameState.isTimeout}>
                                Take Timeout
                           </button>
                        </div>
                    </div>
                </div>
            ))}
        </div>
        
        <div className="glass-panel">
            <h2 style={{ marginTop: 0 }}><Clock /> Game Controls</h2>
            <div className="game-controls-grid">
                <div>
                    <strong>Main Timer: {formatTime(gameState.mainTimer)}</strong>
                    <div className="button-group">
                        <button onClick={toggleMainTimer} className="admin-button">{gameState.isMainTimerRunning ? <Pause /> : <Play />}</button>
                        <button onClick={() => setGameState(prev => ({ ...prev, mainTimer: 20 * 60 }))} className="admin-button">Reset</button>
                    </div>
                </div>
                <div>
                    <strong>Raid Timer: {gameState.riderTimer}s</strong>
                    <div className="button-group">
                        <button onClick={toggleRiderTimer} className="admin-button">{gameState.isRiderTimerRunning ? <Pause /> : <Play />}</button>
                        <button onClick={resetRiderTimer} className="admin-button">Reset</button>
                    </div>
                </div>
                <div>
                    <strong>Raiding Team: {teams[gameState.raidingTeam].name}</strong>
                    <div style={{ marginTop: '0.5rem' }}><button onClick={switchRaidingTeam} className="admin-button">Switch & Start Raid</button></div>
                </div>
                 <div>
                    <strong>Special Raids</strong>
                    <div style={{ marginTop: '0.5rem' }}>
                      <button onClick={toggleDoOrDieRaid} className={`admin-button ${gameState.isDoOrDieRaid ? 'red-button' : ''}`}>
                        Do or Die Raid
                      </button>
                    </div>
                </div>
                <div>
                    <strong>Game Half: {gameState.half === 1 ? '1st' : '2nd'}</strong>
                    <div style={{ marginTop: '0.5rem' }}>
                      <button onClick={() => setGameState(prev => ({ ...prev, half: prev.half === 1 ? 2 : 1 }))} className="admin-button">
                        Change Half
                      </button>
                    </div>
                </div>
                <div className="form-group" style={{marginBottom: 0}}>
                    <strong style={{display: 'block', marginBottom: '0.5rem'}}>Match Number</strong>
                    <input type="number" value={gameState.matchNumber} onChange={(e) => setGameState(prev => ({ ...prev, matchNumber: parseInt(e.target.value, 10) || 1 }))} style={{...modernInputStyle, marginTop: 0}} />
                </div>
            </div>
            {gameState.isTimeout && (
                <div className="timeout-banner">
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>🚨 TIMEOUT - {teams[gameState.timeoutTeam]?.name} 🚨</div>
                    <button onClick={endTimeout} className="admin-button green-button" style={{ marginTop: '1rem' }}>End Timeout</button>
                </div>
            )}
        </div>

        <style jsx>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .admin-container {
            position: absolute; top: 0; left: 0; width: 100%; min-height: 100vh;
            box-sizing: border-box; background: radial-gradient(circle, rgba(31,41,55,1) 0%, rgba(17,24,39,1) 100%);
            padding: 2rem; font-family: 'Segoe UI', 'Roboto', sans-serif; color: #e5e7eb;
            overflow-y: auto; animation: fadeIn 0.5s ease-in-out;
          }
          .glass-panel {
            background: rgba(255, 255, 255, 0.05); backdrop-filter: blur(10px);
            border-radius: 16px; border: 1px solid rgba(255, 255, 255, 0.1);
            padding: 2rem; margin-bottom: 2rem; box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
          }
          .admin-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
          .admin-header h1 { font-size: 2rem; text-shadow: 0 0 10px rgba(135, 206, 235, 0.5); }
          .team-panels-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
          .team-panel h2 { display: flex; align-items: center; gap: 0.75rem; font-size: 1.5rem; margin-bottom: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 1rem;}
          
          .form-group { margin-bottom: 1.25rem; }
          .form-group label { display: block; margin-bottom: 0.5rem; font-size: 0.9rem; color: #9ca3af; }
          
          .background-type-selector { display: flex; gap: 1.5rem; margin-bottom: 1rem; flex-wrap: wrap; }
          
          .section-divider { margin: 1.5rem 0; padding-top: 1.5rem; border-top: 1px solid rgba(255,255,255,0.1); }
          .point-controls { display: flex; flex-direction: column; gap: 0.75rem; }
          .point-control-item { display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.2); padding: 0.75rem; border-radius: 8px; }
          
          .player-management-list { display: flex; flex-direction: column; gap: 1rem; }
          .player-management-item { padding: 1rem !important; }
          .player-details-grid { display: grid; grid-template-columns: 70px 1fr auto auto; gap: 1rem; align-items: center; margin-bottom: 1rem; }
          .player-point-controls { display: flex; justify-content: space-between; align-items: center; }

          .game-controls-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 2rem; align-items: end;}
          .button-group { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
          
          .timeout-banner { margin-top: 2rem; padding: 1.5rem; background: linear-gradient(135deg, rgba(231, 76, 60, 0.3), rgba(192, 57, 43, 0.3)); border: 1px solid #e74c3c; border-radius: 10px; text-align: center; }
          
          .admin-button { background: rgba(255, 255, 255, 0.1); color: white; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; padding: 0.75rem 1.25rem; font-weight: 600; cursor: pointer; font-size: 0.9rem; display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.2s ease; backdrop-filter: blur(5px); }
          .admin-button:hover { background: rgba(255, 255, 255, 0.2); border-color: rgba(255, 255, 255, 0.5); transform: translateY(-2px); }
          .admin-button:disabled { cursor: not-allowed; opacity: 0.5; }
          .admin-button.small-button { padding: 0.4rem 0.8rem; }
          .admin-button.red-button { background-color: rgba(192, 57, 43, 0.5); border-color: rgba(192, 57, 43, 1); }
          .admin-button.green-button { background-color: rgba(39, 174, 96, 0.5); border-color: rgba(39, 174, 96, 1); }
          .admin-button.viewer-button { background-color: rgba(52, 152, 219, 0.5); border-color: #3498db; }
          .admin-button.reset-button { background-color: rgba(231, 76, 60, 0.5); border-color: #e74c3c; }

          @media (max-width: 900px) { .team-panels-grid { grid-template-columns: 1fr; } }
          @media (max-width: 768px) { .admin-container { padding: 1.5rem; } .glass-panel { padding: 1.5rem; } }
          @media (max-width: 600px) { 
            .admin-container { padding: 1rem; } 
            .admin-header { flex-direction: column; align-items: flex-start; }
            .background-type-selector { flex-direction: column; align-items: flex-start; gap: 0.75rem; }
            .player-details-grid {
              grid-template-columns: 1fr;
              gap: 0.5rem;
            }
             .player-point-controls {
              flex-direction: column;
              align-items: flex-start;
              gap: 0.75rem;
            }
            .player-point-controls > button {
                align-self: flex-end;
            }
          }
        `}</style>
    </div>
    );
};


const KabaddiScoreboard = () => {
  const [mode, setMode] = useState('viewer');
  const [backgroundUrl, setBackgroundUrl] = useState('');
  const [backgroundType, setBackgroundType] = useState('gradient');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showBreakdownModal, setShowBreakdownModal] = useState(false);
  const [showPlayerListModal, setShowPlayerListModal] = useState(false);

  const createInitialPlayers = (count) => Array.from({ length: count }, (_, i) => ({
      id: Date.now() + i, name: `Player ${i + 1}`, jersey: i + 1, type: 'Raider', 
      status: 'Playing', points: { raid: 0 }
  }));
  
  const initialTeamState = {
    team1: { 
      name: 'TAMIL THALAIVAS', logo: '🔥', 
      logoUrl: 'https://image2url.com/images/1756579686537-fcb54896-ca88-4e50-a710-3a2742ad3f20.gif',
      points: { bonus: 0, tackle: 0, allOut: 0, technical: 0 },
      playersRemaining: 7, timeouts: 2, reviews: 2, color: '#e74c3c',
      players: createInitialPlayers(7),
    },
    team2: { 
      name: 'PUNERI PALTAN', logo: '⚡', 
      logoUrl: 'https://image2url.com/images/1756579721514-29903ef3-b7b9-4390-8626-462c44df831a.png',
      points: { bonus: 0, tackle: 0, allOut: 0, technical: 0 },
      playersRemaining: 7, timeouts: 2, reviews: 2, color: '#27ae60',
      players: createInitialPlayers(7),
    }
  };

  const [teams, setTeams] = useState(initialTeamState);
  
  const [gameState, setGameState] = useState({
    matchNumber: 1, half: 1, mainTimer: 20 * 60, isMainTimerRunning: false,
    riderTimer: 30, isRiderTimerRunning: false, raidingTeam: 'team1',
    isTimeout: false, timeoutTeam: null,
    isDoOrDieRaid: false, currentRaider: null,
  });

  const mainTimerRef = useRef(null);
  const riderTimerRef = useRef(null);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (gameState.isMainTimerRunning && gameState.mainTimer > 0) {
      mainTimerRef.current = setInterval(() => {
        setGameState(prev => ({ ...prev, mainTimer: Math.max(0, prev.mainTimer - 1) }));
      }, 1000);
    } else { clearInterval(mainTimerRef.current); }
    return () => clearInterval(mainTimerRef.current);
  }, [gameState.isMainTimerRunning, gameState.mainTimer]);

  useEffect(() => {
    if (gameState.isRiderTimerRunning && gameState.riderTimer > 0) {
      riderTimerRef.current = setInterval(() => {
        setGameState(prev => ({ ...prev, riderTimer: Math.max(0, prev.riderTimer - 1) }));
      }, 1000);
    } else if (gameState.riderTimer === 0) {
        setGameState(prev => ({...prev, isRiderTimerRunning: false, isDoOrDieRaid: false, currentRaider: null}));
    }
    return () => clearInterval(riderTimerRef.current);
  }, [gameState.isRiderTimerRunning, gameState.riderTimer]);

  const formatTime = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);
  
  const toggleFullScreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => alert(`Error: ${err.message}`));
    } else { document.exitFullscreen(); }
  }, []);

  const toggleMainTimer = useCallback(() => setGameState(prev => ({ ...prev, isMainTimerRunning: !prev.isMainTimerRunning })), []);
  const toggleRiderTimer = useCallback(() => setGameState(prev => ({ ...prev, isRiderTimerRunning: !prev.isRiderTimerRunning })), []);
  const resetRiderTimer = useCallback(() => setGameState(prev => ({ ...prev, riderTimer: 30, isRiderTimerRunning: false, isDoOrDieRaid: false, currentRaider: null })), []);
  const toggleDoOrDieRaid = useCallback(() => setGameState(prev => ({ ...prev, isDoOrDieRaid: !prev.isDoOrDieRaid })), []);

  const switchRaidingTeam = useCallback(() => {
    setGameState(prev => ({
      ...prev, raidingTeam: prev.raidingTeam === 'team1' ? 'team2' : 'team1',
      riderTimer: 30, isRiderTimerRunning: prev.isMainTimerRunning, isDoOrDieRaid: false, currentRaider: null,
    }));
  }, []);
  
  const updatePoints = useCallback((team, pointType, value) => {
    setTeams(prev => ({
      ...prev, [team]: { ...prev[team], points: { ...prev[team].points, [pointType]: Math.max(0, prev[team].points[pointType] + value) }}
    }));
  }, []);

  const updatePlayers = useCallback((team, change) => {
    setTeams(prev => ({
      ...prev, [team]: { ...prev[team], playersRemaining: Math.max(0, Math.min(7, prev[team].playersRemaining + change)) }
    }));
  }, []);

  const takeTimeout = useCallback((teamId) => {
    if (teams[teamId].timeouts > 0 && !gameState.isTimeout) {
      setTeams(prev => ({ ...prev, [teamId]: { ...prev[teamId], timeouts: prev[teamId].timeouts - 1 } }));
      setGameState(prev => ({ ...prev, isTimeout: true, timeoutTeam: teamId, isMainTimerRunning: false, isRiderTimerRunning: false }));
    }
  }, [teams, gameState.isTimeout]);

  const updateReviews = useCallback((team, change) => {
    setTeams(prev => ({
      ...prev, [team]: { ...prev[team], reviews: Math.max(0, prev[team].reviews + change) }
    }));
  }, []);

  const endTimeout = useCallback(() => setGameState(prev => ({ ...prev, isTimeout: false, timeoutTeam: null })), []);

  const resetMatch = useCallback(() => {
    setTeams(initialTeamState);
    setBackgroundUrl('');
    setBackgroundType('gradient');
    setGameState({
      matchNumber: 1, half: 1, mainTimer: 20 * 60, isMainTimerRunning: false,
      riderTimer: 30, isRiderTimerRunning: false, raidingTeam: 'team1', isTimeout: false,
      timeoutTeam: null, isDoOrDieRaid: false, currentRaider: null,
    });
  }, [initialTeamState]);

  const updateTeamName = useCallback((team, name) => {
    setTeams(prev => ({ ...prev, [team]: { ...prev[team], name: name.toUpperCase() } }));
  }, []);
  const updateTeamColor = useCallback((team, color) => {
    setTeams(prev => ({ ...prev, [team]: { ...prev[team], color } }));
  }, []);

  // Player Management Callbacks
  const addPlayer = useCallback((teamId) => {
    setTeams(prev => {
      const team = prev[teamId];
      const newPlayer = { id: Date.now(), name: 'New Player', jersey: 0, type: 'Raider', status: 'Substitute', points: { raid: 0 } };
      return { ...prev, [teamId]: { ...team, players: [...team.players, newPlayer] } };
    });
  }, []);

  const removePlayer = useCallback((teamId, playerIndex) => {
    setTeams(prev => {
      const team = prev[teamId];
      const updatedPlayers = team.players.filter((_, index) => index !== playerIndex);
      return { ...prev, [teamId]: { ...team, players: updatedPlayers } };
    });
  }, []);

  const updatePlayerDetails = useCallback((teamId, playerIndex, field, value) => {
    setTeams(prev => {
      const newTeams = { ...prev };
      const updatedPlayers = [...newTeams[teamId].players];
      updatedPlayers[playerIndex] = { ...updatedPlayers[playerIndex], [field]: value };
      newTeams[teamId] = { ...newTeams[teamId], players: updatedPlayers };
      return newTeams;
    });
  }, []);

  const updatePlayerRaidPoints = useCallback((teamId, playerIndex, value) => {
    setTeams(prev => ({
        ...prev,
        [teamId]: {
            ...prev[teamId],
            players: prev[teamId].players.map((player, index) => 
                index === playerIndex 
                ? { ...player, points: { ...player.points, raid: Math.max(0, (player.points.raid || 0) + value) } } 
                : player
            )
        }
    }));
  }, []);

  const viewerProps = { teams, gameState, backgroundUrl, backgroundType, isFullscreen, showBreakdownModal, setShowBreakdownModal, showPlayerListModal, setShowPlayerListModal, toggleFullScreen, setMode, formatTime };
  const adminProps = { teams, gameState, backgroundUrl, setBackgroundUrl, backgroundType, setBackgroundType, setTeams, setGameState, updateTeamName, updateTeamColor, updatePoints, updatePlayers, takeTimeout, updateReviews, toggleMainTimer, toggleRiderTimer, resetRiderTimer, switchRaidingTeam, endTimeout, setMode, resetMatch, formatTime, toggleDoOrDieRaid, addPlayer, removePlayer, updatePlayerDetails, updatePlayerRaidPoints };

  return mode === 'viewer' ? <ViewerMode {...viewerProps} /> : <FullAdminMode {...adminProps} />;
};

export default KabaddiScoreboard;

