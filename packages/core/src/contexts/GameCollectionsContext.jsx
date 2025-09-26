import React, { createContext, useContext } from 'react';
import { useGameCollections } from '../hooks/useGameCollections';

// Create the context
const GameCollectionsContext = createContext();

// Provider component
export const GameCollectionsProvider = ({ children }) => {
  const gameCollectionsData = useGameCollections();

  return (
    <GameCollectionsContext.Provider value={gameCollectionsData}>
      {children}
    </GameCollectionsContext.Provider>
  );
};

// Custom hook to use the context
export const useGameCollectionsContext = () => {
  const context = useContext(GameCollectionsContext);
  
  if (!context) {
    throw new Error('useGameCollectionsContext must be used within a GameCollectionsProvider');
  }
  
  return context;
};

// Export the context for advanced use cases
export { GameCollectionsContext }; 