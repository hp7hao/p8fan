import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from '../hooks';
import { useGridNavigation } from '../hooks/useGridNavigation';
import { useGamepadNavigationContext } from '../hooks';
import { PostCard, PostModal } from '../components';
import styles from './Pico8PublishView.module.css';

const Pico8PublishView = ({ onPlayGame }) => {
  const { t } = useTranslation();
  const { isConnected } = useGamepadNavigationContext();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('latest');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [users, setUsers] = useState([]);

  // Load posts from src/data/manxiangsu/posts/
  useEffect(() => {
    const loadPosts = async () => {
      try {
        setLoading(true);
        
        // Load users data
        const usersResponse = await fetch('manxiangsu/users.json');
        const usersData = await usersResponse.json();
        setUsers(usersData);
        
        // Load posts index to get list of all post directories
        let postDirectories = [];
        
        try {
          const indexResponse = await fetch('manxiangsu/index.json');
          const indexData = await indexResponse.json();
          postDirectories = indexData.posts || [];
          console.log(`📋 Loaded ${postDirectories.length} post directories from index`);
        } catch (indexError) {
          console.warn('Posts index not found, falling back to known directories');
        }
        
        // Load all posts dynamically
        const loadedPosts = [];
        
        for (const postId of postDirectories) {
          try {
            // Load JSON data
            const jsonResponse = await fetch(`manxiangsu/posts/${postId}/post.json`);
            const jsonData = await jsonResponse.json();
            
            // Load and merge content files from contents array
            let mergedContent = '';
            
            if (jsonData.contents && jsonData.contents.length > 0) {
              // Use the exact order given by the contents array (no sorting)
              const contentsInOrder = jsonData.contents;
              
              // Add a header if there are multiple content parts
              if (contentsInOrder.length > 1) {
                mergedContent += `# ${jsonData.title}\n\n`;
                mergedContent += `*此文章包含 ${contentsInOrder.length} 个部分*\n\n`;
                mergedContent += '---\n\n';
              }
              
              // Load and merge all content files
              for (let i = 0; i < contentsInOrder.length; i++) {
                const contentItem = contentsInOrder[i];
                try {
                  const contentResponse = await fetch(`manxiangsu/posts/${postId}/${contentItem.file}`);
                  const contentText = await contentResponse.text();
                  
                  // Add part header for multiple content files
                  if (contentsInOrder.length > 1) {
                    mergedContent += `*来源: ${contentItem.file} | 日期: ${contentItem.date}*\n\n`;
                  }
                  
                  mergedContent += contentText;
                  
                  // Add clear separation between parts (except for the last one)
                  if (i < contentsInOrder.length - 1) {
                    mergedContent += '\n\n';
                    mergedContent += '---\n\n';
                  }
                } catch (contentError) {
                  console.error(`Error loading content file ${contentItem.file} for post ${postId}:`, contentError);
                }
              }
            } else {
              // Fallback to loading post.md if no contents array
              try {
                const mdResponse = await fetch(`manxiangsu/posts/${postId}/post.md`);
                mergedContent = await mdResponse.text();
              } catch (mdError) {
                console.error(`Error loading post.md for post ${postId}:`, mdError);
                mergedContent = 'Content not available';
              }
            }
            
            // Find user data
            const userData = usersData.find(user => user.name === jsonData.author) || { name: jsonData.author };
            
            // Determine cart image path - use the first game file if available
            let cartImagePath = '/default-cart.png';
            if (jsonData.games && jsonData.games.length > 0) {
              const gameFile = jsonData.games[0];
              if (gameFile.startsWith('game:')) {
                cartImagePath = `/pico8/games/${gameFile.substring(5)}`;
              }
            }
            
            // Determine category based on tags or default to 'game'
            let category = 'game';
            if (jsonData.tags) {
              if (jsonData.tags.includes('教程')) category = 'tutorial';
              else if (jsonData.tags.includes('工具')) category = 'tool';
              else if (jsonData.tags.includes('音乐')) category = 'music';
              else if (jsonData.tags.includes('艺术')) category = 'art';
            }
            
            const post = {
              id: postId,
              title: jsonData.title,
              author: jsonData.author,
              authorData: userData,
              description: mergedContent.split('\n').slice(0, 3).join(' ').replace(/[#*]/g, '').trim().substring(0, 150) + '...',
              version: jsonData.version,
              tags: jsonData.tags || [],
              date: new Date(jsonData.date).getTime(),
              category: category,
              cartImage: cartImagePath,
              cart_image_url: cartImagePath,
              category_id: category,
              markdownContent: mergedContent,
              games: jsonData.games || [],
              contents: jsonData.contents || []
            };
            
            loadedPosts.push(post);
          } catch (postError) {
            console.error(`Error loading post ${postId}:`, postError);
            // Continue loading other posts even if one fails
          }
        }
        
        // Sort by date (latest first)
        loadedPosts.sort((a, b) => b.date - a.date);
        
        setPosts(loadedPosts);
        setLoading(false);
      } catch (err) {
        console.error('Error loading posts:', err);
        setError('Failed to load posts');
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  const handlePostClick = (post) => {
    setSelectedPost(post);
  };

  const handleCloseDetail = () => {
    setSelectedPost(null);
  };

  const handlePlayGame = (post) => {
    // Handle playing the game - pass the cart URL
    console.log('Playing game:', post.title);
    if (onPlayGame && post.games && post.games.length > 0) {
      // Extract the game file from the games array
      const gameFile = post.games[0];
      let cartUrl = post.cartImage;
      
      if (gameFile && gameFile.startsWith('game:')) {
        cartUrl = `/pico8/games/${gameFile.substring(5)}`;
      }
      
      console.log('Cart URL:', cartUrl);
      onPlayGame(cartUrl);
    }
  };

  const categories = [
    { id: 'all', name: '全部', value: 'all', label: '全部' },
    { id: 'game', name: '游戏', value: 'game', label: '游戏' },
    { id: 'tutorial', name: '教程', value: 'tutorial', label: '教程' },
    { id: 'tool', name: '工具', value: 'tool', label: '工具' },
    { id: 'music', name: '音乐', value: 'music', label: '音乐' },
    { id: 'art', name: '艺术', value: 'art', label: '艺术' }
  ];

  // Filter and sort posts
  const filteredPosts = useMemo(() => {
    return posts.filter(post => 
      selectedCategory === 'all' || post.category === selectedCategory
    );
  }, [posts, selectedCategory]);

  const sortedPosts = useMemo(() => {
    return [...filteredPosts].sort((a, b) => {
      return b.date - a.date;
    });
  }, [filteredPosts]);

  // Use grid navigation hook
  const { focusedIndex, isRapidNavigating } = useGridNavigation('pico8Publish', sortedPosts, {
    onItemClick: (post) => {
      console.log('🎮 Pico8Publish: Post selected:', post.title);
      setSelectedPost(post);
    },
    onItemSelect: (post, index) => {
      console.log('🎮 Pico8Publish: Post focused:', post.title, 'index:', index);
    },
    getItemTitle: (post) => post.title,
    enableRepeat: true,
    repeatDelay: 500,
    repeatInterval: 100
  });

  if (loading) {
    return (
      <div className={styles.showcaseViewContainer}>
        <div className={styles.showcaseContent}>
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinner}></div>
            <p>正在加载发布内容...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.showcaseViewContainer}>
        <div className={styles.showcaseContent}>
          <div className={styles.errorContainer}>
            <p>加载失败: {error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.showcaseViewContainer}>
      <div className={styles.showcaseContent}>
        {/* Posts Grid */}
        {!loading && !error && (
          <>
            {filteredPosts.length === 0 ? (
              <div className={styles.emptyState}>
                <h2>暂无发布内容</h2>
                <p>还没有任何游戏或项目发布。成为第一个发布者吧！</p>
              </div>
            ) : (
              <div className={styles.showcaseGrid} data-grid="pico8Publish">
                {sortedPosts.map((post, index) => (
                  <div
                    key={post.id}
                    data-item-index={index}
                    data-grid="pico8Publish"
                    className={`${styles.postCardWrapper} ${index === focusedIndex && isConnected ? styles.focused : ''}`}
                  >
                    <PostCard
                      post={post}
                      categories={categories}
                      onPostClick={handlePostClick}
                      onPlayGame={handlePlayGame}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Post Modal */}
      <PostModal
        isVisible={!!selectedPost}
        onClose={handleCloseDetail}
        size="fullscreen"
        post={selectedPost}
        categories={categories}
        onPlayGame={handlePlayGame}
      />
    </div>
  );
};

export default Pico8PublishView; 