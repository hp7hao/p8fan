import { useState, useEffect, createContext, useContext } from 'react';

// Translation context
const TranslationContext = createContext();

// Translation provider component
export const TranslationProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState('zh_CN');
  const [translations, setTranslations] = useState({});

  // Load translation files
  useEffect(() => {
    const loadTranslations = async () => {
      try {
        const enTranslations = await import('../../locales/en_US.json');
        const zhTranslations = await import('../../locales/zh_CN.json');
        
        setTranslations({
          en_US: enTranslations.default,
          zh_CN: zhTranslations.default
        });
      } catch (error) {
        console.error('Failed to load translations:', error);
      }
    };

    loadTranslations();
  }, []);

  // Apply language-specific CSS classes
  useEffect(() => {
    const body = document.body;
    
    // Remove existing language classes
    body.classList.remove('lang-en', 'lang-zh');
    
    // Add current language class
    if (currentLanguage === 'zh_CN') {
      body.classList.add('lang-zh');
    } else {
      body.classList.add('lang-en');
    }
  }, [currentLanguage]);

  // Get translation function
  const t = (key, params = {}) => {
    const keys = key.split('.');
    let translation = translations[currentLanguage];
    
    // Navigate through nested object
    for (const k of keys) {
      if (translation && typeof translation === 'object') {
        translation = translation[k];
      } else {
        // Fallback to English if key not found
        translation = translations['en_US'];
        for (const k of keys) {
          if (translation && typeof translation === 'object') {
            translation = translation[k];
          } else {
            return key; // Return key if translation not found
          }
        }
        break;
      }
    }

    // Replace parameters in translation
    if (typeof translation === 'string' && Object.keys(params).length > 0) {
      return translation.replace(/\{(\w+)\}/g, (match, param) => {
        return params[param] || match;
      });
    }

    return translation || key;
  };

  // Change language function
  const changeLanguage = (languageId) => {
    setCurrentLanguage(languageId);
  };

  const value = {
    currentLanguage,
    changeLanguage,
    t,
    translations
  };

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};

// Custom hook to use translation
export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
}; 