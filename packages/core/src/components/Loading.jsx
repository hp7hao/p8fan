import styles from './Loading.module.css';

const Loading = ({ 
  message = 'Loading...', 
  size = 'medium', 
  variant = 'spinner',
  fullScreen = false 
}) => {
  const loadingClasses = [
    styles.loadingContainer,
    fullScreen ? styles.fullScreen : '',
    styles[size]
  ].filter(Boolean).join(' ');

  const renderSpinner = () => (
    <div className={styles.spinner}>
      <div className={styles.spinnerInner}></div>
    </div>
  );

  const renderDots = () => (
    <div className={styles.dots}>
      <div className={styles.dot}></div>
      <div className={styles.dot}></div>
      <div className={styles.dot}></div>
    </div>
  );

  const renderPulse = () => (
    <div className={styles.pulse}>
      <div className={styles.pulseInner}></div>
    </div>
  );

  const renderProgressBar = () => (
    <div className={styles.progressBar}>
      <div className={styles.progressFill}></div>
    </div>
  );

  const renderLoadingAnimation = () => {
    switch (variant) {
      case 'dots':
        return renderDots();
      case 'pulse':
        return renderPulse();
      case 'progress':
        return renderProgressBar();
      default:
        return renderSpinner();
    }
  };

  return (
    <div className={loadingClasses}>
      <div className={styles.loadingContent}>
        {renderLoadingAnimation()}
        {message && (
          <p className={styles.loadingMessage}>{message}</p>
        )}
      </div>
    </div>
  );
};

export default Loading; 