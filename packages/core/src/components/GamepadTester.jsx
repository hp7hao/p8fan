import { useState, useEffect } from 'react';
import { useGamepad } from '../hooks';
import styles from './GamepadTester.module.css';

const GamepadTester = () => {
  const { isConnected, gamepadCount, gamepads, connectionEvents } = useGamepad();
  const [buttonStates, setButtonStates] = useState({});
  const [axisStates, setAxisStates] = useState({});
  const [isTestMode, setIsTestMode] = useState(false);

  // Poll for button and axis states when in test mode
  useEffect(() => {
    if (!isTestMode) return;

    const pollGamepadStates = () => {
      const gamepadList = navigator.getGamepads ? navigator.getGamepads() : [];
      const newButtonStates = {};
      const newAxisStates = {};

      gamepadList.forEach((gamepad, index) => {
        if (gamepad && gamepad.connected) {
          // Track button states
          newButtonStates[index] = gamepad.buttons.map((button, btnIndex) => ({
            pressed: button.pressed,
            value: button.value,
            index: btnIndex
          }));

          // Track axis states
          newAxisStates[index] = gamepad.axes.map((axis, axisIndex) => ({
            value: axis,
            index: axisIndex
          }));
        }
      });

      setButtonStates(newButtonStates);
      setAxisStates(newAxisStates);
    };

    const interval = setInterval(pollGamepadStates, 50); // 20 FPS
    return () => clearInterval(interval);
  }, [isTestMode]);

  const toggleTestMode = () => {
    setIsTestMode(!isTestMode);
    if (!isTestMode) {
      setButtonStates({});
      setAxisStates({});
    }
  };

  const formatAxisValue = (value) => {
    return value.toFixed(3);
  };

  const getButtonColor = (button) => {
    if (button.pressed) return '#4CAF50';
    if (button.value > 0) return '#FFC107';
    return '#E0E0E0';
  };

  const getAxisColor = (value) => {
    const intensity = Math.abs(value);
    if (intensity > 0.8) return '#F44336';
    if (intensity > 0.5) return '#FF9800';
    if (intensity > 0.1) return '#4CAF50';
    return '#E0E0E0';
  };

  return (
    <div className={styles.gamepadTester}>
      <div className={styles.header}>
        <h2>🎮 Gamepad Tester</h2>
        <button 
          className={`${styles.testButton} ${isTestMode ? styles.active : ''}`}
          onClick={toggleTestMode}
        >
          {isTestMode ? 'Stop Test' : 'Start Test'}
        </button>
      </div>

      <div className={styles.statusSection}>
        <div className={styles.statusItem}>
          <span className={styles.statusLabel}>Connected:</span>
          <span className={`${styles.statusValue} ${isConnected ? styles.connected : styles.disconnected}`}>
            {isConnected ? `${gamepadCount} controller${gamepadCount > 1 ? 's' : ''}` : 'None'}
          </span>
        </div>
      </div>

      {connectionEvents.length > 0 && (
        <div className={styles.eventsSection}>
          <h3>Connection Events</h3>
          <div className={styles.eventsList}>
            {connectionEvents.map((event, index) => (
              <div key={index} className={styles.eventItem}>
                <span className={styles.eventTime}>
                  {new Date(event.timestamp).toLocaleTimeString()}
                </span>
                <span className={`${styles.eventType} ${styles[event.type]}`}>
                  {event.type}
                </span>
                <span className={styles.eventCount}>({event.count})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {isConnected && (
        <div className={styles.controllersSection}>
          <h3>Controllers</h3>
          {gamepads.map((gamepad, index) => (
            <div key={index} className={styles.controllerCard}>
              <div className={styles.controllerHeader}>
                <h4>Controller {index + 1}</h4>
                <div className={styles.controllerInfo}>
                  <span>Index: {gamepad.index}</span>
                  <span>Mapping: {gamepad.mapping || 'none'}</span>
                </div>
              </div>
              
              <div className={styles.controllerName}>
                {gamepad.id}
              </div>

              {isTestMode && (
                <>
                  {/* Buttons */}
                  <div className={styles.buttonsSection}>
                    <h5>Buttons ({gamepad.buttons.length})</h5>
                    <div className={styles.buttonsGrid}>
                      {buttonStates[index]?.map((button, btnIndex) => (
                        <div 
                          key={btnIndex}
                          className={styles.buttonIndicator}
                          style={{ backgroundColor: getButtonColor(button) }}
                          title={`Button ${btnIndex}: ${button.pressed ? 'Pressed' : 'Released'} (${button.value.toFixed(2)})`}
                        >
                          {btnIndex}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Axes */}
                  <div className={styles.axesSection}>
                    <h5>Axes ({gamepad.axes.length})</h5>
                    <div className={styles.axesList}>
                      {axisStates[index]?.map((axis, axisIndex) => (
                        <div key={axisIndex} className={styles.axisIndicator}>
                          <span className={styles.axisLabel}>Axis {axisIndex}:</span>
                          <div className={styles.axisBar}>
                            <div 
                              className={styles.axisValue}
                              style={{ 
                                width: `${Math.abs(axis.value) * 100}%`,
                                backgroundColor: getAxisColor(axis.value),
                                marginLeft: axis.value < 0 ? `${50 + axis.value * 50}%` : '50%'
                              }}
                            />
                          </div>
                          <span className={styles.axisNumber}>
                            {formatAxisValue(axis.value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {!isConnected && (
        <div className={styles.noControllers}>
          <p>🎮 No controllers detected</p>
          <p>Connect a controller and it should appear here automatically.</p>
          <p>If you just connected one, try pressing any button to activate it.</p>
        </div>
      )}
    </div>
  );
};

export default GamepadTester; 