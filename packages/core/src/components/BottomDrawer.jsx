import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import { useFocusable, useGamepadNavigationContext } from '../hooks';
import { useGamepadComponent } from '../hooks/useGamepadComponent';
import { ChevronUp, Gamepad2 } from 'lucide-react';
import { useGlobalContext } from '../contexts/GlobalContext';
import styles from './BottomDrawer.module.css';

const BottomDrawer = ({ productId, productName, onSubViewChange, currentSubView }) => {
  const { t } = useTranslation();
  const { gAppState, updateAppState } = useGlobalContext();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [drawerHeight, setDrawerHeight] = useState(56); // Start with collapsed height (3.5rem = 56px)
  const [focusedItemIndex, setFocusedItemIndex] = useState(0);
  const touchStartY = useRef(0);
  const touchStartTime = useRef(0);
  const drawerRef = useRef(null);
  const overlayRef = useRef(null);
  const contentItemRefs = useRef([]);

  // Gamepad navigation context
  const { isConnected, addActiveComponent, removeActiveComponent } = useGamepadNavigationContext();
  
  // Focusable elements for gamepad navigation
  const drawerHandleRef = useFocusable('bottomdrawer', { autoFocus: false });

  // Register active state when drawer is expanded
  useEffect(() => {
    if (isExpanded) {
      addActiveComponent('bottomDrawerOpen');
    } else {
      removeActiveComponent('bottomDrawerOpen');
    }

    return () => {
      removeActiveComponent('bottomDrawerOpen');
    };
  }, [isExpanded, addActiveComponent, removeActiveComponent]);

  // Use centralized gamepad configuration
  const gamepadComponent = useGamepadComponent('bottomDrawer', {
    focusableElements: [drawerHandleRef.ref, ...contentItemRefs.current],
    actions: {
      toggleDrawer: () => {
        console.log('🎮 BottomDrawer: X button pressed - toggling drawer');
        toggleDrawer();
      },
      closeDrawer: () => {
        console.log('🎮 BottomDrawer: Closing drawer');
        setIsExpanded(false);
        const { collapsed } = getDrawerHeights();
        setDrawerHeight(collapsed);
      },
      // Handle navigation directions
      up: () => {
        if (!isExpanded) {
          console.log('🎮 BottomDrawer: Up navigation called but drawer not expanded');
          return;
        }
        const contentIcons = getContentIcons(productId);
        console.log('🎮 BottomDrawer: Up navigation, current index:', focusedItemIndex, 'total items:', contentIcons.length);
        setFocusedItemIndex(prev => {
          const newIndex = prev === 0 ? contentIcons.length - 1 : prev - 1;
          console.log('🎮 BottomDrawer: Up navigation, new index:', newIndex);
          return newIndex;
        });
      },
      down: () => {
        if (!isExpanded) {
          console.log('🎮 BottomDrawer: Down navigation called but drawer not expanded');
          return;
        }
        const contentIcons = getContentIcons(productId);
        console.log('🎮 BottomDrawer: Down navigation, current index:', focusedItemIndex, 'total items:', contentIcons.length);
        setFocusedItemIndex(prev => {
          const newIndex = prev === contentIcons.length - 1 ? 0 : prev + 1;
          console.log('🎮 BottomDrawer: Down navigation, new index:', newIndex);
          return newIndex;
        });
      },
      left: () => {
        if (!isExpanded) {
          console.log('🎮 BottomDrawer: Left navigation called but drawer not expanded');
          return;
        }
        const contentIcons = getContentIcons(productId);
        console.log('🎮 BottomDrawer: Left navigation, current index:', focusedItemIndex, 'total items:', contentIcons.length);
        setFocusedItemIndex(prev => {
          const newIndex = prev === 0 ? contentIcons.length - 1 : prev - 1;
          console.log('🎮 BottomDrawer: Left navigation, new index:', newIndex);
          return newIndex;
        });
      },
      right: () => {
        if (!isExpanded) {
          console.log('🎮 BottomDrawer: Right navigation called but drawer not expanded');
          return;
        }
        const contentIcons = getContentIcons(productId);
        console.log('🎮 BottomDrawer: Right navigation, current index:', focusedItemIndex, 'total items:', contentIcons.length);
        setFocusedItemIndex(prev => {
          const newIndex = prev === contentIcons.length - 1 ? 0 : prev + 1;
          console.log('🎮 BottomDrawer: Right navigation, new index:', newIndex);
          return newIndex;
        });
      },
      selectItem: () => {
        if (!isExpanded) {
          // Open drawer if closed
          console.log('🎮 BottomDrawer: Opening drawer');
          toggleDrawer();
        } else {
          // Select the focused item
          console.log('🎮 BottomDrawer: Selecting item at index', focusedItemIndex);
          const contentIcons = getContentIcons(productId);
          const focusedItem = contentIcons[focusedItemIndex];
          if (focusedItem) {
            console.log('🎮 BottomDrawer: Selected item:', focusedItem.name);
            handleContentItemClick(focusedItem.id);
          }
        }
      }
    },
    onAction: (action, event) => {
      console.log('BottomDrawer received action:', action, 'event:', event);
    },
    isActive: isExpanded // Only active when drawer is expanded
  });

  // Global navigation handler for when drawer is closed
  const globalGamepadComponent = useGamepadComponent('globalNav', {
    focusableElements: [],
    actions: {
      toggleBottomDrawer: () => {
        console.log('🎮 GlobalNav: X button pressed - opening BottomDrawer');
        toggleDrawer();
      }
    },
    onAction: (action, event) => {
      console.log('BottomDrawer GlobalNav received action:', action);
    },
    isActive: !isExpanded // Only active when drawer is closed
  });

  // Get responsive minimum height
  const getMinHeight = () => {
    if (window.innerWidth <= 480) {
      return 40; // 2.5rem = 40px
    } else if (window.innerWidth <= 768) {
      return 48; // 3rem = 48px
    } else {
      return 56; // 3.5rem = 56px
    }
  };

  // Calculate drawer heights
  const getDrawerHeights = () => {
    const viewportHeight = window.innerHeight;
    const expandedHeight = viewportHeight * 0.35; // 35vh
    const collapsedHeight = getMinHeight();
    
    return {
      collapsed: collapsedHeight,
      expanded: expandedHeight,
      maxDragDistance: expandedHeight - collapsedHeight
    };
  };

  // Handle click/touch outside drawer to close
  const handleOverlayClick = (e) => {
    if (isExpanded && !isDragging && drawerRef.current && !drawerRef.current.contains(e.target)) {
      setIsExpanded(false);
      const { collapsed } = getDrawerHeights();
      setDrawerHeight(collapsed);
    }
  };

  // Touch event handlers for drag and swipe gestures
  const handleTouchStart = (e) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartTime.current = Date.now();
  };

  const handleTouchMove = (e) => {
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - touchStartY.current;
    
    // Only start dragging when there's meaningful movement
    if (Math.abs(deltaY) < 2) return;
    
    if (!isDragging) {
      setIsDragging(true);
    }
    
    const { collapsed, expanded, maxDragDistance } = getDrawerHeights();
    
    // Calculate new height based on current state + drag
    let newHeight;
    if (isExpanded) {
      // When expanded, allow dragging down but not beyond collapsed height
      newHeight = Math.max(collapsed, Math.min(expanded, expanded - deltaY));
    } else {
      // When collapsed, allow dragging up but not beyond expanded height
      newHeight = Math.min(expanded, Math.max(collapsed, collapsed - deltaY));
    }
    
    setDrawerHeight(newHeight);
  };

  const handleTouchEnd = (e) => {
    if (!isDragging) return;
    
    const touchEndY = e.changedTouches[0].clientY;
    const touchEndTime = Date.now();
    const deltaY = touchStartY.current - touchEndY;
    const deltaTime = touchEndTime - touchStartTime.current;
    
    setIsDragging(false);
    
    // Determine if we should toggle based on drag distance or velocity
    const dragDistance = Math.abs(deltaY);
    const dragVelocity = dragDistance / deltaTime;
    
    // Toggle conditions
    const shouldToggle = dragDistance > 40 || (dragVelocity > 0.5 && dragDistance > 30);
    
    let newExpanded = isExpanded;
    if (shouldToggle) {
      if (deltaY > 0 && !isExpanded) {
        // Upward drag while collapsed - open drawer
        newExpanded = true;
      } else if (deltaY < 0 && isExpanded) {
        // Downward drag while expanded - close drawer
        newExpanded = false;
      }
    }
    
    // Animate to final height
    const { collapsed, expanded } = getDrawerHeights();
    setIsExpanded(newExpanded);
    setDrawerHeight(newExpanded ? expanded : collapsed);
  };

  // Handle click toggle
  const toggleDrawer = () => {
    const newExpanded = !isExpanded;
    const { collapsed, expanded } = getDrawerHeights();
    
    setIsExpanded(newExpanded);
    setDrawerHeight(newExpanded ? expanded : collapsed);
    
    if (newExpanded) {
      // Find the index of the current active subview
      const contentIcons = getContentIcons(productId);
      const currentSubView = gAppState.subView;
      const currentIndex = contentIcons.findIndex(item => item.id === currentSubView);
      setFocusedItemIndex(currentIndex >= 0 ? currentIndex : 0);
      console.log('🎮 BottomDrawer: Opened drawer, focused on item:', currentIndex >= 0 ? contentIcons[currentIndex].name : 'first item');
    }
  };

  // Update height when expanded state changes (for non-drag toggles)
  useEffect(() => {
    if (!isDragging) {
      const { collapsed, expanded } = getDrawerHeights();
      setDrawerHeight(isExpanded ? expanded : collapsed);
    }
  }, [isExpanded, isDragging]);

  // Update height when window resizes
  useEffect(() => {
    const handleResize = () => {
      const { collapsed, expanded } = getDrawerHeights();
      setDrawerHeight(isExpanded ? expanded : collapsed);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isExpanded]);

  // Add global click/touch event listeners when drawer is expanded
  useEffect(() => {
    if (isExpanded) {
      const handleGlobalClick = (e) => {
        if (drawerRef.current && !drawerRef.current.contains(e.target)) {
          setIsExpanded(false);
          const { collapsed } = getDrawerHeights();
          setDrawerHeight(collapsed);
        }
      };

      const handleGlobalTouch = (e) => {
        if (drawerRef.current && !drawerRef.current.contains(e.target)) {
          setIsExpanded(false);
          const { collapsed } = getDrawerHeights();
          setDrawerHeight(collapsed);
        }
      };

      // Add event listeners to document
      document.addEventListener('click', handleGlobalClick);
      document.addEventListener('touchstart', handleGlobalTouch);

      // Cleanup
      return () => {
        document.removeEventListener('click', handleGlobalClick);
        document.removeEventListener('touchstart', handleGlobalTouch);
      };
    }
  }, [isExpanded]);

  // Update focusable elements when drawer opens/closes
  useEffect(() => {
    const updateFocusableElements = () => {
      if (isExpanded && contentItemRefs.current.length > 0) {
        // Update the focusable elements array to include drawer items
        const allFocusableElements = [drawerHandleRef.ref, ...contentItemRefs.current];
        gamepadComponent.registerElements(allFocusableElements);
      } else if (!isExpanded) {
        // Reset to just the drawer handle when drawer is closed
        gamepadComponent.registerElements([drawerHandleRef.ref]);
      }
    };

    // Use a small delay to ensure refs are properly set
    const timeoutId = setTimeout(updateFocusableElements, 0);
    return () => clearTimeout(timeoutId);
  }, [isExpanded]); // Remove gamepadComponent.registerElements from dependencies

  const getContentIcons = (productId) => {
    switch (productId) {
      case 1: // PICO-8
        return [
          { id: 'explore', icon: '🎮', name: t('products.pico8.features.explore'), description: 'Explore' },
          { id: 'gallery', icon: '🛠️', name: t('products.pico8.features.gallery'), description: 'Gallery' },
          { id: 'manual', icon: '📚', name: t('products.pico8.features.manual'), description: 'Manual' },
          { id: 'publish', icon: '🚀', name: t('products.pico8.features.publish'), description: 'Work Publishing' },
          { id: 'p8edu', icon: '📚', name: t('products.pico8.features.p8edu'), description: 'PICO-8 Edu Ver' },
        ];
      case 2: // Community
        return [
          { id: 'forums', icon: '💬', name: t('products.community.features.forums'), description: 'Discussion boards' },
          { id: 'members', icon: '👥', name: t('products.community.features.members'), description: 'Community members' },
          { id: 'events', icon: '📅', name: t('products.community.features.events'), description: 'Upcoming events' },
          { id: 'challenges', icon: '🏆', name: t('products.community.features.challenges'), description: 'Competitions' },
          { id: 'news', icon: '📢', name: t('products.community.features.news'), description: 'Latest updates' },
          { id: 'collaborate', icon: '🤝', name: t('products.community.features.collaborate'), description: 'Find partners' },
        ];
      case 3: // About
        return [
          { id: 1, icon: '🚀', name: t('products.about.features.mission'), description: 'Our purpose' },
          { id: 2, icon: '👨‍💻', name: t('products.about.features.team'), description: 'Meet the team' },
          { id: 3, icon: '📖', name: t('products.about.features.story'), description: 'Our journey' },
          { id: 4, icon: '📞', name: t('products.about.features.contact'), description: 'Get in touch' },
          { id: 5, icon: '💼', name: t('products.about.features.careers'), description: 'Join us' },
          { id: 6, icon: '📄', name: t('products.about.features.legal'), description: 'Terms & Privacy' },
        ];
      default:
        return [];
    }
  };

  const handleContentItemClick = (itemId) => {
    if (onSubViewChange) {
      onSubViewChange(itemId);
    }
    setIsExpanded(false); // Close drawer after selection
    setFocusedItemIndex(0);
  };

  // Get current subview name
  const getCurrentSubViewName = () => {
    const contentIcons = getContentIcons(productId);
    const currentItem = contentIcons.find(item => item.id === gAppState.subView);
    return currentItem ? currentItem.name : t('drawer.explore') + ' ' + productName;
  };

  const contentIcons = getContentIcons(productId);

  return (
    <>
      <div className={styles.drawerPlaceholder}></div>
      <div className={styles.bottomDrawerOverlay} ref={overlayRef} onClick={handleOverlayClick}>
        <div 
          ref={drawerRef}
          className={`${styles.bottomDrawer} ${isExpanded ? styles.expanded : styles.collapsed} ${isDragging ? styles.dragging : ''}`}
          style={{
            height: `${drawerHeight}px`,
            transition: isDragging ? 'none' : 'height 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onClick={(e) => e.stopPropagation()} // Prevent overlay click when clicking drawer
        >
          {/* Drawer Handle */}
          <div 
            ref={drawerHandleRef.ref}
            className={styles.drawerHandle} 
            onClick={toggleDrawer}
          >
            <div className={styles.drawerTitle}>
              <Gamepad2 className={styles.drawerIcon} />
              <h3>{getCurrentSubViewName()}</h3>
            </div>
            <ChevronUp 
              className={`${styles.expandIcon} ${isExpanded ? styles.rotated : ''}`} 
            />
          </div>

          {/* Drawer Content */}
          <div className={styles.drawerContent}>
            <div className={styles.contentSection}>
              <div className={styles.contentGrid}>
                {contentIcons.map((item, index) => (
                  <div
                    key={item.id}
                    ref={el => contentItemRefs.current[index] = el}
                    className={`${styles.contentItem} ${
                      item.id === gAppState.subView ? styles.active : ''
                    } ${
                      index === focusedItemIndex && isConnected ? styles.gamepadFocused : ''
                    }`}
                    onClick={() => handleContentItemClick(item.id)}
                    title={item.description}
                    data-gamepad-focusable="true"
                    tabIndex={0}
                    role="button"
                    aria-label={`Select ${item.name}`}
                  >
                    <span className={styles.contentIcon}>{item.icon}</span>
                    <span className={styles.contentName}>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BottomDrawer;