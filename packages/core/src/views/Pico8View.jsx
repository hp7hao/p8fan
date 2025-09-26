import { useTranslation, useGlobalContext } from '../hooks';
import { useState, useEffect } from 'react';
import ProductView from './ProductView';
import Pico8ExploreView from './Pico8ExploreView';
import Pico8GalleryView from './Pico8GalleryView';
import Pico8ManualView from './Pico8ManualView';
import Pico8PublishView from './Pico8PublishView';
import Pico8EduView from './Pico8EduView';
import styles from './Pico8View.module.css';

const Pico8View = ({ onPlayGame, onOpenForum }) => {
  const { gAppState, updateAppState } = useGlobalContext();
  const { t } = useTranslation();
  
  // Ensure we're on the pico8 product when this view loads
  useEffect(() => {
    if (gAppState.product !== 'pico8') {
      updateAppState({ product: 'pico8' });
    }
  }, [gAppState.product, updateAppState]);

  // Get current subview from global state, default to 'explore' if not set
  const currentSubView = gAppState.subView || 'explore';

  const handleSubViewChange = (subViewId) => {
    updateAppState({ subView: subViewId });
  };

  const renderCurrentSubView = () => {
    switch (currentSubView) {
      case 'explore':
        return <Pico8ExploreView onPlayGame={onPlayGame} onOpenForum={onOpenForum} />;
      case 'gallery':
        return <Pico8GalleryView onPlayGame={onPlayGame} onOpenForum={onOpenForum} />;
      case 'manual':
        return <Pico8ManualView />;
      case 'publish':
        return <Pico8PublishView onPlayGame={onPlayGame} />;
      case 'p8edu':
        return <Pico8EduView />;
      default:
        return <Pico8ExploreView onPlayGame={onPlayGame} onOpenForum={onOpenForum} />;
    }
  };

  return (
    <ProductView 
      productId={1}
      productName={t('products.pico8.name')}
      onSubViewChange={handleSubViewChange}
      currentSubView={currentSubView}
      className={styles.pico8View}
    >
      <div className={styles.pico8Content}>
        {renderCurrentSubView()}
      </div>
    </ProductView>
  );
};

export default Pico8View; 