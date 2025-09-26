import { ProductContainer, BottomDrawer } from '../components';
import styles from './ProductView.module.css';

const ProductView = ({ 
  children, 
  productId, 
  productName, 
  onSubViewChange, 
  currentSubView,
  className = ''
}) => {
  return (
    <div className={`${styles.productViewLayout} ${className}`}>
      <ProductContainer>
        {children}
      </ProductContainer>
      <BottomDrawer 
        productId={productId}
        productName={productName}
        onSubViewChange={onSubViewChange}
        currentSubView={currentSubView}
      />
    </div>
  );
};

export default ProductView; 