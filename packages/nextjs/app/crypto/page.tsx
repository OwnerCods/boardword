"use client";

import {
  usePublicClient,
  useAccount,
  useChainId,
  useWriteContract,
  useReadContract,
} from 'wagmi'
import React, { useState, useEffect } from 'react'
import {
  contractAddress,
  contractAddressWord,
  contractAddressPS,
} from '~~/components/contract'
import { contractAbiWord, contractAbiPS } from '~~/components/contract'
import { motion, AnimatePresence } from 'framer-motion'
import { useRef } from 'react'
import { formatUnits } from 'viem'
import '~~/styles/globals.css'

export default function Page() {
  const [isMobile, setIsMobile] = useState(false)
  const { address } = useAccount()
  const chainId = useChainId()
  const { writeContractAsync } = useWriteContract()
  const [loading, setLoading] = useState(false)
  const publicClient = usePublicClient()
  const isSepolia = chainId === 11155111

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

  const { data: name } = useReadContract({
    address: contractAddressPS,
    functionName: 'name',
    abi: contractAbiPS,
  })

  const { data: Stage } = useReadContract({
    address: contractAddressPS,
    functionName: 'stage',
    abi: contractAbiPS,
  })

  const { data: price } = useReadContract({
    address: contractAddressPS,
    functionName: 'presaleCost1',
    abi: contractAbiPS,
  })

  const { data: price1 } = useReadContract({
    address: contractAddressPS,
    functionName: 'presaleCost2',
    abi: contractAbiPS,
  })

  // Функция для получения актуальной цены в зависимости от стадии
  const getCurrentPrice = () => {
    if (!Stage) return BigInt(0) // Если stage не загружена

    switch (Number(Stage)) {
      case 1:
        return price || BigInt(0)
      case 2:
        return price1 || BigInt(0)
      case 3:
        return BigInt(0) // или другая логика для launched
      default:
        return BigInt(0)
    }
  }

  // Конвертируем текущую цену в ETH
  const currentPriceEth = Number(getCurrentPrice()) / 1e18
  const formattedPrice = currentPriceEth.toFixed(2)

  // Получаем текст статуса для отображения
  const getStageText = () => {
    if (!Stage) return 'Loading...'

    switch (Number(Stage)) {
      case 0:
        return 'Not started'
      case 1:
        return 'Stage 1'
      case 2:
        return 'Stage 2'
      case 3:
        return 'Launched'
      default:
        return 'Unknown'
    }
  }

  const { data: symbol } = useReadContract({
    address: contractAddressPS,
    functionName: 'symbol',
    abi: contractAbiPS,
  }) as { data: number | undefined }

  const { data: readWordMoney, isLoading: isReading } = useReadContract({
    address: contractAddressWord,
    functionName: 'messages',
    abi: contractAbiWord,
    args: [0],
  })

  const { data: balanceOf } = useReadContract({
    address: contractAddressPS,
    abi: contractAbiPS,
    functionName: 'balanceOf',
    args: [address],
  }) as { data: bigint | undefined }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const ethValue = formData.get('value') as string

    try {
      if (!ethValue) throw new Error('Введите сумму')

      const ethToWei = BigInt(Number(ethValue) * 1e18) // Преобразуем ETH → wei

      await writeContractAsync({
        address: contractAddressPS,
        abi: contractAbiPS,
        functionName: 'buyOnPresale',
        value: ethToWei,
        args: [], // Эта функция не требует аргументов
      })

      alert('🎉 Токены успешно заминчены!')
    } catch (err) {
      console.error('Ошибка при минте:', err)
      alert('❌ Ошибка при отправке транзакции. Проверь консоль.')
    }
  }

  const { data: tokenFee } = useReadContract({
    address: contractAddressWord,
    abi: contractAbiWord,
    functionName: 'tokenFee',
  })

  const handleSubmit2 = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const formData = new FormData(e.currentTarget)
    const word = formData.get('value2') as string

    try {
      if (!word) throw new Error('Введите слово')
      if (!publicClient) throw new Error('Нет доступа к publicClient')
      if (!address) throw new Error('Не подключен кошелек')

      // Сколько токенов нужно оплатить (в tokenFee)
      if (!tokenFee) throw new Error('Неизвестна стоимость tokenFee')

      const allowanceRaw = await publicClient.readContract({
        address: contractAddressPS,
        abi: contractAbiPS,
        functionName: 'allowance',
        args: [address, contractAddressWord],
      })

      const allowance = BigInt(allowanceRaw as string | number | bigint)

      // Конвертируем allowance и порог в BigInt
      // tokenFee уже в Wei, порог - 0.01 токена в Wei
      const threshold = BigInt(10 ** 16) // 0.01 токена в wei (если decimals = 18)
      const allowanceBigInt = BigInt(allowance.toString())

      // Если allowance < threshold, делаем approve
      if (allowanceBigInt < threshold) {
        const approveHash = await writeContractAsync({
          address: contractAddressPS,
          abi: contractAbiPS,
          functionName: 'approve',
          args: [contractAddressWord, tokenFee],
        })

        await publicClient.waitForTransactionReceipt({ hash: approveHash })
      }

      // После этого вызываем addWord
      const addWordHash = await writeContractAsync({
        address: contractAddressWord,
        abi: contractAbiWord,
        functionName: 'addWord',
        args: [word],
      })

      await publicClient.waitForTransactionReceipt({ hash: addWordHash })

      alert('🎉 Слово успешно сохранено!')
    } catch (err) {
      console.error('Ошибка:', err)
      alert(
        `❌ ${
          err instanceof Error
            ? err.message || 'У Вас нет токенов — купите PLX!'
            : 'Неизвестная ошибка'
        }`
      )
    }
  }

  const sectionRef = useRef(null)

  const cachedValueRef = useRef<string | null>(null)

  useEffect(() => {
    if (readWordMoney) {
      cachedValueRef.current = readWordMoney.toString()
    }
  }, [readWordMoney])

  const cachedValue = cachedValueRef.current

  // Устанавливаем дату окончания отсчета
  const countDownDate = new Date('Feb 25 2026, 07:37:00').getTime()

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  })

  useEffect(() => {
    // Обновляем таймер каждую секунду
    const timer = setInterval(() => {
      const now = new Date().getTime()
      const distance = countDownDate - now

      if (distance <= 0) {
        clearInterval(timer)
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          expired: true,
        })
        return
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor(
          (distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        ),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000),
        expired: false,
      })
    }, 1000)

    // Очистка интервала при размонтировании компонента
    return () => clearInterval(timer)
  }, [countDownDate])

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
                Boost your productivity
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
            <h1> Web3 technologies in action! </h1>
          </motion.div>
        </div>

        <div className='relative'>
          {/* <p className="relative section-description mt-5 w-full text-center  ">
                Демонстрационная страница показывает интеграцию блокчейна с DApp 
                (децентрализованным приложением). Здесь вы можете увидеть, как смарт-контракты взаимодействуют с интерфейсом,
                обеспечивая безопасные и прозрачные транзакции без посредников.
                  </p> */}
          <p className='section-description relative mt-5 w-full text-center'>
            The demo page shows the integration of the blockchain with a DApp
            (decentralized application). Here you can see how smart contracts
            interact with the interface, enabling secure and transparent
            transactions without intermediaries.
          </p>
          <div className='collapse-plus bg-base-100 collapse p-4 text-center'>
            <div className='my-4 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent'></div>
            <h3 className='text-xl font-bold'>
              <br />
              User Account:{' '}
              {address
                ? isMobile
                  ? shortenAddress(address)
                  : address
                : 'Not connected'}
            </h3>

            {/* <div className={isSepolia ? 'text-[#010d3e]  font-semibold ' : 'text-red-600 font-semibold'}>
                                  <p >Chain ID: {chainId}</p>
                                  <p>Network: {currentChain?.name}</p>
                          </div>   */}
            <br />
            <h2 className='text-xl font-bold'>
              {isSepolia ? 'Contract Address: ' : 'ONLY SEPOLIA'}
              {contractAddressPS && isSepolia && (
                <span className='font-semibold text-[#010d3e]'>
                  <a
                    href={`https://sepolia.etherscan.io/address/${contractAddressPS}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='title-2 chainColor'
                  >
                    {isMobile
                      ? shortenAddress(contractAddressPS)
                      : contractAddressPS}
                  </a>
                </span>
              )}
            </h2>
            <p className='text-xl font-bold'>
              Name Token : {name?.toString()} ( {symbol?.toString()} )
            </p>

            <div className='my-4 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent'></div>
          </div>

          <div className='flex flex-col items-center space-y-4 pt-10'>
            <AnimatePresence>
              {loading && (
                <motion.div
                  className='h-6 w-6 animate-spin rounded-full border-4 border-blue-400 border-t-transparent'
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              )}
            </AnimatePresence>

            <div className='collapse-plus bg-base-100 collapse mb-2 p-4 text-center'>
              <div className='my-4 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent'></div>
              <br />
             <div className="flex items-center justify-center">
  <span className=''>
    <span className="mr-1.5 flex justify-center h-2 w-2 items-center">
      <span
        className={`absolute flex w-2 h-2 rounded-full opacity-75 animation-delay-4000 animate-ping dark:bg-lime-500 bg-yellow-400`}
      ></span>
      <span
        className={`relative inline-flex w-1 h-1 rounded-full dark:bg-lime-500 bg-yellow-400`}
      ></span>
    </span>
  </span>
  <h1 className='text-xl'>Pre-Sale Ends at Feb 25, 2026</h1>
</div>
              <p className='text-sm text-gray-400'>
                Current stage: {getStageText()}
              </p>
              <br />
              <div className='countdown-container rounded-lg bg-[linear-gradient(to_right,transparent_5%,_#b048ec_50%,_transparent_95%)] from-purple-500 to-transparent pt-4 text-center text-white shadow-lg'>
                <h2 className='mb-4 text-lg font-bold'>
                  ✨ Limited Time Offer ✨
                </h2>

                {timeLeft.expired ? (
                  <div className='py-4 text-3xl font-bold'>EXPIRED</div>
                ) : (
                  <div className='flex justify-center gap-4'>
                    <div className='countdown-box'>
                      <h1 className='text-4xl font-bold'>{timeLeft.days}</h1>
                      <p className='text-sm'>days</p>
                    </div>
                    <div className='countdown-box'>
                      <h1 className='text-4xl font-bold'>{timeLeft.hours}</h1>
                      <p className='text-sm'>hours</p>
                    </div>
                    <div className='countdown-box'>
                      <h1 className='text-4xl font-bold'>{timeLeft.minutes}</h1>
                      <p className='text-sm'>minutes</p>
                    </div>
                    <div className='countdown-box'>
                      <h1 className='text-4xl font-bold'>{timeLeft.seconds}</h1>
                      <p className='text-sm'>seconds</p>
                    </div>
                  </div>
                )}
              </div>
              <br />

              <h2 className='pt-4 text-xl font-bold'>
                {isSepolia ? 'Contract Address: ' : 'ONLY SEPOLIA'}
                {contractAddressPS && isSepolia && (
                  <span className='font-semibold text-[#010d3e]'>
                    <a
                      href={`https://sepolia.etherscan.io/address/${contractAddressPS}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='title-2 chainColor'
                    >
                      {isMobile
                        ? shortenAddress(contractAddressPS)
                        : contractAddressPS}
                    </a>
                  </span>
                )}
              </h2>
              <br />

              <p className='text-xl font-bold'>
                Price: {formattedPrice} ETH / 1 PLX
              </p>

              <form
                onSubmit={handleSubmit}
                className='space-y-4 pt-2'
              >
                <input
                  name='value'
                  placeholder='input in Ethereum'
                  required
                  className='rounded border p-2'
                />
                <button
                  type='submit'
                  className='ml-2 rounded-lg border border-gray-400 bg-[#010d3e] px-4 py-2 font-bold text-white hover:bg-[#4035dd]'
                >
                  Mint PLX tokens
                </button>
              </form>
              <p className='text-xl font-bold'>
                You Balance PLX token:{' '}
                {!isSepolia
                  ? 'Reading...'
                  : balanceOf
                    ? `${formatUnits(balanceOf, 18)} PLX`
                    : '0'}
              </p>
              <br />

              <div className='my-4 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent'></div>
              <br />

              <h1 className='text-center'>
                Pay with your 0.01 PLX token //buy there &#9757;//
                <br /> and it will be recorded on the blockchain forever.{' '}
              </h1>
              <br />
              <h2 className='text-xl font-bold'>
                {isSepolia ? 'Contract Address: ' : 'ONLY SEPOLIA'}
                {contractAddress && isSepolia && (
                  <span className='font-semibold text-[#010d3e]'>
                    <a
                      href={`https://sepolia.etherscan.io/address/${contractAddressWord}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='title-2 chainColor'
                    >
                      {isMobile
                        ? shortenAddress(contractAddressWord)
                        : contractAddressWord}
                    </a>
                  </span>
                )}
              </h2>
              <br />

              <form
                onSubmit={handleSubmit2}
                className='space-y-4 pt-10'
              >
                <input
                  name='value2' // Должно совпадать с formData.get("value")
                  placeholder='Input Text'
                  required
                  className='rounded border p-2'
                />
                <button
                  type='submit'
                  className='ml-2 rounded-lg border border-gray-400 bg-[#010d3e] px-4 py-2 font-bold text-white hover:bg-[#4035dd]'
                >
                  Send text
                </button>
              </form>

              <p className='mt-2'>Your Blockchain word:</p>
              <div className='relative overflow-hidden rounded-xl border border-gray-400 bg-gray-300 py-6'>
                {/* Постоянно анимирующийся контейнер (не зависит от состояния) */}
                <motion.div
                  className='flex gap-12 whitespace-nowrap'
                  animate={{ x: ['0%', '-200%'] }}
                  transition={{
                    duration: 40,
                    ease: 'linear',
                    repeat: Infinity,
                  }}
                >
                  {[...Array(2)].map((_, index) => (
                    <div
                      key={index}
                      className='flex gap-12'
                    >
                      {[...Array(3)].map((_, i) => (
                        <h2
                          key={`${index}-${i}`}
                          className='mx-4 text-xl font-semibold text-black'
                        >
                          🌟🌟🌟 <span>{cachedValue}</span> 🌟🌟
                          <span>{cachedValue}</span> 🌟
                        </h2>
                      ))}
                    </div>
                  ))}
                </motion.div>
              </div>

              <div className='my-4 h-1 bg-gradient-to-r from-transparent via-gray-400 to-transparent'></div>
            </div>

            <br />
          </div>
        </div>
      </div>
    </section>
  )
}
