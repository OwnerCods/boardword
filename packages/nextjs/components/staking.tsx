'use client';

import { useState } from 'react';
import styles from './Staking.module.css';
import stakeIcon from '~~/components/assets/stake.png';
import unstakeIcon from '~~/components/assets/unstake.png';
import icon from '~~/components/assets/icon.png';
import Image from 'next/image';

// Интерфейс для типизации пропсов
interface StakingProps {
  account: string;
  apy: number;
  totalStaked: number;
  myStake: number;
  userBalance: number | string; // Обновили тип
  inputHandler: (value: string) => void;
  stakeHandler: () => void | Promise<void>; // Добавили async вариант
  unStakeHandler: () => void | Promise<void>; // Добавили async вариант
  page?: number; // Сделали необязательным
}

const Staking = (props: StakingProps) => {
  const [inputValue, setInputValue] = useState('');

  const inputChangeHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.preventDefault();
    setInputValue(event.target.value);
    props.inputHandler(event.target.value);
  };

  const goMax = () => {
    setInputValue(props.userBalance.toString());
    props.inputHandler(props.userBalance.toString());
  };

  return (
    <div className={styles.Staking}>
      <Image src={icon} alt="логотип" className={styles.icon} />
      <h1>Фарминг доходности / Стейкинг токенов</h1>
      <p>{props.account}</p>
      
      <h3>
        {props.apy}% (APY) - {(props.apy / 365).toFixed(4)}% ежедневный доход
      </h3>
      
      <div className={styles.inputDiv}>
      <input
        className={styles.inputField}  // Используем класс из CSS Modules
        type="number"
        min="0"
        step="1"
        onChange={inputChangeHandler}
        value={inputValue}
      />
      </div>
      
      <button
        className={styles.stakeButton}
        onClick={() => {
          props.stakeHandler();
          setInputValue('');
        }}
      >
        <Image src={stakeIcon} alt="иконка стейкинга" className={styles.stakeIcon} />
        <p>Застейкать</p>
      </button>
      
      <button className={styles.unstakeButton} onClick={props.unStakeHandler}>
        <Image src={unstakeIcon} alt="иконка анстейкинга" className={styles.stakeIcon} />
        <p>Забрать все</p>
      </button>
      
      <div className={styles.totals}>
        <h4>Всего застейкано (всеми пользователями): {props.totalStaked} TestToken (Tst)</h4>
        <div>&nbsp;</div>
        <h5>Мой стейк: {props.myStake} TestToken (Tst)</h5>
        <h5>Примерный доход: {((props.myStake * props.apy) / 36500).toFixed(3)} TestToken (Tst)</h5>
        <h5 onClick={goMax} className={styles.goMax}>
          Мой баланс: {props.userBalance} TestToken (Tst)
        </h5>
      </div>
    </div>
  );
};

export default Staking;