import { Pico8EduPlayer } from '../components';
import styles from './Pico8EduView.module.css';

const Pico8EduView = () => {
  return (
    <div className={styles.pico8EduView}>
      <div className={styles.eduContent}>
        <Pico8EduPlayer />
      </div>
    </div>
  );
};

export default Pico8EduView; 