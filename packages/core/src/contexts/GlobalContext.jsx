import React, { createContext, useContext, useState, useEffect } from 'react';

// Device detection utility
const detectDeviceInfo = () => {
  const userAgent = navigator.userAgent || '';
  
  // Detect browser
  let browser = 'unknown';
  if (userAgent.includes('Chrome') && !userAgent.includes('Edge')) {
    browser = 'chrome';
  } else if (userAgent.includes('Firefox')) {
    browser = 'firefox';
  } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
    browser = 'safari';
  } else if (userAgent.includes('Edge')) {
    browser = 'edge';
  } else if (userAgent.includes('Opera')) {
    browser = 'opera';
  }
  
  // Detect device type
  let device = 'desktop';
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
    if (/iPad/i.test(userAgent)) {
      device = 'tablet';
    } else if (/iPhone|iPod|Android.*Mobile|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
      device = 'mobile';
    } else {
      device = 'tablet'; // Android tablets
    }
  }
  
  // Detect platform/OS
  let platform = 'unknown';
  if (userAgent.includes('Windows')) {
    platform = 'windows';
  } else if (userAgent.includes('Mac')) {
    platform = 'macos';
  } else if (userAgent.includes('Linux')) {
    platform = 'linux';
  } else if (userAgent.includes('Android')) {
    platform = 'android';
  } else if (userAgent.includes('iOS') || userAgent.includes('iPhone') || userAgent.includes('iPad')) {
    platform = 'ios';
  }
  
  return {
    browser,
    device,
    platform,
    userAgent,
    screenWidth: window.innerWidth,
    screenHeight: window.innerHeight,
  };
};

// Initial state - keep it simple
const initialState = {
  settings: {
    theme: 'default',
    language: 'zh_CN',
  },
  appState: {
    product: 'pico8',
    subView: 'explore',
  },
  deviceInfo: {
    browser: 'unknown',
    device: 'unknown',
    platform: 'unknown',
    userAgent: 'unknown',
    screenWidth: 0,
    screenHeight: 0,
  },
  cache: {
    manual: '',
  }
};

// Create context
const GlobalContext = createContext();

// Simple provider with just useState - no complex reducer needed
export const GlobalProvider = ({ children }) => {
  const [state, setState] = useState(initialState);
  const [deviceDetected, setDeviceDetected] = useState(false);

  // Detect device info once on mount
  useEffect(() => {
    if (!deviceDetected) {
      const deviceInfo = detectDeviceInfo();
      setState(prev => ({
        ...prev,
        deviceInfo
      }));
      setDeviceDetected(true);
      
      console.log('Device detected:', deviceInfo);
    }
  }, [deviceDetected]);

  // Load persisted state on mount (but don't override deviceInfo)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('manxiangsu_data');
      if (saved) {
        const savedState = JSON.parse(saved);
        // Don't load deviceInfo from storage, always detect fresh
        const { deviceInfo, ...restState } = savedState;
        setState(prev => ({
          ...prev,
          ...restState
        }));
      }
    } catch (error) {
      console.error('Failed to load state:', error);
    }
  }, []);

  // Save state changes (but exclude deviceInfo from persistence)
  useEffect(() => {
    try {
      const { deviceInfo, ...stateToSave } = state;
      localStorage.setItem('manxiangsu_data', JSON.stringify(stateToSave));
    } catch (error) {
      console.error('Failed to save state:', error);
    }
  }, [state]);

  // Update specific sections
  const updateSettings = (settings) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, ...settings }
    }));
  };

  const updateAppState = (appState) => {
    setState(prev => ({
      ...prev,
      appState: { ...prev.appState, ...appState }
    }));
  };

  const updateCache = (cache) => {
    setState(prev => ({
      ...prev,
      cache: { ...prev.cache, ...cache }
    }));
  };

  const value = {
    state,
    updateSettings,
    updateAppState,
    // Direct access for convenience
    gSettings: state.settings,
    gAppState: state.appState,
    gDeviceInfo: state.deviceInfo,
    gCache: state.cache,
  };

  return (
    <GlobalContext.Provider value={value}>
      {children}
    </GlobalContext.Provider>
  );
};

// Custom hook
export const useGlobalContext = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error('useGlobalContext must be used within a GlobalProvider');
  }
  return context;
};

export { GlobalContext };
