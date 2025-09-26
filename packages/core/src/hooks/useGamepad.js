import { useState, useEffect, useRef } from 'react';

export const useGamepad = () => {
  const [gamepads, setGamepads] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionEvents, setConnectionEvents] = useState([]);
  const lastGamepadCount = useRef(0);
  const lastConnectionCheck = useRef(0);

  useEffect(() => {
    const checkGamepads = () => {
      const gamepadList = navigator.getGamepads ? navigator.getGamepads() : [];
      
      // Filter out null gamepads and get connected ones
      const connectedGamepads = gamepadList.filter(gamepad => gamepad !== null && gamepad.connected);
      
      // Also check for gamepads that might be connected but not yet activated
      const potentialGamepads = [];
      for (let i = 0; i < gamepadList.length; i++) {
        const gamepad = gamepadList[i];
        if (gamepad && gamepad.connected) {
          potentialGamepads.push(gamepad);
        }
      }
      
      const currentCount = potentialGamepads.length;
      const wasConnected = isConnected;
      const nowConnected = currentCount > 0;
      
      // Update state
      setGamepads(potentialGamepads);
      setIsConnected(nowConnected);
      
      // Log connection state changes
      if (wasConnected !== nowConnected) {
        console.log(`🎮 Controller ${nowConnected ? 'connected' : 'disconnected'}. Count: ${currentCount}`);
        
        // Add to connection events log
        setConnectionEvents(prev => [...prev.slice(-4), {
          timestamp: Date.now(),
          type: nowConnected ? 'connected' : 'disconnected',
          count: currentCount
        }]);
      }
      
      // Detect count changes even if connection state stays the same
      if (lastGamepadCount.current !== currentCount) {
        console.log(`🎮 Gamepad count changed: ${lastGamepadCount.current} → ${currentCount}`);
        lastGamepadCount.current = currentCount;
      }
      
      lastConnectionCheck.current = Date.now();
    };

    const handleGamepadConnected = (event) => {
      console.log('🎮 Gamepad connected event:', event.gamepad.id);
      console.log('  - Index:', event.gamepad.index);
      console.log('  - Connected:', event.gamepad.connected);
      console.log('  - Buttons:', event.gamepad.buttons.length);
      console.log('  - Axes:', event.gamepad.axes.length);
      
      // Force immediate check
      setTimeout(checkGamepads, 0);
    };

    const handleGamepadDisconnected = (event) => {
      console.log('🎮 Gamepad disconnected event:', event.gamepad.id);
      console.log('  - Index:', event.gamepad.index);
      
      // Force immediate check
      setTimeout(checkGamepads, 0);
    };

    // Initial check
    checkGamepads();

    // Add event listeners for immediate connection detection
    window.addEventListener('gamepadconnected', handleGamepadConnected);
    window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);

    // Set up more frequent polling to catch connection changes
    // Use shorter interval for better responsiveness
    const pollInterval = setInterval(checkGamepads, 500);

    // Also check on focus/visibility changes (when user switches tabs/windows)
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setTimeout(checkGamepads, 100);
      }
    };
    
    const handleFocus = () => {
      setTimeout(checkGamepads, 100);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('gamepadconnected', handleGamepadConnected);
      window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      clearInterval(pollInterval);
    };
  }, [isConnected]);

  return {
    gamepads,
    isConnected,
    gamepadCount: gamepads.length,
    connectionEvents,
    lastConnectionCheck: lastConnectionCheck.current
  };
}; 