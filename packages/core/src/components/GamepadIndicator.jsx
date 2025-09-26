import { useGamepad } from '../hooks';
import { useState } from 'react';
import styles from './GamepadIndicator.module.css';

const GamepadIndicator = () => {
  const { isConnected, gamepadCount, gamepads, connectionEvents, lastConnectionCheck } = useGamepad();
  const [showDetails, setShowDetails] = useState(false);

  if (!isConnected) {
    return null;
  }

  const handleClick = () => {
    setShowDetails(!showDetails);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  return (
    <div className={styles.gamepadIndicatorContainer}>
      <div 
        className={styles.gamepadIndicator} 
        title={`${gamepadCount} gamepad${gamepadCount > 1 ? 's' : ''} connected`}
        onClick={handleClick}
        style={{ cursor: 'pointer' }}
      >
        <span className={styles.gamepadIcon}>🎮</span>
        {gamepadCount > 1 && <span className={styles.gamepadCount}>{gamepadCount}</span>}
        <div className={styles.gamepadStatusDot} style={{ backgroundColor: '#4CAF50' }}></div>
      </div>
      
      {showDetails && (
        <div className={styles.gamepadDetails}>
          <div className={styles.gamepadDetailsHeader}>
            <h4>Controller Status</h4>
            <button 
              className={styles.closeButton}
              onClick={() => setShowDetails(false)}
            >
              ×
            </button>
          </div>
          
          <div className={styles.gamepadDetailsContent}>
            <div className={styles.gamepadStat}>
              <strong>Connected:</strong> {gamepadCount}
            </div>
            
            <div className={styles.gamepadStat}>
              <strong>Last Check:</strong> {formatTime(lastConnectionCheck)}
            </div>
            
            {gamepads.length > 0 && (
              <div className={styles.gamepadList}>
                <strong>Controllers:</strong>
                {gamepads.map((gamepad, index) => (
                  <div key={index} className={styles.gamepadItem}>
                    <div className={styles.gamepadName}>
                      {gamepad.id || `Controller ${index + 1}`}
                    </div>
                    <div className={styles.gamepadInfo}>
                      Index: {gamepad.index} | 
                      Buttons: {gamepad.buttons.length} | 
                      Axes: {gamepad.axes.length}
                    </div>
                    <div className={styles.gamepadMapping}>
                      Mapping: {gamepad.mapping || 'none'}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {connectionEvents.length > 0 && (
              <div className={styles.connectionEvents}>
                <strong>Recent Events:</strong>
                {connectionEvents.map((event, index) => (
                  <div key={index} className={styles.connectionEvent}>
                    <span className={styles.eventTime}>{formatTime(event.timestamp)}</span>
                    <span className={`${styles.eventType} ${styles[event.type]}`}>
                      {event.type}
                    </span>
                    <span className={styles.eventCount}>({event.count})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GamepadIndicator; 