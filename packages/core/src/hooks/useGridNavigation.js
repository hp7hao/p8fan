import { useState, useEffect, useCallback, useRef } from 'react';
import { useGamepadComponent } from './useGamepadComponent';
import { useGamepadNavigationContext } from './index';

export const useGridNavigation = (componentName, items, options = {}) => {
  const {
    onItemSelect,
    onItemClick,
    getItemTitle = (item) => item.title || item.name || 'Untitled',
    enableRepeat = true,
    repeatDelay = 500,
    repeatInterval = 100,
    autoRegister = true, // New option to control automatic registration
    isActive = true, // New option to control if the component is active
    preserveFocusOnItemsChange = true // New option to preserve focus during infinite scroll
  } = options;

  const [focusedIndex, setFocusedIndex] = useState(0);
  
  // Button repeat system
  const repeatTimers = useRef({});
  const isButtonHeld = useRef({});
  const isRapidNavigating = useRef(false);
  const previousItemsRef = useRef([]); // Track previous items for comparison

  // Gamepad navigation context
  const { addActiveComponent, removeActiveComponent } = useGamepadNavigationContext();

  // Register as active component
  useEffect(() => {
    console.log(`🎮 useGridNavigation: Registering component "${componentName}" as active`);
    addActiveComponent(componentName);
    return () => {
      console.log(`🎮 useGridNavigation: Removing component "${componentName}" from active components`);
      removeActiveComponent(componentName);
    };
  }, [componentName, addActiveComponent, removeActiveComponent]);

  // Calculate grid dimensions
  const getGridDimensions = useCallback(() => {
    const gridElement = document.querySelector(`[data-grid="${componentName}"]`);
    if (!gridElement) return { columns: 6, rows: 4 };
    
    const computedStyle = window.getComputedStyle(gridElement);
    const gridTemplateColumns = computedStyle.gridTemplateColumns;
    const columns = gridTemplateColumns.split(' ').length;
    const rows = Math.ceil(items.length / columns);
    
    return { columns, rows };
  }, [componentName, items.length]);

  // Navigation functions
  const forceNext = useCallback(() => {
    console.log(`🎮 useGridNavigation: forceNext called, current focusedIndex: ${focusedIndex}, items.length: ${items.length}`);
    setFocusedIndex(prev => {
      const nextIndex = prev + 1;
      console.log(`🎮 useGridNavigation: forceNext - prev: ${prev}, nextIndex: ${nextIndex}, will return: ${nextIndex >= items.length ? prev : nextIndex}`);
      if (nextIndex >= items.length) return prev;
      return nextIndex;
    });
  }, [items.length, focusedIndex]);

  const forcePrevious = useCallback(() => {
    setFocusedIndex(prev => {
      const prevIndex = prev - 1;
      if (prevIndex < 0) return prev;
      return prevIndex;
    });
  }, []);

  const forceAbove = useCallback(() => {
    const { columns } = getGridDimensions();
    setFocusedIndex(prev => {
      const targetIndex = prev - columns;
      if (targetIndex < 0) return prev;
      return targetIndex;
    });
  }, [getGridDimensions]);

  const forceBelow = useCallback(() => {
    const { columns } = getGridDimensions();
    setFocusedIndex(prev => {
      const targetIndex = prev + columns;
      if (targetIndex >= items.length) return prev;
      return targetIndex;
    });
  }, [getGridDimensions, items.length]);

  // Button repeat system
  const startButtonRepeat = useCallback((buttonName, action) => {
    if (!enableRepeat) return;
    
    if (repeatTimers.current[buttonName]) {
      clearTimeout(repeatTimers.current[buttonName]);
    }
    
    isButtonHeld.current[buttonName] = true;
    
    repeatTimers.current[buttonName] = setTimeout(() => {
      if (isButtonHeld.current[buttonName]) {
        isRapidNavigating.current = true;
        const repeatAction = () => {
          if (isButtonHeld.current[buttonName]) {
            action();
            repeatTimers.current[buttonName] = setTimeout(repeatAction, repeatInterval);
          }
        };
        repeatAction();
      }
    }, repeatDelay);
  }, [enableRepeat, repeatDelay, repeatInterval]);

  const stopButtonRepeat = useCallback((buttonName) => {
    if (repeatTimers.current[buttonName]) {
      clearTimeout(repeatTimers.current[buttonName]);
      repeatTimers.current[buttonName] = null;
    }
    isButtonHeld.current[buttonName] = false;
    
    const anyButtonHeld = Object.values(isButtonHeld.current).some(held => held);
    if (!anyButtonHeld) {
      isRapidNavigating.current = false;
    }
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      Object.values(repeatTimers.current).forEach(timer => {
        if (timer) clearTimeout(timer);
      });
    };
  }, []);

  // Gamepad component
  const gamepadComponent = useGamepadComponent(componentName, {
    focusableElements: [],
    actions: {
      confirmAction: () => {
        if (items[focusedIndex]) {
          const item = items[focusedIndex];
          if (onItemClick) onItemClick(item);
          if (onItemSelect) onItemSelect(item, focusedIndex);
        }
      }
    },
    isActive: true
  });

  // Button handlers
  useEffect(() => {
    const handleButtonPress = (event) => {
      const { componentName: eventComponentName, buttonName } = event.detail;
      console.log(`🎮 useGridNavigation: Received button press event for ${eventComponentName}, button: ${buttonName}`);
      if (eventComponentName !== componentName) {
        console.log(`🎮 useGridNavigation: Ignoring event for different component (expected: ${componentName}, got: ${eventComponentName})`);
        return;
      }
      
      if (['LEFT', 'RIGHT', 'UP', 'DOWN'].includes(buttonName)) {
        console.log(`🎮 useGridNavigation: Handling navigation button: ${buttonName}`);
        let navigationAction;
        switch (buttonName) {
          case 'LEFT': navigationAction = forcePrevious; break;
          case 'RIGHT': navigationAction = forceNext; break;
          case 'UP': navigationAction = forceAbove; break;
          case 'DOWN': navigationAction = forceBelow; break;
        }
        
        if (navigationAction) {
          navigationAction();
          startButtonRepeat(buttonName, navigationAction);
        }
      }
    };

    const handleButtonRelease = (event) => {
      const { componentName: eventComponentName, buttonName } = event.detail;
      if (eventComponentName !== componentName) return;
      
      if (['LEFT', 'RIGHT', 'UP', 'DOWN'].includes(buttonName)) {
        stopButtonRepeat(buttonName);
      }
    };

    window.addEventListener('gamepadComponentButtonPress', handleButtonPress);
    window.addEventListener('gamepadComponentButtonRelease', handleButtonRelease);

    return () => {
      window.removeEventListener('gamepadComponentButtonPress', handleButtonPress);
      window.removeEventListener('gamepadComponentButtonRelease', handleButtonRelease);
    };
  }, [componentName, forceNext, forcePrevious, forceAbove, forceBelow, startButtonRepeat, stopButtonRepeat]);

  // Reset focus when items change
  useEffect(() => {
    if (!preserveFocusOnItemsChange) {
      setFocusedIndex(0);
      previousItemsRef.current = items;
      return;
    }

    const previousItems = previousItemsRef.current;
    const isInitialLoad = previousItems.length === 0 && items.length > 0;
    
    // Improved logic for detecting items added vs replaced
    let isItemsAdded = false;
    if (items.length > previousItems.length && previousItems.length > 0) {
      // Check if all previous items are still present at the beginning
      const previousIds = previousItems.map(item => item.id);
      const currentIds = items.slice(0, previousItems.length).map(item => item.id);
      isItemsAdded = previousIds.length === currentIds.length && 
                     previousIds.every((id, index) => id === currentIds[index]);
    }
    
    const isItemsReplaced = !isInitialLoad && !isItemsAdded;

    console.log(`🎮 useGridNavigation: Items changed - previous: ${previousItems.length}, current: ${items.length}, isAdded: ${isItemsAdded}, isReplaced: ${isItemsReplaced}, focusedIndex: ${focusedIndex}`);

    if (isInitialLoad) {
      // Initial load - set focus to 0
      setFocusedIndex(0);
    } else if (isItemsReplaced) {
      // Items were replaced - reset focus to 0
      // setFocusedIndex(0);
    } else if (isItemsAdded) {
      // Items were added (infinite scroll) - preserve current focus if valid
      if (focusedIndex >= items.length) {
        // If current focus is out of bounds, reset to last valid index
        setFocusedIndex(Math.max(0, items.length - 1));
      } else if (focusedIndex < 0) {
        // If focus is negative, reset to 0
        setFocusedIndex(0);
      }
      // If current focus is valid, keep it
      console.log(`🎮 useGridNavigation: Preserving focus at index ${focusedIndex} during infinite scroll`);
    } else if (items.length === 0) {
      // Items array is empty
      setFocusedIndex(0);
    } else if (focusedIndex >= items.length) {
      // Current focus is out of bounds
      setFocusedIndex(Math.max(0, items.length - 1));
    } else if (focusedIndex < 0) {
      // Focus is negative
      setFocusedIndex(0);
    }

    // Update the previous items ref
    previousItemsRef.current = items;
  }, [items, focusedIndex, preserveFocusOnItemsChange]);

  // Scroll into view
  useEffect(() => {
    console.log(`🎮 useGridNavigation: focusedIndex changed to ${focusedIndex}`);
    const focusedElement = document.querySelector(`[data-item-index="${focusedIndex}"][data-grid="${componentName}"]`);
    if (focusedElement) {
      const scrollBehavior = isRapidNavigating.current ? 'auto' : 'smooth';
      focusedElement.scrollIntoView({
        behavior: scrollBehavior,
        block: 'nearest',
        inline: 'nearest'
      });
    } else {
      console.log(`🎮 useGridNavigation: No element found for index ${focusedIndex} in grid ${componentName}`);
    }
  }, [focusedIndex, componentName]);

  return {
    focusedIndex,
    setFocusedIndex,
    isRapidNavigating: isRapidNavigating.current,
    gamepadComponent
  };
}; 