import React from 'react';
import styles from './PostCard.module.css';

const PostCard = ({ 
  post, 
  categories, 
  onPostClick, 
  onPlayGame,
  isInModal = false
}) => {
  // Handle both old and new category structures
  const categoryName = categories.find(cat => 
    cat.id === post.category_id || 
    cat.value === post.category || 
    cat.id === post.category
  )?.name || categories.find(cat => 
    cat.label === post.category || 
    cat.value === post.category
  )?.label || post.category || 'Unknown';

  const handleCardClick = () => {
    if (!isInModal && onPostClick) {
      onPostClick(post);
    }
  };

  return (
    <div 
      className={`${styles.showcaseCard} ${isInModal ? styles.showcaseCardInModal : ''}`}
      onClick={handleCardClick}
      style={{ cursor: isInModal ? 'default' : 'pointer' }}
    >
      <div className={styles.showcaseCardImage}>
        <div className={styles.cartImageContainer}>
          <img 
            src={post.cart_image_url || post.cartImage} 
            alt={post.title}
            className={styles.cartImageShowcase}
          />
        </div>
        <div className={styles.showcaseCardOverlay}>
          <button 
            className={styles.playShowcaseButton}
            onClick={(e) => {
              e.stopPropagation();
              onPlayGame(post);
            }}
          >
            ▶ Play
          </button>
        </div>
      </div>
      
      <div className={styles.showcaseCardContent}>
        <div className={styles.showcaseCardHeader}>
          <h3 className={styles.showcaseCardTitle}>{post.title}</h3>
          <span className={styles.statValue}>v{post.version}</span>
          <span className={styles.showcaseCardCategory}>{categoryName}</span>
        </div>
        
        <div className={styles.showcaseCardAuthor}>
          <span className={styles.authorLabel}>By:</span>
          <span className={styles.authorName}>{post.author}</span>
        </div>
        
        {post.tags && post.tags.length > 0 && (
          <div className={styles.showcaseCardTags}>
            {post.tags.map((tag, index) => (
              <span key={index} className={styles.showcaseTag}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCard; 