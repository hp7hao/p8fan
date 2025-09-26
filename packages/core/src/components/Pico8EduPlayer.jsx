import React from 'react';
import { useSearchParams } from 'react-router-dom';
import styles from './Pico8EduPlayer.module.css';

const Pico8EduPlayer = () => {
  const [searchParams] = useSearchParams();
  const cartUrl = searchParams.get('cart');
  const autoStart = searchParams.get('autostart');
  
  // Build the iframe src with parameters if provided
  let iframeSrc = '/pico8/tools/p8edu/p8edu.html';
  const params = new URLSearchParams();
  
  if (cartUrl) {
    params.set('cart', cartUrl);
  }
  
  if (autoStart) {
    params.set('autostart', autoStart);
  }
  
  if (params.toString()) {
    iframeSrc += '?' + params.toString();
  }

  return (
    <div className={styles.eduPlayerContainer}>
      <iframe
        src={iframeSrc}
        className={styles.eduPlayerIframe}
        title="PICO-8 Education"
      />
    </div>
  );
};

export default Pico8EduPlayer; 