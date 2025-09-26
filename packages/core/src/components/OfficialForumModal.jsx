import React from 'react';
import BasicModal from './BasicModal';
import styles from './OfficialForumModal.module.css';

const OfficialForumModal = ({ 
  isVisible,
  onClose,
  forumUrl,
  gameTitle,
  size = 'fullscreen'
}) => {
  if (!isVisible) return null;

  const headerContent = (
    <div className={styles.forumHeader}>
      <h3 className={styles.forumTitle}>PICO-8 官方论坛</h3>
      {gameTitle && <span className={styles.gameTitle}>- {gameTitle}</span>}
    </div>
  );

  return (
    <BasicModal
      isVisible={isVisible}
      onClose={onClose}
      size={size}
      headerContent={headerContent}
      className={styles.officialForumModal}
    >
      <div className={styles.forumContent}>
        <iframe 
          src={forumUrl}
          title="PICO-8 Official Forum"
          className={styles.forumIframe}
          frameBorder="0"
          allowFullScreen
        />
      </div>
    </BasicModal>
  );
};

export default OfficialForumModal; 