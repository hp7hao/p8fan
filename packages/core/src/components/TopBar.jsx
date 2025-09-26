import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '../hooks/useTranslation';
import { useFocusable, useGamepadNavigationContext } from '../hooks';
import { useGamepadComponent } from '../hooks/useGamepadComponent';
import StyleSelector from './StyleSelector';
import LanguageSelector from './LanguageSelector';
import GamepadIndicator from './GamepadIndicator';
import styles from './TopBar.module.css';

const TopBar = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState({ id: 1, name: 'PICO-8', icon: '🎮' });
  const [dropdownFocusedIndex, setDropdownFocusedIndex] = useState(0);
  const dropdownRef = useRef(null);
  
  // Gamepad navigation context
  const { isConnected, addActiveComponent, removeActiveComponent } = useGamepadNavigationContext();
  
  // Focusable elements for gamepad navigation
  const productButtonRef = useFocusable('topbar', { autoFocus: false });
  const dropdownItemRefs = useRef([]);

  const products = [
    { id: 1, name: t('products.pico8.name'), icon: '🎮', path: '/pico8' },
    { id: 3, name: t('products.about.name'), icon: 'ℹ️', path: '/about' },
  ];

  // Register active state when dropdown is open
  useEffect(() => {
    if (isDropdownOpen) {
      addActiveComponent('topBarDropdownOpen');
    } else {
      removeActiveComponent('topBarDropdownOpen');
    }

    return () => {
      removeActiveComponent('topBarDropdownOpen');
    };
  }, [isDropdownOpen, addActiveComponent, removeActiveComponent]);

  // Use centralized gamepad configuration
  const gamepadComponent = useGamepadComponent('topBar', {
    focusableElements: [productButtonRef.ref],
    actions: {
      toggleDropdown: () => {
        console.log('🎮 TopBar: SELECT button pressed - toggling dropdown');
        setIsDropdownOpen(!isDropdownOpen);
        if (!isDropdownOpen) {
          // Find the index of the currently selected product
          const currentIndex = products.findIndex(product => product.id === selectedProduct.id);
          setDropdownFocusedIndex(currentIndex >= 0 ? currentIndex : 0);
        }
      },
      closeDropdown: () => {
        console.log('🎮 TopBar: Closing dropdown');
        setIsDropdownOpen(false);
        setDropdownFocusedIndex(0);
      },
      previousProduct: () => {
        if (!isDropdownOpen) return;
        console.log('🎮 TopBar: Previous product');
        setDropdownFocusedIndex(prev => 
          prev === 0 ? products.length - 1 : prev - 1
        );
      },
      nextProduct: () => {
        if (!isDropdownOpen) return;
        console.log('🎮 TopBar: Next product');
        setDropdownFocusedIndex(prev => 
          prev === products.length - 1 ? 0 : prev + 1
        );
      },
      confirmAction: () => {
        if (!isDropdownOpen) {
          // Open dropdown if closed
          console.log('🎮 TopBar: Opening dropdown');
          setIsDropdownOpen(true);
          // Find the index of the currently selected product
          const currentIndex = products.findIndex(product => product.id === selectedProduct.id);
          setDropdownFocusedIndex(currentIndex >= 0 ? currentIndex : 0);
        } else {
          // Select the focused product
          console.log('🎮 TopBar: Selecting product at index', dropdownFocusedIndex);
          const focusedProduct = products[dropdownFocusedIndex];
          if (focusedProduct) {
            console.log('🎮 TopBar: Selected product:', focusedProduct.name);
            handleProductSelect(focusedProduct);
          }
        }
      }
    },
    onAction: (action, event) => {
      console.log('TopBar received action:', action);
    },
    isActive: isDropdownOpen // Only active when dropdown is open
  });

  // Global navigation handler for when dropdown is closed
  const globalGamepadComponent = useGamepadComponent('globalNav', {
    focusableElements: [],
    actions: {
      toggleTopBarDropdown: () => {
        console.log('🎮 GlobalNav: SELECT button pressed - opening TopBar dropdown');
        setIsDropdownOpen(true);
        // Find the index of the currently selected product
        const currentIndex = products.findIndex(product => product.id === selectedProduct.id);
        setDropdownFocusedIndex(currentIndex >= 0 ? currentIndex : 0);
      }
    },
    onAction: (action, event) => {
      console.log('TopBar GlobalNav received action:', action);
    },
    isActive: !isDropdownOpen // Only active when dropdown is closed
  });

  // Update selected product based on current route
  useEffect(() => {
    const currentPath = location.pathname;
    if (currentPath.startsWith('/pico8')) {
      setSelectedProduct({ id: 1, name: t('products.pico8.name'), icon: '🎮' });
    } else if (currentPath === '/about') {
      setSelectedProduct({ id: 3, name: t('products.about.name'), icon: 'ℹ️' });
    }
  }, [location.pathname, t]);

  // Handle clicking outside the dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
        setDropdownFocusedIndex(0);
      }
    };

    // Add event listener when dropdown is open
    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Cleanup event listener
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleProductSelect = (product) => {
    console.log('TopBar: Selecting product:', product.name);
    setSelectedProduct(product);
    setIsDropdownOpen(false);
    setDropdownFocusedIndex(0);
    // Navigate to the selected product's path
    navigate(product.path);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
    if (!isDropdownOpen) {
      // Find the index of the currently selected product
      const currentIndex = products.findIndex(product => product.id === selectedProduct.id);
      setDropdownFocusedIndex(currentIndex >= 0 ? currentIndex : 0);
    }
  };

  // Update focusable elements when dropdown opens/closes
  useEffect(() => {
    const updateFocusableElements = () => {
      if (isDropdownOpen && dropdownItemRefs.current.length > 0) {
        // Update the focusable elements array to include dropdown items
        const allFocusableElements = [productButtonRef.ref, ...dropdownItemRefs.current];
        gamepadComponent.registerElements(allFocusableElements);
        console.log('🎮 TopBar: Updated focusable elements, dropdown items:', dropdownItemRefs.current.length);
      } else if (!isDropdownOpen) {
        // Reset to just the product button when dropdown is closed
        gamepadComponent.registerElements([productButtonRef.ref]);
        console.log('🎮 TopBar: Reset focusable elements to product button only');
      }
    };

    // Use a small delay to ensure refs are properly set
    const timeoutId = setTimeout(updateFocusableElements, 0);
    return () => clearTimeout(timeoutId);
  }, [isDropdownOpen]);

  return (
    <div className={styles.topBar}>
      {/* Branding Section */}
      <div className={styles.branding}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🚀</span>
          <span className={styles.brandName}>{t('common.brand')}</span>
        </div>
      </div>

      {/* Product Dropdown Section */}
      <div className={styles.productDropdown} ref={dropdownRef}>
        <div 
          ref={productButtonRef.ref}
          className={`${styles.selectedProduct} ${isDropdownOpen ? styles.active : ''}`} 
          onClick={toggleDropdown} 
          title={selectedProduct.name}
        >
          <span className={styles.productIcon}>{selectedProduct.icon}</span>
        </div>
        
        {isDropdownOpen && (
          <div className={styles.dropdownMenu}>
            {products.map((product, index) => (
              <div
                key={product.id}
                ref={el => dropdownItemRefs.current[index] = el}
                className={`${styles.dropdownItem} ${
                  product.id === selectedProduct.id ? styles.active : ''
                } ${
                  index === dropdownFocusedIndex && isConnected ? styles.gamepadFocused : ''
                }`}
                onClick={() => handleProductSelect(product)}
                data-gamepad-focusable="true"
                tabIndex={0}
                role="button"
                aria-label={`Select ${product.name}`}
              >
                <span className={styles.productIcon}>{product.icon}</span>
                <span className={styles.productName}>{product.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* User Profile Section */}
      <div className={styles.userProfile}>
        <GamepadIndicator />
        <LanguageSelector />
        <StyleSelector />
      </div>
    </div>
  );
};

export default TopBar; 