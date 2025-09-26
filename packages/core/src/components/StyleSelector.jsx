import { useState, useEffect } from 'react';
import styles from './StyleSelector.module.css';

const StyleSelector = ({ onThemeChange }) => {
  const [selectedTheme, setSelectedTheme] = useState('light');

  // PICO-8 authentic light and dark themes
  const themes = [
    { 
      id: 'dark', 
      name: 'Dark', 
      primary: '#ff004d', // PICO-8 Red
      secondary: '#00e436', // PICO-8 Green
      accent: '#29adff', // PICO-8 Blue
      bg1: '#1d2b53', // PICO-8 Dark Blue
      bg2: '#000000', // PICO-8 Black
      text: '#fff1e8' // PICO-8 White text for dark theme
    },
    { 
      id: 'light', 
      name: 'Light', 
      primary: '#ff004d', // PICO-8 Red
      secondary: '#008751', // PICO-8 Dark Green
      accent: '#29adff', // PICO-8 Blue
      bg1: '#fff1e8', // PICO-8 White
      bg2: '#c2c3c7', // PICO-8 Light Gray
      text: '#000000' // PICO-8 Black text for light theme
    }
  ];

  // Apply theme to CSS variables
  useEffect(() => {
    const theme = themes.find(t => t.id === selectedTheme);
    if (theme) {
      const root = document.documentElement;
      root.style.setProperty('--primary-color', theme.primary);
      root.style.setProperty('--secondary-color', theme.secondary);
      root.style.setProperty('--accent-color', theme.accent);
      root.style.setProperty('--bg-color-1', theme.bg1);
      root.style.setProperty('--bg-color-2', theme.bg2);
      root.style.setProperty('--text-color', theme.text);
      
      if (onThemeChange) {
        onThemeChange(theme);
      }
    }
  }, [selectedTheme, onThemeChange]);

  const toggleTheme = () => {
    setSelectedTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  };

  const currentTheme = themes.find(t => t.id === selectedTheme);

  return (
    <div className={styles.styleSelector}>
      <div 
        className={styles.styleButton} 
        onClick={toggleTheme} 
        title={`Switch to ${selectedTheme === 'dark' ? 'Light' : 'Dark'} Theme`}
      >
        <div className={styles.themeToggleIcon}>
          {selectedTheme === 'dark' ? '🌙' : '☀️'}
        </div>
      </div>
    </div>
  );
};

export default StyleSelector; 