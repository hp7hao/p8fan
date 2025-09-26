import { useState, useEffect } from 'react';
import { useTranslation } from '../hooks/useTranslation';
import styles from './LanguageSelector.module.css';

const LanguageSelector = () => {
  const { currentLanguage, changeLanguage } = useTranslation();

  // Supported languages
  const languages = [
    { 
      id: 'en_US', 
      name: 'English', 
      flag: '🇺🇸',
      shortName: 'EN'
    },
    { 
      id: 'zh_CN', 
      name: '中文', 
      flag: '🇨🇳',
      shortName: 'CN'
    }
  ];

  const toggleLanguage = () => {
    const newLanguage = currentLanguage === 'en_US' ? 'zh_CN' : 'en_US';
    changeLanguage(newLanguage);
  };

  const currentLang = languages.find(l => l.id === currentLanguage);

  return (
    <div className={styles.languageSelector}>
      <div 
        className={styles.languageButton} 
        onClick={toggleLanguage} 
        title={`Switch to ${currentLanguage === 'en_US' ? '中文' : 'English'}`}
      >
        <div className={styles.languageToggleIcon}>
          {currentLang?.flag || '🇺🇸'}
        </div>
      </div>
    </div>
  );
};

export default LanguageSelector; 