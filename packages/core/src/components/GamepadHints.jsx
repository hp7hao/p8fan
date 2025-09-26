import { useState, useEffect } from 'react';
import { useGamepadNavigationContext } from '../contexts/GamepadNavigationContext';
import styles from './GamepadHints.module.css';

const GamepadHints = ({ section = 'main', showHints = true }) => {
  const { isConnected, currentSection, config } = useGamepadNavigationContext();
  const [isVisible, setIsVisible] = useState(false);

  // Show hints when gamepad is connected and we're in the right section
  useEffect(() => {
    setIsVisible(isConnected && showHints && section === currentSection);
  }, [isConnected, showHints, section, currentSection]);

  if (!isVisible) {
    return null;
  }

  // Define hints based on section
  const getHintsForSection = (section) => {
    const baseHints = [
      { button: 'A', action: 'Select' },
      { button: 'B', action: 'Back' },
      { button: 'D-Pad', action: 'Navigate' },
    ];

    switch (section) {
      case 'main':
        return [
          ...baseHints,
          { button: 'X', action: 'Menu' },
          { button: 'Y', action: 'Options' },
        ];
      case 'game':
        return [
          ...baseHints,
          { button: 'X', action: 'Pause' },
          { button: 'Y', action: 'Fullscreen' },
          { button: 'LB/RB', action: 'Previous/Next' },
        ];
      case 'menu':
        return [
          ...baseHints,
          { button: 'X', action: 'Close' },
          { button: 'Y', action: 'Reset' },
        ];
      default:
        return baseHints;
    }
  };

  const hints = getHintsForSection(section);

  return (
    <div className={styles.gamepadHints}>
      {hints.map((hint, index) => (
        <div key={index} className={styles.gamepadHint}>
          <span className={styles.hintButton}>{hint.button}</span>
          <span className={styles.hintAction}>{hint.action}</span>
        </div>
      ))}
    </div>
  );
};

export default GamepadHints; 