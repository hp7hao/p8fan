import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useGamepadComponent } from '../hooks/useGamepadComponent';
import { useFocusable, useGamepadNavigationContext } from '../hooks';
import styles from './BasicModal.module.css';

const BasicModal = ({ 
  isVisible,
  onClose,
  size = 'large', // 'small', 'medium', 'large', 'fullscreen'
  title,
  showCloseButton = true,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  children,
  className = '',
  headerContent,
  footerContent
}) => {
  const modalRef = useRef(null);

  // Gamepad navigation context
  const { addActiveComponent, removeActiveComponent } = useGamepadNavigationContext();

  // Focusable elements for gamepad navigation
  const closeButtonRef = useFocusable('modal', { autoFocus: false });

  // Register active state when modal is visible
  useEffect(() => {
    if (isVisible) {
      addActiveComponent('modal');
    } else {
      removeActiveComponent('modal');
    }

    return () => {
      removeActiveComponent('modal');
    };
  }, [isVisible, addActiveComponent, removeActiveComponent]);

  // Handle close with animation
  const handleClose = () => {
    if (!isVisible) return;
    
    const backdrop = document.querySelector(`.${styles.modalBackdrop}`);
    const modal = modalRef.current;
    
    // Start exit animations
    if (backdrop) {
      backdrop.style.transition = 'opacity 0.2s ease-in, transform 0.2s ease-in';
      backdrop.style.opacity = '0';
      backdrop.style.transform = 'translateX(100%)';
    }
    
    if (modal) {
      modal.style.transition = 'transform 0.2s ease-in, opacity 0.2s ease-in';
      modal.style.transform = 'translateX(50px) scale(0.95)';
      modal.style.opacity = '0';
    }
    
    // Call onClose after animation
    setTimeout(() => {
      onClose();
    }, 200);
  };

  // Use centralized gamepad configuration
  const gamepadComponent = useGamepadComponent('modal', {
    focusableElements: [closeButtonRef.ref],
    actions: {
      confirmAction: () => {
        console.log('🎮 Modal: A button pressed - could be used for confirm actions');
        // Could be used for confirm actions
      },
      closeModal: () => {
        console.log('🎮 Modal: B button pressed - closing modal');
        handleClose();
      },
      modalAction1: () => {
        console.log('🎮 Modal: X button pressed - modal action 1');
        // Could be used for modal-specific actions
      },
      modalAction2: () => {
        console.log('🎮 Modal: Y button pressed - modal action 2');
        // Could be used for modal-specific actions
      },
      modalAction3: () => {
        console.log('🎮 Modal: UP button pressed - modal action 3');
        // Could be used for modal-specific actions
      },
      modalAction4: () => {
        console.log('🎮 Modal: DOWN button pressed - modal action 4');
        // Could be used for modal-specific actions
      },
      modalAction5: () => {
        console.log('🎮 Modal: LEFT button pressed - modal action 5');
        // Could be used for modal-specific actions
      },
      modalAction6: () => {
        console.log('🎮 Modal: RIGHT button pressed - modal action 6');
        // Could be used for modal-specific actions
      }
    },
    onAction: (action, event) => {
      console.log('Modal received action:', action);
    },
    isActive: isVisible // Only active when visible
  });

  // Listen for simultaneous START + SELECT press
  useEffect(() => {
    if (!isVisible) return;

    const handleSimultaneousPress = (event) => {
      const { buttons } = event.detail;
      if (buttons.includes('START') && buttons.includes('SELECT')) {
        console.log('🎮 Modal: START + SELECT pressed simultaneously - closing modal');
        handleClose();
      }
    };

    window.addEventListener('gamepadSimultaneousPress', handleSimultaneousPress);
    
    return () => {
      window.removeEventListener('gamepadSimultaneousPress', handleSimultaneousPress);
    };
  }, [isVisible, handleClose]);

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      handleClose();
    }
  };

  // Keyboard controls
  useEffect(() => {
    if (!isVisible) return;
    
    const handleKeyDown = (e) => {
      if (closeOnEscape && e.key === 'Escape') {
        handleClose();
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, closeOnEscape]);

  // Prevent body scroll when modal is open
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

  if (!isVisible) return null;

  const getSizeClass = () => {
    switch (size) {
      case 'small':
        return styles.modalSmall;
      case 'medium':
        return styles.modalMedium;
      case 'large':
        return styles.modalLarge;
      case 'fullscreen':
        return styles.modalFullscreen;
      default:
        return styles.modalLarge;
    }
  };

  return (
    <div 
      className={styles.modalBackdrop} 
      onClick={handleBackdropClick}
    >
      <div 
        className={`${styles.modalContainer} ${getSizeClass()} ${className}`}
        onClick={(e) => e.stopPropagation()} 
        ref={modalRef}
      >
        {/* Close Button */}
        {showCloseButton && (
          <button 
            ref={closeButtonRef.ref}
            className={styles.modalClose} 
            onClick={handleClose}
            aria-label="Close modal"
          >
            <X size={24} />
          </button>
        )}
        
        {/* Header */}
        {(title || headerContent) && (
          <div className={styles.modalHeader}>
            {headerContent || (
              <h2 className={styles.modalTitle}>{title}</h2>
            )}
          </div>
        )}
        
        {/* Body */}
        <div className={styles.modalBody}>
          {children}
        </div>
        
        {/* Footer */}
        {footerContent && (
          <div className={styles.modalFooter}>
            {footerContent}
          </div>
        )}
      </div>
    </div>
  );
};

export default BasicModal; 