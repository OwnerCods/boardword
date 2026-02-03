'use client'; // Указываем, что это клиентский компонент

import { useState } from 'react';
import styles from './Navigation.module.css';

interface NavigationProps {
  apy: number[]; // Изменено на массив чисел
  changePage: () => void;
}

const Navigation = ({ apy, changePage }: NavigationProps) => {
  const [poolStatus, setPoolStatus] = useState<'default' | 'custom'>('default');

  const changePool = (val: 'default' | 'custom') => {
    if (val !== poolStatus) {
      setPoolStatus(val);
      changePage();
    }
  };

  return (
    <div className={styles.navigation}>
      <button
        className={
          poolStatus === 'default'
            ? styles.buttonActive
            : styles.buttonNonActive
        }
        onClick={() => changePool('default')}
      >
        {apy[0]}% (APY)
      </button>
      <button
        className={
          poolStatus === 'custom'
            ? styles.buttonActive
            : styles.buttonNonActive
        }
        onClick={() => changePool('custom')}
      >
        {apy[1]}% (APY)
      </button>
    </div>
  );
};

export default Navigation;