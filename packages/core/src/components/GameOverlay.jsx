import { useEffect, useRef, useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { useGamepadComponent } from '../hooks/useGamepadComponent';
import { useFocusable, useGamepadNavigationContext } from '../hooks';
import styles from './GameOverlay.module.css';

const GameOverlay = ({ gameUrl, gameType = 'iframe', onClose, isVisible }) => {
  const gameWrapperRef = useRef(null);
  const overlayRef = useRef(null);
  const backdropRef = useRef(null);

  // Gamepad navigation context
  const { addActiveComponent, removeActiveComponent } = useGamepadNavigationContext();

  // Focusable elements for gamepad navigation
  const closeButtonRef = useFocusable('gameoverlay', { autoFocus: false });

  // Register active state when overlay is visible
  useEffect(() => {
    if (isVisible) {
      addActiveComponent('gameOverlay');
    } else {
      removeActiveComponent('gameOverlay');
    }

    return () => {
      removeActiveComponent('gameOverlay');
    };
  }, [isVisible, addActiveComponent, removeActiveComponent]);

  // Handle close with animation
  const handleClose = useCallback(() => {
    console.log('handleClose called, isVisible:', isVisible);
    if (!isVisible) return;
    
    console.log('Starting close animation...');
    const backdrop = backdropRef.current;
    const overlay = overlayRef.current;
    const wrapper = gameWrapperRef.current;
    
    // Start exit animations
    if (backdrop) {
      backdrop.style.transition = 'transform 0.2s ease-in';
      backdrop.style.transform = 'translateX(100%)';
    }
    
    if (overlay) {
      overlay.style.transition = 'transform 0.2s ease-in, opacity 0.2s ease-in';
      overlay.style.transform = 'translateX(50px)';
      overlay.style.opacity = '0';
    }
    
    if (wrapper) {
      wrapper.style.transition = 'transform 0.2s ease-in, opacity 0.2s ease-in';
      wrapper.style.transform = 'translateX(50px)';
      wrapper.style.opacity = '0';
    }
    
    // Call onClose after animation
    setTimeout(() => {
      console.log('Calling onClose...');
      onClose();
    }, 200);
  }, [isVisible, onClose]);

  // Use centralized gamepad configuration
  const gamepadComponent = useGamepadComponent('gameOverlay', {
    focusableElements: [closeButtonRef.ref],
    actions: {
      confirmAction: () => {
        console.log('🎮 GameOverlay: A button pressed - could be used for game actions');
        // Could be used for game-specific actions
      },
      closeOverlay: () => {
        console.log('🎮 GameOverlay: B button pressed - closing overlay');
        handleClose();
      },
      gameAction1: () => {
        console.log('🎮 GameOverlay: X button pressed - game action 1');
        // Could be used for game-specific actions
      },
      gameAction2: () => {
        console.log('🎮 GameOverlay: Y button pressed - game action 2');
        // Could be used for game-specific actions
      },
      gameAction3: () => {
        console.log('🎮 GameOverlay: LB button pressed - game action 3');
        // Could be used for game-specific actions
      },
      gameAction4: () => {
        console.log('🎮 GameOverlay: RB button pressed - game action 4');
        // Could be used for game-specific actions
      },
      gameAction5: () => {
        console.log('🎮 GameOverlay: LT button pressed - game action 5');
        // Could be used for game-specific actions
      },
      gameAction6: () => {
        console.log('🎮 GameOverlay: RT button pressed - game action 6');
        // Could be used for game-specific actions
      },
      gameAction7: () => {
        console.log('🎮 GameOverlay: UP button pressed - game action 7');
        // Could be used for game-specific actions
      },
      gameAction8: () => {
        console.log('🎮 GameOverlay: DOWN button pressed - game action 8');
        // Could be used for game-specific actions
      },
      gameAction9: () => {
        console.log('🎮 GameOverlay: LEFT button pressed - game action 9');
        // Could be used for game-specific actions
      },
      gameAction10: () => {
        console.log('🎮 GameOverlay: RIGHT button pressed - game action 10');
        // Could be used for game-specific actions
      }
    },
    onAction: (action, event) => {
      console.log('GameOverlay received action:', action);
    },
    isActive: isVisible // Only active when visible
  });

  // Listen for simultaneous START + SELECT press
  useEffect(() => {
    if (!isVisible) return;

    const handleSimultaneousPress = (event) => {
      const { buttons } = event.detail;
      if (buttons.includes('START') && buttons.includes('SELECT')) {
        console.log('🎮 GameOverlay: START + SELECT pressed simultaneously - closing overlay');
        handleClose();
      }
    };

    window.addEventListener('gamepadSimultaneousPress', handleSimultaneousPress);
    
    return () => {
      window.removeEventListener('gamepadSimultaneousPress', handleSimultaneousPress);
    };
  }, [isVisible, handleClose]);

  // Handle backdrop click
  const handleBackdropClick = useCallback((e) => {
    console.log('Backdrop click detected, target:', e.target.className);
    
    const target = e.target;
    const isQuitButton = target.closest(`.${styles.quitButton}`);
    const isGameContainer = target.closest(`.${styles.gameOverlayContainer}`);
    
    console.log('Is quit button?', !!isQuitButton);
    console.log('Is game container?', !!isGameContainer);
    
    // If click is on backdrop (not quit button or game container), close overlay
    if (!isQuitButton && !isGameContainer) {
      console.log('Backdrop clicked, closing overlay');
      handleClose();
    } else {
      console.log('Click ignored - on quit button or game container');
    }
  }, [handleClose]);

  // Get current game URL
  const getCurrentGameUrl = () => {
    // If we have a specific gameUrl passed as prop, use that
    if (gameUrl && gameType === 'iframe') {
      // Check if it's a PICO-8 cartridge
      if (gameUrl.endsWith('.p8.png') || gameUrl.endsWith('.p8')) {
        return `/pico8/tools/p8edu/p8edu.html?cart=${encodeURIComponent(gameUrl)}`;
      }
      return gameUrl;
    }
    
    return '';
  };

  // Handle scaling and responsive design
  useEffect(() => {
    if (!isVisible) return;

    const calculateScale = () => {
      if (!gameWrapperRef.current) return;

      const baseSize = 128;
      const maxSize = 640;
      
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      const padding = 80;
      const availableWidth = viewportWidth - padding;
      const availableHeight = viewportHeight - padding - 60;
      
      const isMobile = window.innerWidth <= 768;
      const isPortrait = window.innerHeight > window.innerWidth;
      
      let targetWidth, targetHeight;
      
      if (isMobile || isPortrait) {
        const scaleX = Math.floor(availableWidth / baseSize);
        const maxScale = Math.floor(maxSize / baseSize);
        const widthScale = Math.max(1, Math.min(scaleX, maxScale));
        
        targetWidth = baseSize * widthScale;
        targetHeight = Math.max(targetWidth, Math.min(availableHeight, targetWidth * 2));
      } else {
        const scaleX = Math.floor(availableWidth / baseSize);
        const scaleY = Math.floor(availableHeight / baseSize);
        const maxScale = Math.floor(maxSize / baseSize);
        const integerScale = Math.max(1, Math.min(scaleX, scaleY, maxScale));
        
        targetWidth = baseSize * integerScale;
        targetHeight = baseSize * integerScale;
      }
      
      gameWrapperRef.current.style.width = `${targetWidth}px`;
      gameWrapperRef.current.style.height = `${targetHeight}px`;
    };

    calculateScale();

    const handleResize = () => {
      calculateScale();
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isVisible]);

  // Handle body scroll lock
  useEffect(() => {
    if (isVisible) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isVisible]);

  // Handle entry animation
  useEffect(() => {
    if (isVisible) {
      if (overlayRef.current) {
        overlayRef.current.style.transform = 'translateX(0)';
        overlayRef.current.style.opacity = '1';
        overlayRef.current.style.transition = '';
      }
      if (gameWrapperRef.current) {
        gameWrapperRef.current.style.transform = 'translateY(0)';
        gameWrapperRef.current.style.opacity = '1';
        gameWrapperRef.current.style.transition = '';
      }
      
      // Trigger auto-start for initial game load
      setTimeout(() => {
        const iframe = overlayRef.current?.querySelector(`.${styles.gameOverlayIframe}`);
        if (iframe && iframe.contentWindow) {
          try {
            iframe.contentWindow.postMessage({ action: 'autostart' }, '*');
          } catch (e) {
            console.log('Could not send initial autostart message to iframe:', e);
          }
        }
      }, 300);
    }
  }, [isVisible]);

  // Handle keyboard events
  useEffect(() => {
    if (!isVisible) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, handleClose]);

  if (!isVisible) return null;

  return (
    <div 
      ref={backdropRef}
      className={styles.gameOverlayBackdrop}
      onClick={handleBackdropClick}
    >
      <button 
        ref={closeButtonRef.ref}
        className={styles.quitButton} 
        onClick={handleClose}
        onTouchEnd={handleClose}
        aria-label="Close game"
      >
        <X size={24} />
      </button>
      
      <div className={styles.gameOverlayContainer} onClick={(e) => e.stopPropagation()} ref={overlayRef}>
        <div className={styles.gameOverlayWrapper} ref={gameWrapperRef}>
          <iframe 
            src={getCurrentGameUrl()}
            allowFullScreen 
            title="Game"
            className={styles.gameOverlayIframe}
            scrolling="no"
            frameBorder="0"
          />
        </div>
      </div>
    </div>
  );
};

export default GameOverlay; 