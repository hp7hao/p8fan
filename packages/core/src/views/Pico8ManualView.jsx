import { useState, useEffect } from 'react';
import { useTranslation } from '../hooks';
import ReactMarkdown from 'react-markdown';
import styles from './Pico8ManualView.module.css';

const Pico8ManualView = () => {
  const { t } = useTranslation();
  const [manualContent, setManualContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Lazy load the manual content after component mounts
  useEffect(() => {
    const loadManualLazily = async () => {
      try {
        // Delay the fetch to allow drawer animation to complete
        await new Promise(resolve => setTimeout(resolve, 300));
        
        console.log('🔄 Lazy loading PICO-8 manual...');
        const response = await fetch('pico8/manual/pico8_manual_zh_CN.md');
        
        if (!response.ok) {
          throw new Error(`Failed to fetch manual: ${response.status}`);
        }
        
        const content = await response.text();
        setManualContent(content);
        setError(null);
        console.log('✅ Manual loaded successfully');
      } catch (err) {
        console.error('❌ Error loading manual:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    loadManualLazily();
  }, []);

  return (
    <div className={styles.manualViewerContainer}>
      <div className={styles.manualContent}>
        {/* Loading State */}
        {isLoading && (
          <div className={styles.manualLoadingIndicator}>
            <div className={styles.loadingSpinner}></div>
            <p>{t('manual.loading', 'Loading manual...')}</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className={styles.manualError}>
            <p className={styles.errorText}>
              {t('manual.error', 'Error loading manual: ')} {error}
            </p>
          </div>
        )}

        {/* Manual Content */}
        {!isLoading && !error && manualContent && (
          <div className={styles.manualMarkdownContent}>
            <ReactMarkdown>{manualContent}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export default Pico8ManualView; 