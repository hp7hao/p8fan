import React from 'react';
import styles from './ProductContainer.module.css';

const ProductContainer = ({ 
  children, 
  className = '',
  containerStyle = {},
  contentStyle = {}
}) => {
  return (
    <div 
      className={`${styles.productContainer} ${className}`}
      style={containerStyle}
    >
      <div 
        className={styles.productContent}
        style={contentStyle}
      >
        {children}
      </div>
    </div>
  );
};

export default ProductContainer; 