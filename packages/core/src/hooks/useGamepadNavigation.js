import { useState, useEffect, useRef, useCallback } from 'react';
import { useGamepad } from './useGamepad';
import { GAMEPAD_CONFIG, getNavigationDirection, shouldTriggerAction, getHighestPriorityComponentForButton } from '../config/gamepadConfig';

export const useGamepadNavigation = () => {
  const { isConnected, gamepads } = useGamepad();
  const [gamepadState, setGamepadState] = useState({});
  const [navigationState, setNavigationState] = useState({
    focusedElement: null,
    focusableElements: [],
    currentIndex: 0,
    isNavigating: false
  });
  
  // Track active components (overlays, modals, etc.)
  const [activeComponents, setActiveComponents] = useState([]);
  
  const lastNavigationTime = useRef(0);
  const buttonStates = useRef({});
  const axisStates = useRef({});
  const lastButtonPressTime = useRef({}); // Track when each button was last pressed

  // Poll gamepad state
  useEffect(() => {
    if (!isConnected) return;

    const pollGamepadState = () => {
      const gamepadList = navigator.getGamepads ? navigator.getGamepads() : [];
      const newGamepadState = {};

      gamepadList.forEach((gamepad, index) => {
        if (gamepad && gamepad.connected) {
          newGamepadState[index] = {
            buttons: gamepad.buttons.map(btn => ({
              pressed: btn.pressed,
              value: btn.value
            })),
            axes: gamepad.axes.map(axis => axis),
            id: gamepad.id,
            index: gamepad.index
          };
        }
      });

      setGamepadState(newGamepadState);
    };

    const interval = setInterval(pollGamepadState, 16); // ~60 FPS
    return () => clearInterval(interval);
  }, [isConnected]);

  // Handle button presses with priority system
  const handleButtonPress = useCallback((gamepadIndex, buttonIndex, pressed) => {
    const now = Date.now();
    const buttonKey = `${gamepadIndex}-${buttonIndex}`;
    
    // Find the button name for this button index
    const buttonName = Object.keys(GAMEPAD_CONFIG.buttons).find(
      key => GAMEPAD_CONFIG.buttons[key] === buttonIndex
    );

    // Log gamepad info for debugging
    if (buttonIndex === 0 && pressed) {
      const gamepad = gamepadState[gamepadIndex];
      if (gamepad) {
        console.log(`🎮 Gamepad detected: ${gamepad.id} (${gamepad.buttons.length} buttons)`);
        console.log(`🎮 All button mappings:`, GAMEPAD_CONFIG.buttons);
      }
    }

    if (!buttonName) {
      // Ignore unknown button indices completely - they're likely additional buttons on the gamepad
      return;
    }

    // Handle button release
    if (!pressed) {
      buttonStates.current[buttonKey] = false;
      
      // Emit button release event for all active components
      activeComponents.forEach(componentName => {
        window.dispatchEvent(new CustomEvent('gamepadComponentButtonRelease', {
          detail: { 
            componentName, 
            buttonName, 
            gamepadIndex, 
            buttonIndex, 
            timestamp: now 
          }
        }));
      });
      return;
    }

    // Handle button press
    // Prevent double-presses
    if (buttonStates.current[buttonKey]) {
      return;
    }

    buttonStates.current[buttonKey] = true;

    // Check for simultaneous START + SELECT press
    const startButtonKey = `${gamepadIndex}-${GAMEPAD_CONFIG.buttons.START}`;
    const selectButtonKey = `${gamepadIndex}-${GAMEPAD_CONFIG.buttons.SELECT}`;
    
    // Track when this button was pressed
    lastButtonPressTime.current[buttonKey] = now;
    
    if ((buttonName === 'START' && buttonStates.current[selectButtonKey]) ||
        (buttonName === 'SELECT' && buttonStates.current[startButtonKey])) {
      
      // Check if buttons were pressed within 200ms of each other
      const otherButtonKey = buttonName === 'START' ? selectButtonKey : startButtonKey;
      const otherButtonTime = lastButtonPressTime.current[otherButtonKey];
      
      if (otherButtonTime && (now - otherButtonTime) <= 200) {
        console.log('🎮 START + SELECT pressed simultaneously - closing overlay/modal');
        
        // Emit special event for simultaneous button press
        window.dispatchEvent(new CustomEvent('gamepadSimultaneousPress', {
          detail: { 
            buttons: ['START', 'SELECT'],
            gamepadIndex, 
            timestamp: now 
          }
        }));
        
        return;
      }
    }

    // Check if any high-priority components (overlays/modals) are active
    const hasHighPriorityComponent = activeComponents.includes('gameOverlay') || activeComponents.includes('modal');
    
    if (hasHighPriorityComponent) {
      // Only allow specific buttons for high-priority components
      const allowedButtons = ['A', 'B', 'START', 'SELECT'];
      
      if (!allowedButtons.includes(buttonName)) {
        console.log(`🎮 Button ${buttonIndex} (${buttonName}) blocked by high-priority component`);
        return;
      }
    }

    // Get the highest priority component that handles this button
    const priorityComponent = getHighestPriorityComponentForButton(buttonName, activeComponents);
    
    console.log(`🎮 Active components:`, activeComponents);
    console.log(`🎮 Priority component for ${buttonName}:`, priorityComponent);
    
    if (priorityComponent) {
      const { name: componentName, config } = priorityComponent;
      const action = config.actions[buttonName];
      
      console.log(`🎮 Button ${buttonIndex} (${buttonName}) -> ${componentName}.${action} on gamepad ${gamepadIndex}`);
      
      // Emit custom event for component-specific button press
      window.dispatchEvent(new CustomEvent('gamepadComponentButtonPress', {
        detail: { 
          componentName, 
          action, 
          buttonName, 
          gamepadIndex, 
          buttonIndex, 
          timestamp: now 
        }
      }));
    } else {
      console.log(`🎮 No priority component found for button ${buttonName}. Active components:`, activeComponents);
      // Only allow global actions if no high-priority components are active
      if (!hasHighPriorityComponent) {
        // Fallback to global actions
        const globalActions = GAMEPAD_CONFIG.globalActions;
        let action = null;

        // Check if this button triggers any global action
        for (const [actionName, globalButtonName] of Object.entries(globalActions)) {
          if (globalButtonName === buttonName) {
            action = actionName;
            break;
          }
        }

        if (action) {
          console.log(`🎮 Button ${buttonIndex} (${action}) pressed on gamepad ${gamepadIndex}`);
          // Emit custom event for global button press
          window.dispatchEvent(new CustomEvent('gamepadButtonPress', {
            detail: { action, gamepadIndex, buttonIndex, timestamp: now }
          }));
        }
      } else {
        console.log(`🎮 Button ${buttonIndex} (${buttonName}) not handled by any active component`);
      }
    }
  }, [activeComponents, gamepadState]);

  // Handle axis movement
  const handleAxisMovement = useCallback((gamepadIndex, axisIndex, value) => {
    const now = Date.now();
    const axisKey = `${gamepadIndex}-${axisIndex}`;
    const threshold = GAMEPAD_CONFIG.thresholds.STICK_DEADZONE;
    
    // Apply deadzone
    if (Math.abs(value) < threshold) {
      axisStates.current[axisKey] = 0;
      return;
    }

    // Check if any high-priority components (overlays/modals) are active
    const hasHighPriorityComponent = activeComponents.includes('gameOverlay') || activeComponents.includes('modal');
    
    // Handle right stick actions for components (axes 2 and 3)
    if (axisIndex === 2 || axisIndex === 3) {
      const axisName = axisIndex === 2 ? 'RIGHT_STICK_X' : 'RIGHT_STICK_Y';
      
      // Get the highest priority component that handles this axis
      const priorityComponent = getHighestPriorityComponentForButton(axisName, activeComponents);
      
      if (priorityComponent && !hasHighPriorityComponent) {
        const { name: componentName, config } = priorityComponent;
        const action = config.actions[axisName];
        
        if (action) {
          console.log(`🎮 Right stick ${axisName} -> ${componentName}.${action} on gamepad ${gamepadIndex}, value: ${value}`);
          
          // Emit custom event for component-specific axis movement
          window.dispatchEvent(new CustomEvent('gamepadComponentAxis', {
            detail: { 
              componentName, 
              action, 
              axisName, 
              axisIndex,
              value,
              gamepadIndex, 
              timestamp: now 
            }
          }));
        }
      }
    }

    // Handle left stick navigation (axes 0 and 1)
    if (axisIndex === 0 || axisIndex === 1) {
      // Check if enough time has passed since last navigation
      if (now - lastNavigationTime.current < GAMEPAD_CONFIG.thresholds.REPEAT_DELAY) {
        return;
      }

      if (hasHighPriorityComponent) {
        console.log(`🎮 Navigation blocked by high-priority component`);
        return;
      }

      // Get navigation direction using centralized config
      const direction = getNavigationDirection(axisIndex, value);

      if (direction) {
        lastNavigationTime.current = now;
        console.log(`🎮 Axis ${axisIndex} (${direction}) moved on gamepad ${gamepadIndex}`);
        
        // Emit custom event for navigation
        window.dispatchEvent(new CustomEvent('gamepadNavigation', {
          detail: { direction, gamepadIndex, axisIndex, value, timestamp: now }
        }));
      }
    }

    axisStates.current[axisKey] = value;
  }, [activeComponents]);

  // Process gamepad state changes
  useEffect(() => {
    Object.entries(gamepadState).forEach(([gamepadIndex, gamepad]) => {
      // Process buttons
      gamepad.buttons.forEach((button, buttonIndex) => {
        const buttonKey = `${gamepadIndex}-${buttonIndex}`;
        const wasPressed = buttonStates.current[buttonKey];
        
        if (button.pressed !== wasPressed) {
          handleButtonPress(parseInt(gamepadIndex), buttonIndex, button.pressed);
        }
      });

      // Process axes
      gamepad.axes.forEach((axis, axisIndex) => {
        const axisKey = `${gamepadIndex}-${axisIndex}`;
        const lastValue = axisStates.current[axisKey] || 0;
        
        if (Math.abs(axis - lastValue) > 0.1) {
          handleAxisMovement(parseInt(gamepadIndex), axisIndex, axis);
        }
      });
    });
  }, [gamepadState, handleButtonPress, handleAxisMovement]);

  // Focus management functions
  const setFocusableElements = useCallback((elements) => {
    setNavigationState(prev => ({
      ...prev,
      focusableElements: elements,
      currentIndex: 0
    }));
  }, []);

  const focusElement = useCallback((index) => {
    if (navigationState.focusableElements[index]) {
      const element = navigationState.focusableElements[index];
      element.focus();
      setNavigationState(prev => ({
        ...prev,
        focusedElement: element,
        currentIndex: index
      }));
    }
  }, [navigationState.focusableElements]);

  const navigateToNext = useCallback(() => {
    const { focusableElements, currentIndex } = navigationState;
    if (focusableElements.length > 0) {
      const nextIndex = (currentIndex + 1) % focusableElements.length;
      focusElement(nextIndex);
    }
  }, [navigationState, focusElement]);

  const navigateToPrevious = useCallback(() => {
    const { focusableElements, currentIndex } = navigationState;
    if (focusableElements.length > 0) {
      const prevIndex = currentIndex === 0 ? focusableElements.length - 1 : currentIndex - 1;
      focusElement(prevIndex);
    }
  }, [navigationState, focusElement]);

  // Handle navigation events
  useEffect(() => {
    const handleNavigation = (event) => {
      const { direction } = event.detail;
      
      // Check if any active component wants to handle this navigation
      const hasActiveComponent = activeComponents.length > 0;
      
      if (hasActiveComponent) {
        // Dispatch navigation events to all active components
        // The useGamepadComponent hooks will handle this
        console.log('🎮 Navigation event dispatched to active components:', activeComponents);
        
        activeComponents.forEach(componentName => {
          window.dispatchEvent(new CustomEvent('gamepadComponentNavigation', {
            detail: { 
              componentName, 
              direction, 
              timestamp: Date.now() 
            }
          }));
        });
        return;
      }
      
      // Fall back to global navigation if no active components
      console.log('🎮 Navigation event handled by global navigation');
      switch (direction) {
        case 'up':
        case 'left':
          navigateToPrevious();
          break;
        case 'down':
        case 'right':
          navigateToNext();
          break;
      }
    };

    const handleButtonPress = (event) => {
      const { action } = event.detail;
      
      switch (action) {
        case 'confirm':
          // Trigger click on focused element
          if (navigationState.focusedElement) {
            navigationState.focusedElement.click();
          }
          break;
        case 'cancel':
          // Handle back action (could close modals, go back in navigation, etc.)
          window.dispatchEvent(new CustomEvent('gamepadBack'));
          break;
        case 'menu':
          // Handle menu action
          window.dispatchEvent(new CustomEvent('gamepadMenu'));
          break;
      }
    };

    window.addEventListener('gamepadNavigation', handleNavigation);
    window.addEventListener('gamepadButtonPress', handleButtonPress);

    return () => {
      window.removeEventListener('gamepadNavigation', handleNavigation);
      window.removeEventListener('gamepadButtonPress', handleButtonPress);
    };
  }, [navigationState, navigateToNext, navigateToPrevious, activeComponents]);

  // Functions to manage active components
  const addActiveComponent = useCallback((componentName) => {
    console.log(`🎮 Adding active component: ${componentName}`);
    setActiveComponents(prev => {
      if (!prev.includes(componentName)) {
        const newComponents = [...prev, componentName];
        console.log(`🎮 Active components updated:`, newComponents);
        return newComponents;
      }
      return prev;
    });
  }, []);

  const removeActiveComponent = useCallback((componentName) => {
    console.log(`🎮 Removing active component: ${componentName}`);
    setActiveComponents(prev => {
      const newComponents = prev.filter(name => name !== componentName);
      console.log(`🎮 Active components updated:`, newComponents);
      return newComponents;
    });
  }, []);

  const clearActiveComponents = useCallback(() => {
    setActiveComponents([]);
  }, []);

  return {
    // Gamepad state
    isConnected,
    gamepads,
    gamepadState,
    
    // Navigation state
    navigationState,
    setFocusableElements,
    focusElement,
    navigateToNext,
    navigateToPrevious,
    
    // Active components management
    activeComponents,
    addActiveComponent,
    removeActiveComponent,
    clearActiveComponents,
    
    // Configuration
    config: GAMEPAD_CONFIG
  };
}; 