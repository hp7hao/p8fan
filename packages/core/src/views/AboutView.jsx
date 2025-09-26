import { useTranslation } from '../hooks';
import { ProductContainer } from '../components';
import styles from './AboutView.module.css';

const AboutView = () => {
  const { t } = useTranslation();

  return (
    <div className={styles.productViewLayout}>
      <ProductContainer>
        <div className={styles.productView}>
          <div className={styles.viewHeader}>
            <div className={styles.viewIcon}>ℹ️</div>
            <h1>{t('products.about.name')}</h1>
            <p className={styles.viewSubtitle}>{t('products.about.subtitle')}</p>
          </div>
          
          <div className={styles.viewContent}>
            <div className={styles.placeholderCard}>
              <p>{t('products.about.description')}</p>
            </div>
          </div>
        </div>
      </ProductContainer>
    </div>
  );
};

export default AboutView; 