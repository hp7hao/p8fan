import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useTranslation, useGameCollectionsContext } from '../hooks';
import { useGridNavigation } from '../hooks/useGridNavigation';
import { useFocusable, useGamepadNavigationContext } from '../hooks';
import styles from './Pico8GalleryView.module.css';

const Pico8GalleryView = ({ onPlayGame, onOpenForum }) => {
  const { t } = useTranslation();
  const { getCollection, loading, error } = useGameCollectionsContext();
  const { isConnected } = useGamepadNavigationContext();
  
  const [displayedGames, setDisplayedGames] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [allGames, setAllGames] = useState([]);
  
  const observer = useRef();
  const GAMES_PER_CHUNK = 24; // 6x4 grid or 4x6 depending on screen size

  // Component mount tracking
  useEffect(() => {
    console.log('🎮 Pico8Gallery: Component mounted');
    return () => {
      console.log('🎮 Pico8Gallery: Component unmounted');
    };
  }, []);

  // Memoize transformed games to avoid unnecessary re-computations
  const transformedGames = useMemo(() => {
    if (!loading && !error) {
      const featuredCollection = getCollection('featured');
      console.log('🎮 Pico8Gallery: Transforming games from collection');
      
      return featuredCollection.map((game, index) => ({
        id: game.path || index,
        title: game.name || 'Untitled Game',
        url: game.url,
        cartImage: game.thumbnailUrl || game.url,
        developer: game.developer,
        description: game.description,
        rating: game.rating,
        genre: game.genre,
        originalGame: game
      }));
    }
    return [];
  }, [loading, error, getCollection]);

  // Memoize the current displayed games chunk based on currentPage
  const currentDisplayedGames = useMemo(() => {
    if (transformedGames.length === 0) return [];
    
    const startIndex = 0;
    const endIndex = (currentPage + 1) * GAMES_PER_CHUNK;
    return transformedGames.slice(startIndex, endIndex);
  }, [transformedGames, currentPage]);

  // Memoize hasMore state
  const hasMoreGames = useMemo(() => {
    return currentDisplayedGames.length < transformedGames.length;
  }, [currentDisplayedGames.length, transformedGames.length]);

  // Use grid navigation hook (following Pico8PublishView pattern)
  const { focusedIndex, isRapidNavigating } = useGridNavigation('pico8Gallery', displayedGames, {
    onItemClick: (game) => {
      console.log('🎮 Pico8Gallery: Game selected:', game.title);
      handleGameClick(game.url);
    },
    onItemSelect: (game, index) => {
      console.log('🎮 Pico8Gallery: Game focused:', game.title, 'index:', index);
    },
    getItemTitle: (game) => game.title,
    enableRepeat: true,
    repeatDelay: 500,
    repeatInterval: 100,
    preserveFocusOnItemsChange: true // Preserve focus during infinite scroll
  });

  // Calculate grid dimensions based on current viewport
  const getGridDimensions = useCallback(() => {
    const gridElement = document.querySelector(`.${styles.cartGalleryGridUltra}`);
    if (!gridElement) return { columns: 6, rows: 4 }; // Default fallback
    
    const computedStyle = window.getComputedStyle(gridElement);
    const gridTemplateColumns = computedStyle.gridTemplateColumns;
    
    // Count the number of columns by parsing the grid-template-columns
    const columns = gridTemplateColumns.split(' ').length;
    const rows = Math.ceil(displayedGames.length / columns);
    
    console.log(`🎮 Pico8Gallery: Grid dimensions - ${columns} columns, ${rows} rows, ${displayedGames.length} games`);
    
    return { columns, rows };
  }, [displayedGames.length]);

  // Load more games when scrolling
  const loadMoreGames = useCallback(() => {
    if (loadingMore || !hasMoreGames) return;
    
    console.log('🎮 Pico8Gallery: Loading more games, current focusedIndex:', focusedIndex, 'current displayed:', displayedGames.length);
    setLoadingMore(true);
    
    // Simulate loading delay for better UX
    setTimeout(() => {
      // Get the next chunk directly from transformedGames
      const startIndex = displayedGames.length;
      const endIndex = startIndex + GAMES_PER_CHUNK;
      const nextChunk = transformedGames.slice(startIndex, endIndex);
      
      if (nextChunk.length > 0) {
        setDisplayedGames(prev => {
          const newDisplayed = [...prev, ...nextChunk];
          return newDisplayed;
        });
        setCurrentPage(prev => prev + 1);
      }
      
      setLoadingMore(false);
    }, 500);
  }, [loadingMore, hasMoreGames, displayedGames.length, focusedIndex, transformedGames]);

  // Intersection Observer for infinite scroll
  const lastGameElementRef = useCallback(node => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMoreGames) {
        loadMoreGames();
      }
    }, {
      threshold: 0.1,
      rootMargin: '100px'
    });
    
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMoreGames, loadMoreGames]);

  const handleGameClick = (gameUrl) => {
    console.log('🎮 Pico8Gallery: Game clicked, URL:', gameUrl, 'focusedIndex:', focusedIndex);
    if (onPlayGame) {
      onPlayGame(gameUrl);
    }
  };

  const handleForumClick = (e, game) => {
    e.stopPropagation(); // Prevent triggering the game click
    if (onOpenForum && game.originalGame) {
      // Extract PID from filename
      const fileName = game.originalGame.path;
      if (fileName && fileName.endsWith('.p8.png')) {
        const pid = fileName.replace('.p8.png', '');
        const forumUrl = `https://www.lexaloffle.com/bbs/?pid=${pid}#p`;
        onOpenForum(forumUrl, game.title);
      }
    }
  };

  // Track focused index changes
  useEffect(() => {
    console.log('🎮 Pico8Gallery: Focused index changed to:', focusedIndex);
  }, [focusedIndex]);

  // Load featured collection
  useEffect(() => {
    if (transformedGames.length > 0) {
      console.log('🎮 Pico8Gallery: Setting games from memoized collection');
      setAllGames(transformedGames);
      
      // Only load first chunk if we don't have any displayed games yet
      if (displayedGames.length === 0) {
        const firstChunk = transformedGames.slice(0, GAMES_PER_CHUNK);
        setDisplayedGames(firstChunk);
        setCurrentPage(1);
        setHasMore(transformedGames.length > GAMES_PER_CHUNK);
        console.log('🎮 Pico8Gallery: Loaded initial chunk with', firstChunk.length, 'games');
      }
    }
  }, [transformedGames, displayedGames.length]);

  // Track displayedGames changes for debugging
  useEffect(() => {
    console.log('🎮 Pico8Gallery: displayedGames changed, length:', displayedGames.length, 'focusedIndex:', focusedIndex);
    if (displayedGames.length > 0) {
      console.log('🎮 Pico8Gallery: First few game IDs:', displayedGames.slice(0, 3).map(g => g.id));
    }
  }, [displayedGames, focusedIndex]);

  // Loading state
  if (loading) {
    return (
      <div className={styles.galleryUltraCompact}>
        <div className={styles.galleryContentUltra}>
          <div className={styles.galleryHeaderUltra}>
            <h2>Loading Gallery...</h2>
            <div className={styles.loadingSpinner}></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={styles.galleryUltraCompact}>
        <div className={styles.galleryContentUltra}>
          <div className={styles.galleryHeaderUltra}>
            <h2>Error Loading Gallery</h2>
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  // No games found
  if (allGames.length === 0) {
    return (
      <div className={styles.galleryUltraCompact}>
        <div className={styles.galleryContentUltra}>
          <div className={styles.galleryHeaderUltra}>
            <h2>No Games Found</h2>
            <p>The featured collection appears to be empty.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.galleryUltraCompact}>
      <div className={styles.galleryContentUltra}>
        <div className={styles.cartGalleryGridUltra} data-grid="pico8Gallery">
          {displayedGames.map((game, index) => {
            const isLast = index === displayedGames.length - 1;
            
            return (
              <div 
                key={`${game.id}-${index}`}
                ref={isLast ? lastGameElementRef : null}
                className={`${styles.cartGalleryItemUltra} ${index === focusedIndex && isConnected && focusedIndex >= 0 ? styles.focused : ''}`}
                onClick={() => handleGameClick(game.url)}
                title={`${game.title}${game.developer ? ` by ${game.developer}` : ''}${game.rating ? ` (Rating: ${game.rating})` : ''}`}
                data-item-index={index}
                data-grid="pico8Gallery"
                data-game-index={index}
                tabIndex={index === focusedIndex && isConnected && focusedIndex >= 0 ? 0 : -1}
              >
                <div className={styles.cartGalleryImageContainerUltra}>
                  <img 
                    src={game.cartImage} 
                    alt={`${game.title} cart`}
                    className={styles.cartGalleryImageUltra}
                    loading="lazy"
                    onError={(e) => {
                      // Fallback if image doesn't load
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className={styles.cartGalleryFallbackUltra} style={{ display: 'none' }}>
                    <div className={styles.cartGalleryIconUltra}>🎮</div>
                  </div>
                  <div className={styles.cartGalleryOverlayUltra}>
                    <div className={styles.cartGalleryPlayUltra}>▶</div>
                    <div className={styles.cartGalleryTitleUltra}>{game.title}</div>
                    {game.developer && (
                      <div className={styles.cartGalleryDeveloperUltra}>by {game.developer}</div>
                    )}
                    {/* Forum button */}
                    {onOpenForum && game.originalGame && game.originalGame.path && game.originalGame.path.endsWith('.p8.png') && (
                      <button 
                        className={styles.cartGalleryForumUltra}
                        onClick={(e) => handleForumClick(e, game)}
                      >
                        💬
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {loadingMore && (
          <div className={styles.loadingMore}>
            <div className={`${styles.loadingSpinner} ${styles.small}`}></div>
            <p>Loading more games...</p>
          </div>
        )}
        
      </div>
    </div>
  );
};

export default Pico8GalleryView; 