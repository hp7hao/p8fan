import React, { createContext, useContext, useEffect, useRef } from 'react';
import { useGamepadNavigation } from '../hooks/useGamepadNavigation';

const GamepadNavigationContext = createContext();

export const useGamepadNavigationContext = () => {
  const context = useContext(GamepadNavigationContext);
  if (!context) {
    throw new Error('useGamepadNavigationContext must be used within a GamepadNavigationProvider');
  }
  return context;
};

export const GamepadNavigationProvider = ({ children }) => {
  const {
    isConnected,
    gamepads,
    gamepadState,
    navigationState,
    setFocusableElements,
    focusElement,
    navigateToNext,
    navigateToPrevious,
    config,
    activeComponents,
    addActiveComponent,
    removeActiveComponent,
    clearActiveComponents
  } = useGamepadNavigation();

  const globalFocusableElements = useRef([]);
  const currentSection = useRef('main');

  // Register focusable elements for a specific section
  const registerFocusableElements = (section, elements) => {
    if (section === currentSection.current) {
      globalFocusableElements.current = elements;
      setFocusableElements(elements);
    }
  };

  // Switch to a different navigation section
  const switchSection = (section, elements = []) => {
    currentSection.current = section;
    globalFocusableElements.current = elements;
    setFocusableElements(elements);
    
    // Focus first element in new section
    if (elements.length > 0) {
      focusElement(0);
    }
  };

  // Handle global gamepad events
  useEffect(() => {
    const handleGamepadBack = () => {
      // Emit event for components to handle back action
      window.dispatchEvent(new CustomEvent('gamepadGlobalBack', {
        detail: { section: currentSection.current }
      }));
    };

    const handleGamepadMenu = () => {
      // Emit event for components to handle menu action
      window.dispatchEvent(new CustomEvent('gamepadGlobalMenu', {
        detail: { section: currentSection.current }
      }));
    };

    window.addEventListener('gamepadBack', handleGamepadBack);
    window.addEventListener('gamepadMenu', handleGamepadMenu);

    return () => {
      window.removeEventListener('gamepadBack', handleGamepadBack);
      window.removeEventListener('gamepadMenu', handleGamepadMenu);
    };
  }, []);

  const contextValue = {
    // Gamepad state
    isConnected,
    gamepads,
    gamepadState,
    
    // Navigation state
    navigationState,
    currentSection: currentSection.current,
    
    // Navigation functions
    setFocusableElements,
    focusElement,
    navigateToNext,
    navigateToPrevious,
    registerFocusableElements,
    switchSection,
    
    // Active components management
    activeComponents,
    addActiveComponent,
    removeActiveComponent,
    clearActiveComponents,
    
    // Configuration
    config
  };

  return (
    <GamepadNavigationContext.Provider value={contextValue}>
      {children}
    </GamepadNavigationContext.Provider>
  );
}; 