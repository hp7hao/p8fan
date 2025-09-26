import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation, useGameCollectionsContext } from '../hooks';
import { useFocusable, useGamepadNavigationContext } from '../hooks';
import { useGamepadComponent } from '../hooks/useGamepadComponent';
import styles from './Pico8ExploreView.module.css';

const Pico8ExploreView = ({ onPlayGame, onOpenForum }) => {
  const { t } = useTranslation();
  const { getCollection, loading, error } = useGameCollectionsContext();
  
  const [featuredGames, setFeaturedGames] = useState([]);
  const [currentGame, setCurrentGame] = useState(null);
  const [nextGame, setNextGame] = useState(null);
  const [isThrown, setIsThrown] = useState(false);
  const [throwDirection, setThrowDirection] = useState({ x: 0, y: 0 });
  const [isDropping, setIsDropping] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [focusedButtonIndex, setFocusedButtonIndex] = useState(0);
  
  const containerRef = useRef(null);
  const cartRef = useRef(null);
  const startPoint = useRef({ x: 0, y: 0 });
  const endPoint = useRef({ x: 0, y: 0 });
  const isSwipeActive = useRef(false);
  const swipeStartTime = useRef(0);

  // Gamepad navigation context
  const { isConnected, addActiveComponent, removeActiveComponent } = useGamepadNavigationContext();
  
  // Focusable elements for gamepad navigation
  const playButtonRef = useFocusable('pico8explore', { autoFocus: false });
  const forumButtonRef = useFocusable('pico8explore', { autoFocus: false });

  // Register component as active for gamepad input
  useEffect(() => {
    addActiveComponent('pico8Explore');
    return () => removeActiveComponent('pico8Explore');
  }, [addActiveComponent, removeActiveComponent]);

  // Right stick state for throwing
  const rightStickState = useRef({ x: 0, y: 0 });
  const lastThrowTime = useRef(0);
  const throwCooldown = 1000; // 1 second cooldown between throws

  // 获取随机游戏
  const getRandomGame = () => {
    if (featuredGames.length === 0) return null;
    
    let availableGames = featuredGames;
    if (currentGame) {
      availableGames = featuredGames.filter(game => game.id !== currentGame.id);
    }
    
    return availableGames[Math.floor(Math.random() * availableGames.length)];
  };

  // 扔出卡带
  const throwCart = (direction) => {
    if (isThrown || isDropping) return;
    
    setThrowDirection(direction);
    setIsThrown(true);
    
    // 准备新游戏
    const newGame = getRandomGame();
    setNextGame(newGame);
    
    // 预加载新游戏图片
    if (newGame && newGame.cartImage) {
      const img = new Image();
      img.src = newGame.cartImage;
    }
    
    // 卡带飞出后显示新游戏，延迟要匹配CSS动画时长
    setTimeout(() => {
      setCurrentGame(newGame);
      setImageLoaded(false);
      setIsDropping(true);
    }, 300); // 减少到0.3s
    
    // 重置状态，给足够时间让新卡带完全就位
    setTimeout(() => {
      setIsThrown(false);
      setIsDropping(false);
      setNextGame(null); // 清理nextGame状态
    }, 700); // 减少到0.7s总时间
  };

  // Use centralized gamepad configuration
  const gamepadComponent = useGamepadComponent('pico8Explore', {
    focusableElements: [playButtonRef.ref, forumButtonRef.ref],
    actions: {
      previousButton: () => {
        setFocusedButtonIndex(prev => prev === 0 ? 1 : 0);
      },
      nextButton: () => {
        setFocusedButtonIndex(prev => prev === 1 ? 0 : 1);
      },
      confirmAction: () => {
        if (focusedButtonIndex === 0) {
          // Play button
          handlePlayClick({ stopPropagation: () => {} });
        } else if (focusedButtonIndex === 1) {
          // Forum button
          handleForumClick({ stopPropagation: () => {} });
        }
      },
      goBack: () => {
        // Could be used to go back to previous view or close modals
        console.log('Go back action triggered');
      },
      throwCardX: (event) => {
        const { value } = event.detail;
        rightStickState.current.x = value;
        checkForThrow();
      },
      throwCardY: (event) => {
        const { value } = event.detail;
        rightStickState.current.y = value;
        checkForThrow();
      }
    },
    onAction: (action, event) => {
      console.log('Pico8ExploreView received action:', action);
    }
  });

  // Check if right stick movement should trigger a throw
  const checkForThrow = useCallback(() => {
    const { x, y } = rightStickState.current;
    const deadzone = 0.5;
    const now = Date.now();
    
    // Only process if we're not already throwing or dropping, and enough time has passed
    if (!isThrown && !isDropping && (now - lastThrowTime.current) > throwCooldown) {
      if (Math.abs(x) > deadzone || Math.abs(y) > deadzone) {
        // Calculate throw direction based on stick position
        const throwDirection = {
          x: x * 3, // Scale the direction
          y: y * 3
        };
        
        console.log('🎮 Right stick throw:', throwDirection);
        lastThrowTime.current = now;
        throwCart(throwDirection);
      }
    }
  }, [isThrown, isDropping, throwCart]);

  // 计算滑动方向和速度
  const calculateSwipeVector = (start, end, duration) => {
    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const speed = distance / duration; // 像素/毫秒
    
    // 归一化方向向量
    const normalizedX = distance > 0 ? deltaX / distance : 0;
    const normalizedY = distance > 0 ? deltaY / distance : 0;
    
    return {
      x: normalizedX * Math.min(speed * 2, 3), // 限制最大速度
      y: normalizedY * Math.min(speed * 2, 3),
      distance,
      speed
    };
  };

  // 初始化游戏列表
  useEffect(() => {
    if (!loading && !error) {
      const featured = getCollection('featured');
      const processedGames = featured
        .filter(game => game.name && game.path)
        .slice(0, 100)
        .map(game => ({
          id: game.path,
          title: game.name,
          author: game.developer || 'Unknown',
          cartUrl: game.url,
          cartImage: game.thumbnailUrl || game.url,
          // remove preceeding ./ and ending .p8.png or .p8
          forumUrl: `https://www.lexaloffle.com/bbs/?pid=${game.path.replace('./', '').replace('.p8.png', '').replace('.p8', '')}#p`,
          originalGame: game
        }));

      setFeaturedGames(processedGames);
      
      // 初始化第一个游戏
      if (processedGames.length > 0 && !currentGame) {
        const firstGame = processedGames[Math.floor(Math.random() * processedGames.length)];
        setCurrentGame(firstGame);
        setImageLoaded(false);
      }
    }
  }, [loading, error, getCollection, currentGame]);

  // Set up non-passive event listeners for touch events
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleTouchStart = (e) => {
      if (isThrown || isDropping) return;
      
      const touch = e.touches[0];
      startPoint.current = { x: touch.clientX, y: touch.clientY };
      endPoint.current = { x: touch.clientX, y: touch.clientY };
      isSwipeActive.current = true;
      swipeStartTime.current = Date.now();
    };

    const handleTouchMove = (e) => {
      if (!isSwipeActive.current) return;
      
      const touch = e.touches[0];
      endPoint.current = { x: touch.clientX, y: touch.clientY };
      
      // Only prevent default if we're in an active swipe
      e.preventDefault();
    };

    const handleTouchEnd = (e) => {
      if (!isSwipeActive.current) return;
      
      isSwipeActive.current = false;
      const swipeDuration = Date.now() - swipeStartTime.current;
      
      const swipeVector = calculateSwipeVector(
        startPoint.current,
        endPoint.current,
        swipeDuration
      );
      
      // 检查是否为有效滑动（最小距离和速度）
      if (swipeVector.distance > 50 && swipeVector.speed > 0.3) {
        throwCart(swipeVector);
      }
    };

    // Add event listeners with non-passive option
    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isThrown, isDropping, featuredGames, currentGame]);

  // 图片加载处理
  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  // 预加载下一个游戏图片
  const preloadNextImage = (game) => {
    if (game && game.cartImage) {
      const img = new Image();
      img.src = game.cartImage;
    }
  };

  // 开始滑动
  const startSwipe = (clientX, clientY) => {
    if (isThrown || isDropping) return;
    
    startPoint.current = { x: clientX, y: clientY };
    endPoint.current = { x: clientX, y: clientY };
    isSwipeActive.current = true;
    swipeStartTime.current = Date.now();
  };

  // 滑动中
  const updateSwipe = (clientX, clientY) => {
    if (!isSwipeActive.current) return;
    
    endPoint.current = { x: clientX, y: clientY };
  };

  // 结束滑动
  const endSwipe = () => {
    if (!isSwipeActive.current) return;
    
    isSwipeActive.current = false;
    const swipeDuration = Date.now() - swipeStartTime.current;
    
    const swipeVector = calculateSwipeVector(
      startPoint.current,
      endPoint.current,
      swipeDuration
    );
    
    // 检查是否为有效滑动（最小距离和速度）
    if (swipeVector.distance > 50 && swipeVector.speed > 0.3) {
      throwCart(swipeVector);
    }
  };

  // 鼠标事件 - keep preventDefault for mouse events as they're not passive by default
  const handleMouseDown = (e) => {
    e.preventDefault();
    startSwipe(e.clientX, e.clientY);
  };

  const handleMouseMove = (e) => {
    if (!isSwipeActive.current) return;
    e.preventDefault();
    updateSwipe(e.clientX, e.clientY);
  };

  const handleMouseUp = (e) => {
    e.preventDefault();
    endSwipe();
  };

  // Fallback touch events for React synthetic events
  const handleTouchStart = (e) => {
    if (isThrown || isDropping) return;
    const touch = e.touches[0];
    startSwipe(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e) => {
    if (!isSwipeActive.current) return;
    const touch = e.touches[0];
    updateSwipe(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = (e) => {
    if (!isSwipeActive.current) return;
    endSwipe();
  };

  // 游戏操作
  const handlePlayClick = (e) => {
    e.stopPropagation();
    if (currentGame && onPlayGame) {
      onPlayGame(currentGame.cartUrl);
    }
  };

  const handleForumClick = (e) => {
    e.stopPropagation();
    if (currentGame && onOpenForum) {
      onOpenForum(currentGame.forumUrl, currentGame.title);
    }
  };

  // 加载状态
  if (loading) {
    return (
      <div className={styles.swipeCartView}>
        <div className={styles.loadingSpinner}></div>
      </div>
    );
  }

  // 错误状态
  if (error) {
    return (
      <div className={styles.swipeCartView}>
        <div className={styles.errorPlaceholder}>⚠️</div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={styles.swipeCartView}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* 滑动提示 */}
      <div className={styles.exploreSwipeHint}>
        <p>{t('swipeToExplore')}</p>
      </div>

      {/* 主卡带 */}
      <div 
        ref={cartRef}
        className={`${styles.mainCart} ${isThrown ? styles.thrown : ''} ${isDropping ? styles.dropping : ''}`}
        style={{
          '--throw-x': throwDirection.x, 
          '--throw-y': throwDirection.y 
        }}
      >
        {currentGame && currentGame.cartImage ? (
          <img 
            src={currentGame.cartImage} 
            alt=""
            onLoad={handleImageLoad}
            style={{
              opacity: imageLoaded ? 1 : 0,
              transition: 'opacity 0.3s ease'
            }}
          />
        ) : (
          <div className={styles.cartPlaceholder}>?</div>
        )}
        
        {!imageLoaded && currentGame && (
          <div className={styles.imageLoading}>
            <div className={`${styles.loadingSpinner} ${styles.small}`}></div>
          </div>
        )}
      </div>

      {/* 游戏操作按钮 */}
      {currentGame && (
        <div className={styles.cartActions}>
          <button 
            ref={playButtonRef.ref}
            className={`${styles.playButton} ${
              focusedButtonIndex === 0 && isConnected ? styles.gamepadFocused : ''
            }`}
            onClick={handlePlayClick}
            disabled={isThrown || isDropping}
          >
            <span>▶</span>
          </button>
          <button 
            ref={forumButtonRef.ref}
            className={`${styles.forumButton} ${
              focusedButtonIndex === 1 && isConnected ? styles.gamepadFocused : ''
            }`}
            onClick={handleForumClick}
            disabled={isThrown || isDropping}
          >
            <span>💬</span>
          </button>
        </div>
      )}

      {/* 新游戏掉落 */}
      {isDropping && nextGame && (
        <div className={styles.fallingCart}>
          <img src={nextGame.cartImage} alt="" />
        </div>
      )}
    </div>
  );
};

export default Pico8ExploreView; 