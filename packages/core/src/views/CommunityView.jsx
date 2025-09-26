import { ProductContainer, BottomDrawer } from '../components';
import styles from './CommunityView.module.css';

const CommunityView = () => {
  return (
    <div className={styles.productViewLayout}>
      <ProductContainer>
        <div className={styles.productView}>
          <div className={styles.viewHeader}>
            <div className={styles.viewIcon}>👥</div>
            <h1>社群</h1>
            <p className={styles.viewSubtitle}>Connect with Fellow Developers</p>
          </div>
          
          <div className={styles.viewContent}>
            <div className={styles.placeholderCard}>
              <h2>Welcome to Our Community!</h2>
              <p>Join our vibrant community of developers, creators, and game enthusiasts.</p>
              <div className={styles.featureList}>
                <div className={styles.featureItem}>
                  <span className={styles.featureIcon}>💬</span>
                  <span>Discussion Forums</span>
                </div>
                <div className={styles.featureItem}>
                  <span className={styles.featureIcon}>🤝</span>
                  <span>Collaboration Hub</span>
                </div>
                <div className={styles.featureItem}>
                  <span className={styles.featureIcon}>📚</span>
                  <span>Resource Sharing</span>
                </div>
                <div className={styles.featureItem}>
                  <span className={styles.featureIcon}>🎯</span>
                  <span>Events & Challenges</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ProductContainer>
      <BottomDrawer productId={5} productName="社群" />
    </div>
  );
};

export default CommunityView; 