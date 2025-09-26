import React from 'react';
import { Menu, X } from 'lucide-react';
import StyleSelector from './StyleSelector';
import styles from './Header.module.css';

const Header = ({ toggleSidebar, isSidebarOpen }) => {
  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <button 
          className={`${styles.menuButton} ${styles.pixelButton}`} 
          onClick={toggleSidebar}
          aria-label="Toggle menu"
        >
          {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        
        <div className={styles.headerTitle}>
          <h1 className={styles.pixelText}>ManXiangSu</h1>
          <span className={`${styles.headerSubtitle} ${styles.pixelText}`}>Creative Digital Platform</span>
        </div>
        
        <div className={styles.headerActions}>
          <StyleSelector />
        </div>
      </div>
    </header>
  );
};

export default Header; 