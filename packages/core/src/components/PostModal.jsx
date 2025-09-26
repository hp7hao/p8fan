import React from 'react';
import ReactMarkdown from 'react-markdown';
import BasicModal from './BasicModal';
import PostCard from './PostCard';
import styles from './PostModal.module.css';

const PostModal = ({ 
  isVisible,
  onClose,
  post,
  categories,
  onPlayGame,
  size = 'large'
}) => {
  if (!isVisible || !post) return null;

  const postCategories = categories || [
    { id: 'all', name: '全部', value: 'all', label: '全部' },
    { id: 'game', name: '游戏', value: 'game', label: '游戏' },
    { id: 'demo', name: '演示', value: 'demo', label: '演示' },
    { id: 'tool', name: '工具', value: 'tool', label: '工具' },
    { id: 'music', name: '音乐', value: 'music', label: '音乐' },
    { id: 'art', name: '艺术', value: 'art', label: '艺术' }
  ];

  const headerContent = (
    <div className={styles.postHeader}>
      <PostCard
        post={post}
        categories={postCategories}
        onPostClick={() => {}} // Empty function since we're already in detail view
        onPlayGame={onPlayGame}
        isInModal={true}
      />
    </div>
  );

  return (
    <BasicModal
      isVisible={isVisible}
      onClose={onClose}
      size={size}
      headerContent={headerContent}
      className={styles.postModal}
    >
      <div className={styles.postContent}>
        {post.markdownContent && (
          <div className={styles.markdownContent}>
            <ReactMarkdown>{post.markdownContent}</ReactMarkdown>
          </div>
        )}
      </div>
    </BasicModal>
  );
};

export default PostModal; 