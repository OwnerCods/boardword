"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAccount, usePublicClient, useReadContract, useWriteContract, useChainId } from "wagmi";
import { parseEther, formatEther } from "viem";
import { contractAbiStaking, contractAbiTokenStaking } from "~~/components/contract";
import { contractAddressStaking, contractAddressTokenStaking } from "~~/components/contract";
import { formatUnits } from "viem";
import { motion, AnimatePresence } from 'framer-motion'
import { useRef } from 'react'
import ShuffleText from '~~/components/ShuffleText'

export default function StakingDashboard() {
  const { address } = useAccount();
  const publicClient = usePublicClient();
  const [timestamp, setTimestamp] = useState("");
  const [newFees, setNewFees] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [stakeAmount, setStakeAmount] = useState("");
  const [unstakeAmount, setUnstakeAmount] = useState("");
  const [isApproving, setIsApproving] = useState(false);
  const chainId = useChainId();
  const isSepolia = chainId === 11155111;
  const { writeContractAsync } = useWriteContract();
  const [isMobile, setIsMobile] = useState(false)
 const { address: connectedAddress } = useAccount()

   const shortenAddress = (addr: string): string => {
    if (!addr) return ''
    return addr.substring(0, 6) + '...' + addr.substring(addr.length - 4)
  }

  useEffect(() => {
      const checkMobile = () => {
        setIsMobile(window.innerWidth < 768)
      }
  
      checkMobile()
  
      window.addEventListener('resize', checkMobile)
  
      return () => window.removeEventListener('resize', checkMobile)
    }, [])

  // === ЧТЕНИЕ ДАННЫХ ===
const { data: name } = useReadContract({
    address: contractAddressTokenStaking,
    functionName: 'name',
    abi: contractAbiTokenStaking,
  })

 const { data: symbol } = useReadContract({
     address: contractAddressTokenStaking,
     functionName: 'symbol',
     abi: contractAbiTokenStaking,
   }) as { data: number | undefined }

   const { data: periodFinish } = useReadContract({
    address: contractAddressStaking,
    functionName: 'periodFinish',
    abi: contractAbiStaking,
  })
 

 const { data: totalFees } = useReadContract({
    address: contractAddressStaking,
    functionName: 'totalFees',
    abi: contractAbiStaking,
  })

   const { data: holdingTime } = useReadContract({
    address: contractAddressStaking,
    functionName: 'holdingTime',
    abi: contractAbiStaking,
  })
  
  const { data: ownerRaw } = useReadContract({
    abi: contractAbiStaking,
    address: contractAddressStaking,
    functionName: "owner",
  }) as { data?: string };

  const { data: rewardRateRaw } = useReadContract({
    abi: contractAbiStaking,
    address: contractAddressStaking,
    functionName: "rewardRate",
  }) as { data?: bigint };

  const { data: totalSupplyRaw } = useReadContract({
    abi: contractAbiStaking,
    address: contractAddressStaking,
    functionName: "totalSupply",
  }) as { data?: bigint };
  

  const { data: balanceOfRaw } = useReadContract({
    abi: contractAbiStaking,
    address: contractAddressStaking,
    functionName: "balanceOf",
    args: [address],
  }) as { data?: bigint };

  const balanceOf = balanceOfRaw ?? 0n;

  const { data: earnedRaw } = useReadContract({
    abi: contractAbiStaking,
    address: contractAddressStaking,
    functionName: "earned",
    args: [address],
  }) as { data?: bigint };

  const earned = earnedRaw ?? 0n;
  const rewardRate = rewardRateRaw ?? 0n;
  const totalSupply = totalSupplyRaw ?? 0n;
  const owner = ownerRaw ?? "";

  const apy = useMemo(() => {
  if (!totalSupply || !rewardRate) return 0;

  // Переводим BigInt в число токенов (18 decimals)
  const totalStakedTokens = Number(formatUnits(totalSupply, 18));
  const rewardRateTokens = Number(formatUnits(rewardRate, 18));

  if (totalStakedTokens === 0) return 0;

  const secondsInYear = 365 * 24 * 60 * 60;
  const annualRewards = rewardRateTokens * secondsInYear;

  const apyValue = (annualRewards / totalStakedTokens) * 100;

  return apyValue;
}, [rewardRate, totalSupply]);

  const isOwner = address?.toLowerCase() === owner.toLowerCase();

  // === OWNER ACTIONS ===
  async function handleUpdatePeriod() {
    if (!timestamp) return alert("Введите timestamp!");
    const tx = await writeContractAsync({
      abi: contractAbiStaking,
      address: contractAddressStaking,
      functionName: "updatePeriodFinish",
      args: [BigInt(timestamp)],
    });
    if (!publicClient) return;
    await publicClient.waitForTransactionReceipt({ hash: tx as `0x${string}` });
  }

 async function handleUpdateFees() {
  if (!newFees) return alert("Введите сумму!");

  try {
    // оставляем число как есть
    const amount = BigInt(newFees); // "20" → 20n

    const tx = await writeContractAsync({
      abi: contractAbiStaking,
      address: contractAddressStaking,
      functionName: "updateFees",
      args: [amount],
    });

    if (!publicClient) {
      console.error("publicClient is undefined");
      return;
    }

    // ждём подтверждения транзакции
    await publicClient.waitForTransactionReceipt({
      hash: tx as `0x${string}`,
    });

    alert(`Комиссия успешно обновлена на ${newFees}!`);
  } catch (error) {
    console.error("Ошибка при обновлении комиссии:", error);
    alert("Ошибка при обновлении комиссии!");
  }
}


  async function handleWithdraw() {
    if (!withdrawAmount) return alert("Введите сумму!");
    const tx = await writeContractAsync({
      abi: contractAbiStaking,
      address: contractAddressStaking,
      functionName: "withdraw",
      args: [parseEther(withdrawAmount)],
    });
    if (!publicClient) return;
    await publicClient.waitForTransactionReceipt({ hash: tx as `0x${string}` });
  }

  // === USER ACTIONS ===
  async function handleStake() {
    if (!stakeAmount) return alert("Введите сумму для стейка!");
    if (!publicClient) return;

    const amount = parseEther(stakeAmount);

    // Проверяем allowance
    const allowance = await publicClient.readContract({
      abi: contractAbiTokenStaking,
      address: contractAddressTokenStaking,
      functionName: "allowance",
      args: [address!, contractAddressStaking],
    }) as bigint;

    // Если недостаточно, делаем approve
    if (allowance < amount) {
      setIsApproving(true);
      const txApprove = await writeContractAsync({
        abi: contractAbiTokenStaking,
        address: contractAddressTokenStaking,
        functionName: "approve",
        args: [contractAddressStaking, amount],
      });
      await publicClient.waitForTransactionReceipt({ hash: txApprove as `0x${string}` });
      setIsApproving(false);
    }

    // Теперь stake
    const txStake = await writeContractAsync({
      abi: contractAbiStaking,
      address: contractAddressStaking,
      functionName: "stake",
      args: [amount],
    });
    await publicClient.waitForTransactionReceipt({ hash: txStake as `0x${string}` });
  }

  async function handleUnstake() {
    if (!unstakeAmount) return alert("Введите сумму для анстейка!");
    if (!publicClient) return;

    const amount = parseEther(unstakeAmount);
    const tx = await writeContractAsync({
      abi: contractAbiStaking,
      address: contractAddressStaking,
      functionName: "withdraw",
      args: [amount],
    });
    await publicClient.waitForTransactionReceipt({ hash: tx as `0x${string}` });
  }

  async function handleClaimReward() {
    if (!publicClient) return;
    const tx = await writeContractAsync({
      abi: contractAbiStaking,
      address: contractAddressStaking,
      functionName: "getReward",
    });
    await publicClient.waitForTransactionReceipt({ hash: tx as `0x${string}` });
  }
 const sectionRef = useRef(null)

// Расчет оставшегося времени до окончания периода наград

 const formatTime = (seconds: number) => {
    const days = Math.floor(seconds / (24 * 60 * 60))
    const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60))
    return `${days}d ${hours}h`
  }

  
  const getTimeUntilPeriodFinish = () => {
    if (!periodFinish) return null
    const now = Math.floor(Date.now() / 1000)
    const timeLeft = Number(periodFinish) - now
    return timeLeft > 0 ? timeLeft : 0
  }

  const timeUntilFinish = getTimeUntilPeriodFinish()


  return (
     <section
      ref={sectionRef}
      className='overflow-x-clip p-10 py-24'
      style={{ position: 'relative' }}
    >
      <div className='container'>
        <div className='section-heading w-full'>
          <div className='flex justify-center'>
            <div className='tag'>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                Staking Platform
              </motion.button>
            </div>
          </div>
        </div>

        <div className='relative text-center'>
          <motion.div
            className='section-title pt-10 text-center text-2xl font-bold md:text-3xl'
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 1 }}
          >
            <h1>Staking Rewards!</h1>
          </motion.div>
        </div>
    
    <div className="p-8 max-w-4xl mx-auto space-y-8">

      <div className='collapse-plus bg-base-100 collapse p-4 text-center mt-6'>
            <div className='my-4 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent'></div>
            <h3 className='text-xl font-bold'>Contract Information</h3>
            <p className='text-xl font-semibold mt-2'>
              {name?.toString()} ({symbol})
            </p>
            <h2 className='text-black-400 text-xl font-bold'>
                {isSepolia ? 'Token Contract: ' : 'ONLY SEPOLIA'}
                {contractAddressTokenStaking && isSepolia && (
                  <span className='font-semibold'>
                    <a
                      href={`https://sepolia.etherscan.io/address/${contractAddressTokenStaking}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='title-2 chainColor'
                    >
                      {isMobile ? (
                        shortenAddress(contractAddressTokenStaking || '')
                      ) : (
                        <ShuffleText
                          text={contractAddressTokenStaking || ''}
                        />
                      )}
                    </a>
                  </span>
                )}
              </h2>
             <p className='text-lg mt-2'>
              {isSepolia ? (
                <a
                  href={`https://sepolia.etherscan.io/address/${contractAddressStaking}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  
                >
                  Staking Contract: {isMobile ? shortenAddress(contractAddressStaking) : contractAddressStaking}
                </a>
              ) : (
                'ONLY SEPOLIA NETWORK'
              )}
            </p>
             <h3 className='text-lg font-semibold text-gray-900'>Staking Period</h3>
              <p className='text-lg font-bold mt-2'>
                {timeUntilFinish !== null ? formatTime(timeUntilFinish) : 'Loading...'}
              </p>
            <div className='my-4 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent'></div>
          </div>
       

      {/* Основная статистика */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        <div className="bg-gray-900 text-white rounded-2xl p-6 shadow-md">
          <h3 className="text-sm uppercase text-gray-400">APY</h3>
          <p className="text-3xl font-semibold">{apy.toFixed(2)}%</p>
        </div>

        <div className="bg-gray-900 text-white rounded-2xl p-6 shadow-md">
          <h3 className="text-sm uppercase text-gray-400">Total Supply</h3>
          <p className="text-3xl font-semibold">{formatEther(totalSupply)}</p>
        </div>

        <div className="bg-gray-900 text-white rounded-2xl p-6 shadow-md">
          <h3 className="text-sm uppercase text-gray-400">Reward Rate</h3>
          <p className="text-3xl font-semibold">{Number(formatEther(rewardRate)).toFixed(5)}</p>
        </div>
      </div>

      {/* User Stake Panel */}
      <div className="bg-base-100  border border-gray-700 rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-bold text-white">💰 Your Stake</h2>
        <p>Balance: {formatUnits(balanceOf, 18)} {symbol}</p>
        <p>Earned Rewards: {Number(formatUnits(earned, 18)).toFixed(5)} {symbol}</p>

        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Stake amount"
            value={stakeAmount}
            onChange={(e) => setStakeAmount(e.target.value)}
            className="input input-bordered w-full bg-base-100 text-white"
          />
          <button
            onClick={handleStake}
            disabled={isApproving}
            className="btn btn-primary bg-gray-900 hover:bg-blue-700 text-white rounded-xl px-4 py-2"
          >
            {isApproving ? "Approving..." : "Stake"}
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Unstake amount"
            value={unstakeAmount}
            onChange={(e) => setUnstakeAmount(e.target.value)}
            className="input input-bordered w-full bg-base-100 text-white"
          />
          <button
            onClick={handleUnstake}
            className="btn btn-primary bg-gray-900 hover:bg-red-700 text-white rounded-xl px-4 py-2"
          >
            Unstake
          </button>
        </div>
          <p>Earned Rewards: {Number(formatUnits(earned, 18)).toFixed(5)} {symbol}</p>
        <button
          onClick={handleClaimReward}
          className="btn btn-primary bg-gray-900 hover:bg-green-700 text-white rounded-xl px-4 py-2"
        >
          Claim Reward
        </button>
      </div>

       

      {/* Панель владельца */}
      {isOwner && (
        <div className="bg-base-100  border border-gray-700 rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-bold text-white mb-4">🧙‍♂️ Owner Panel</h2>

          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="number"
              placeholder="timestamp"
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              className="input input-bordered w-full bg-gray-900 text-white"
            />
            <button
              onClick={handleUpdatePeriod}
              className="btn btn-primary bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2"
            >
              Update PeriodFinish
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="New Fees (ETH)"
              value={newFees}
              onChange={(e) => setNewFees(e.target.value)}
              className="input input-bordered w-full bg-gray-900 text-white"
            />
            <button
              onClick={handleUpdateFees}
              className="btn btn-primary bg-green-600 hover:bg-green-700 text-white rounded-xl px-4 py-2"
            >
              Update Fees
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Withdraw amount"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="input input-bordered w-full bg-gray-900 text-white"
            />
            <button
              onClick={handleWithdraw}
              className="btn btn-primary bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2"
            >
              Withdraw Tokens
            </button>
          </div>
        </div>
      )}
    </div>
       </div>
     
       {typeof totalFees === "bigint" && totalFees > 0n && (
  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
    <p className="text-sm text-yellow-800">
      ⚠️ Early withdrawal fee: {Number(totalFees)}% applies if withdrawn before{" "}
      {holdingTime ? Number(holdingTime) / (24 * 60 * 60) : 30} days
    </p>
  </div>
)}
      
    </section>
  );
}
