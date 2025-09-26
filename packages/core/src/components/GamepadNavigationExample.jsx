import React from 'react';
import { useFocusable } from '../hooks/useFocusable';
import { useGamepadNavigationContext } from '../contexts/GamepadNavigationContext';
import styles from './GamepadNavigationExample.module.css';

const GamepadNavigationExample = () => {
  const { isConnected, currentSection } = useGamepadNavigationContext();
  
  // Create focusable elements
  const button1Ref = useFocusable('main', { autoFocus: true });
  const button2Ref = useFocusable('main');
  const button3Ref = useFocusable('main');
  const card1Ref = useFocusable('main');
  const card2Ref = useFocusable('main');

  if (!isConnected) {
    return (
      <div className={styles.container}>
        <h2>Gamepad Navigation Example</h2>
        <p>Connect a gamepad to see this example in action!</p>
        <p>Use the left stick or D-pad to navigate between elements.</p>
        <p>Press A to select, B to go back.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h2>Gamepad Navigation Example</h2>
      <p>Current section: {currentSection}</p>
      <p>Connected gamepads: {isConnected ? 'Yes' : 'No'}</p>
      
      <div className={styles.buttonRow}>
        <button 
          ref={button1Ref.ref}
          className={styles.navButton}
          onClick={() => alert('Button 1 clicked!')}
        >
          Button 1 (Auto-focus)
        </button>
        
        <button 
          ref={button2Ref.ref}
          className={styles.navButton}
          onClick={() => alert('Button 2 clicked!')}
        >
          Button 2
        </button>
        
        <button 
          ref={button3Ref.ref}
          className={styles.navButton}
          onClick={() => alert('Button 3 clicked!')}
        >
          Button 3
        </button>
      </div>
      
      <div className={styles.cardRow}>
        <div 
          ref={card1Ref.ref}
          className={styles.navCard}
          onClick={() => alert('Card 1 clicked!')}
        >
          <h3>Card 1</h3>
          <p>This is a focusable card element.</p>
          <p>Use gamepad to navigate and press A to select.</p>
        </div>
        
        <div 
          ref={card2Ref.ref}
          className={styles.navCard}
          onClick={() => alert('Card 2 clicked!')}
        >
          <h3>Card 2</h3>
          <p>Another focusable card element.</p>
          <p>Try navigating between all elements!</p>
        </div>
      </div>
      
      <div className={styles.instructions}>
        <h3>Instructions:</h3>
        <ul>
          <li>Use left stick or D-pad to navigate</li>
          <li>Press A to select/click</li>
          <li>Press B to go back</li>
          <li>Press X for menu</li>
          <li>Press Y for options</li>
        </ul>
      </div>
    </div>
  );
};

export default GamepadNavigationExample; 