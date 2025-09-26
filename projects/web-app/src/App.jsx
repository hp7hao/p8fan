import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { 
  TranslationProvider, 
  GlobalProvider, 
  useGlobalContext,
  GameCollectionsProvider,
  GamepadNavigationProvider,
  TopBar,
  Pico8EduPlayer,
  GameOverlay,
  OfficialForumModal,
  Pico8View,
  AboutView,
  GamepadHints
} from '@manxiangsu/core';
import styles from './App.module.css';

// Component to handle initial route restoration
const RouteRestorer = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Only restore route on initial load (when at root path)
    if (location.pathname === '/') {
      try {
        const savedRoute = localStorage.getItem('manxiangsu_current_route');
        if (savedRoute && savedRoute !== '/') {
          navigate(savedRoute, { replace: true });
          return;
        }
      } catch (error) {
        console.warn('Failed to restore route from localStorage:', error);
      }
      // Default to /pico8 if no saved route
      navigate('/pico8', { replace: true });
    }
  }, [navigate, location.pathname]);

  return null;
};

// Component to track route changes
const RouteTracker = () => {
  const location = useLocation();

  useEffect(() => {
    // Save current route to localStorage (except for root path)
    if (location.pathname !== '/') {
      try {
        localStorage.setItem('manxiangsu_current_route', location.pathname);
      } catch (error) {
        console.warn('Failed to save route to localStorage:', error);
      }
    }
  }, [location.pathname]);

  return null;
};

// Main App Content Component (needs to be inside GlobalProvider)
const AppContent = () => {
  const [gameOverlay, setGameOverlay] = useState({ isVisible: false, gameUrl: '', gameType: 'iframe' });
  const [forumModal, setForumModal] = useState({ isVisible: false, forumUrl: '', gameTitle: '' });

  // Now we can use useGlobalContext inside the provider
  const { gDeviceInfo } = useGlobalContext();
  console.log('Device info:', gDeviceInfo);

  // Fix viewport height for mobile browsers (especially Android Edge)
  useEffect(() => {
    const setViewportHeight = () => {
      // Get the actual viewport height
      const vh = window.innerHeight * 0.01;
      // Set CSS custom property for real viewport height
      document.documentElement.style.setProperty('--vh', `${vh}px`);
      
      // Also set visual viewport height if available (for better mobile support)
      if (window.visualViewport) {
        const visualVh = window.visualViewport.height * 0.01;
        document.documentElement.style.setProperty('--visual-vh', `${visualVh}px`);
      }
    };

    // Set initial viewport height
    setViewportHeight();

    // Update on resize (handles address bar show/hide)
    window.addEventListener('resize', setViewportHeight);
    
    // Update on visual viewport change (better mobile support)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', setViewportHeight);
    }

    // Update on orientation change
    window.addEventListener('orientationchange', () => {
      // Delay to ensure the orientation change is complete
      setTimeout(setViewportHeight, 100);
    });

    return () => {
      window.removeEventListener('resize', setViewportHeight);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', setViewportHeight);
      }
      window.removeEventListener('orientationchange', setViewportHeight);
    };
  }, []);

  // Safari compatibility fix for iPad
  useEffect(() => {
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    
    if (isSafari || isIOS) {
      const style = document.createElement('style');
      style.textContent = `
        /* Basic gesture prevention for Safari/iOS */
        body {
          touch-action: manipulation !important;
          -webkit-touch-action: manipulation !important;
          overscroll-behavior: none !important;
          -webkit-overscroll-behavior: none !important;
        }
      `;
      document.head.appendChild(style);
      console.log('Safari compatibility styles added');
    }
  }, []);

  const handlePlayGame = (gameUrl) => {
    // All games are handled through iframe in GameOverlay
    // PICO-8 games will be loaded through the Pico8EduPlayer iframe
    setGameOverlay({ 
      isVisible: true, 
      gameUrl, 
      gameType: 'iframe' 
    });
  };

  const handleCloseGame = () => {
    setGameOverlay({ isVisible: false, gameUrl: '', gameType: 'iframe' });
  };

  const handleOpenForum = (forumUrl, gameTitle) => {
    setForumModal({
      isVisible: true,
      forumUrl,
      gameTitle
    });
  };

  const handleCloseForum = () => {
    setForumModal({ isVisible: false, forumUrl: '', gameTitle: '' });
  };

  return (
    <TranslationProvider>
      <GameCollectionsProvider>
        <GamepadNavigationProvider>
          <Router>
            <RouteRestorer />
            <RouteTracker />
            <div className={styles.appContainer}>
              <TopBar />
              <div className={styles.mainContent}>
                <Routes>
                  {/* Default route - redirect to /pico8 */}
                  <Route path="/" element={<Navigate to="/pico8" replace />} />
                  
                  {/* PICO-8 main view */}
                  <Route path="/pico8" element={<Pico8View onPlayGame={handlePlayGame} onOpenForum={handleOpenForum} />} />
                  
                  {/* PICO-8 Education page */}
                  <Route path="/pico8/edu" element={<Pico8EduPlayer />} />
                  
                  {/* About page */}
                  <Route path="/about" element={<AboutView />} />
                  
                  {/* Catch-all route - redirect to /pico8 */}
                  <Route path="*" element={<Navigate to="/pico8" replace />} />
                </Routes>
              </div>
              
              {/* Enhanced GameOverlay that supports both iframe and Pico8EduPlayer */}
              <GameOverlay 
                gameUrl={gameOverlay.gameUrl}
                gameType={gameOverlay.gameType}
                isVisible={gameOverlay.isVisible}
                onClose={handleCloseGame}
              />

              {/* Official Forum Modal */}
              <OfficialForumModal
                isVisible={forumModal.isVisible}
                onClose={handleCloseForum}
                forumUrl={forumModal.forumUrl}
                gameTitle={forumModal.gameTitle}
              />

              {/* Gamepad Hints */}
              {/* <GamepadHints section="main" showHints={true} /> */}
            </div>
          </Router>
        </GamepadNavigationProvider>
      </GameCollectionsProvider>
    </TranslationProvider>
  );
};

function App() {
  return (
    <GlobalProvider>
      <AppContent />
    </GlobalProvider>
  );
}

export default App;
