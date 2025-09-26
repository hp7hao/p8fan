import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import styles from './ForumOverlay.module.css';

const ForumOverlay = ({ forumUrl, gameTitle, isVisible, onClose }) => {
  const overlayRef = useRef(null);

  // Handle close with animation
  const handleClose = () => {
    if (!isVisible) return;
    
    const backdrop = document.querySelector(`.${styles.forumOverlayBackdrop}`);
    const overlay = overlayRef.current;
    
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
    
    // Call onClose after animation
    setTimeout(() => {
      onClose();
    }, 200);
  };

  // Keyboard controls
  useEffect(() => {
    if (!isVisible) return;
    
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div 
      className={styles.forumOverlayBackdrop} 
      onClick={handleClose}
    >
      <div className={styles.forumOverlayContainer} onClick={(e) => e.stopPropagation()} ref={overlayRef}>
        {/* Header with title and close button */}
        <div className={styles.forumOverlayHeader}>
          <div className={styles.forumOverlayTitle}>
            <h3>PICO-8 论坛</h3>
            {gameTitle && <span className={styles.gameTitle}>- {gameTitle}</span>}
          </div>
          <button className={styles.forumCloseButton} onClick={handleClose} aria-label="Close forum">
            <X size={24} />
          </button>
        </div>
        
        {/* Forum iframe */}
        <div className={styles.forumOverlayContent}>
          <iframe 
            src={forumUrl}
            title="PICO-8 Forum"
            className={styles.forumOverlayIframe}
            frameBorder="0"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
};

export default ForumOverlay; 