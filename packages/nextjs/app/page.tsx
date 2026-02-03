'use client';

import type { NextPage } from 'next'
import {
  useWriteContract,
  usePublicClient,
  useAccount,
  useChainId,
  useBlockNumber,
} from 'wagmi'
import {
  useScaffoldReadContract,
  useScaffoldWriteContract,
  useDeployedContractInfo,
} from '~~/hooks/scaffold-eth'
import { Address } from '~~/components/scaffold-eth'
import React, { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import ShuffleText from '../components/ShuffleText'
import avatar1 from '../components/assets/avatar-1.png'
import avatar2 from '../components/assets/avatar-2.png'
import avatar3 from '../components/assets/avatar-3.png'
import JazzIconWrapper from '../components/JazzIconWrapper'
import '~~/styles/globals.css'

const baseTestimonials = [
  {
    text: '',
    address: '',
    name: '',
    username: '',
  },
]

const TestimonialsColumn = ({
  className,
  testimonials,
  duration ,
}: {
  className?: string
  testimonials: typeof baseTestimonials
  duration?: number
}) => {
  const avatars = [avatar1, avatar2, avatar3]

  return (
    <div className={className}>
      <motion.div
        animate={{ translateY: '-50%' }}
        transition={{
          duration,
          repeat: Infinity,
          ease: 'linear',
          repeatType: 'loop',
        }}
         
        
        className='flex flex-col gap-6 pb-6'
      >
        {[...new Array(2)].map((_, i) => (
          <React.Fragment key={i}>
            {testimonials.map((testimonial, j) => {
              // Выбираем аватарку по индексу (циклически)
              const avatarIndex = j % avatars.length
              const avatar = avatars[avatarIndex]

              return (
                <div
                  key={`${i}-${j}`}
                  className='rounded-xl border border-gray-300 bg-white p-4 break-words shadow-sm'
                >
                  <p className='text-black-700 text-sm'>{testimonial.text}</p>
                  <div className='mt-5 flex items-center gap-2'>
                    {testimonial.address ? (
                      <JazzIconWrapper
                        address={testimonial.address}
                        diameter={40}
                      />
                    ) : (
                      <div className='h-10 w-10 rounded-full bg-gray-300' />
                    )}
                    <div className='flex flex-col'>
                      <div className='leading-5 font-medium tracking-tight'>
                        {testimonial.name}
                      </div>
                      <div className='leading-5 tracking-tight'>
                        <a
                          href={`https://sepolia.etherscan.io/address/${testimonial.address}`}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='text-blue-600 hover:underline'
                        >
                          {testimonial.username}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  )
}

const Home: NextPage = () => {

    // 👁 Добавим наблюдение за событием WordAdded
  const [eventTrigger, setEventTrigger] = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  //const { data: blockNumber } = useBlockNumber({ watch: true })
 
  const [testimonials, setTestimonials] = useState(baseTestimonials)
  const [loading, setLoading] = useState(true)
  const { writeContractAsync: writeWordGameContractAsync } =
    useScaffoldWriteContract({ contractName: 'WordGame' })
  const { writeContractAsync: writeTokenContractAsync } =
    useScaffoldWriteContract({ contractName: 'MyToken' })
  const { data: deployedContractData } = useDeployedContractInfo({
    contractName: 'WordGame',
  })
  const { data: deployedContractData2 } = useDeployedContractInfo({
    contractName: 'MyToken',
  })
  const publicClient = usePublicClient()
  const [shouldWatch, setShouldWatch] = useState(false)
  const [wordInput, setWordInput] = useState('')

  const chainId = useChainId()
  const isSepolia = chainId === 11155111
  const { address: connectedAddress } = useAccount()
  const shortenAddress = (addr: string): string => {
    if (!addr) return ''
    return addr.substring(0, 6) + '...' + addr.substring(addr.length - 4)
  }

  const { data: messages } = useScaffoldReadContract({
    contractName: 'WordGame',
    functionName: 'getAllMessages',
  })

  // Включаем отслеживание только при наличии подключенного адреса
useEffect(() => {
  setShouldWatch(!!connectedAddress)
}, [connectedAddress])


   // Используйте интервальный запрос:
const { data: blockNumber } = useBlockNumber({
 watch: shouldWatch,
  cacheTime: 15_000, // 15 секунд вместо мгновенных обновлений
  
})

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

    useEffect(() => {
    if (!messages || !Array.isArray(messages)) return

    setLoading(true)

    try {
      const formatted = messages.map((m: any, i: number) => ({
        text: m.text,
        address: m.sender,
        name: `user ${i + 1}`,
        username: `${m.sender.slice(0, 6)}...${m.sender.slice(-4)}`,
      }))
      setTestimonials(formatted.slice(0, 50))
    } catch (err) {
      console.error('Ошибка обработки сообщений:', err)
    } finally {
      setLoading(false)
    }
  }, [messages, blockNumber, eventTrigger]) // 👈 добавили eventTrigger


  const columns = [
    testimonials.slice(0, 15),
    testimonials.slice(15, 35),
    testimonials.slice(35, 50),
  ]

  const { data: tokenFee } = useScaffoldReadContract({
    contractName: 'WordGame',
    functionName: 'tokenFee',
    watch: false, // Не обновлять автоматически
  })

  const handleSubmit1 = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const word = formData.get('value1') as string

    try {
      if (!word.trim()) throw new Error('Введите слово')
      if (!publicClient) throw new Error('Нет доступа к publicClient')
      if (!deployedContractData?.address)
        throw new Error('Неизвестен адрес WordGame')
      if (!deployedContractData2?.address)
        throw new Error('Неизвестен адрес MyToken')
      if (!tokenFee) throw new Error('Неизвестна стоимость tokenFee')

      // Считаем allowance для MyToken с адреса пользователя на контракт WordGame
      const allowanceRaw = await publicClient.readContract({
        address: deployedContractData2.address, // адрес MyToken (токена)
        abi: deployedContractData2.abi, // ABI токена (ERC20)
        functionName: 'allowance',
        args: [connectedAddress!, deployedContractData.address], // (userAddress, WordGameAddress)
      })

      const allowanceBigInt = BigInt(allowanceRaw.toString())
      const threshold = BigInt(10 ** 16) // 0.01 токена в wei (при decimals=18)

      // Если allowance < threshold, делаем approve
      if (allowanceBigInt < threshold) {
        const approveHash = await writeTokenContractAsync({
          functionName: 'approve',
          args: [deployedContractData.address, tokenFee],
        })

        if (!approveHash) throw new Error('Не удалось получить хэш approve')
        await publicClient.waitForTransactionReceipt({ hash: approveHash })
      }

      // Теперь вызываем addWord
      const addWordHash = await writeWordGameContractAsync({
        functionName: 'addWord',
        args: [word],
      })

      if (!addWordHash)
        throw new Error('Не удалось получить хэш транзакции addWord')

      await publicClient.waitForTransactionReceipt({ hash: addWordHash })
      alert('🎉 Слово успешно записано в блокчейн!')
      setWordInput('')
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

  

  useEffect(() => {
    if (!publicClient || !deployedContractData?.address || !shouldWatch) return

    const unwatch = publicClient.watchContractEvent({
      address: deployedContractData.address,
      abi: deployedContractData.abi,
      eventName: 'WordAdded',
      onLogs: logs => {
        console.log('📡 Событие WordAdded поймано:', logs)
        setEventTrigger(prev => prev + 1) // триггер для обновления
      },
    })

    return () => {
      unwatch()
    }
  }, [publicClient, deployedContractData?.address, shouldWatch])


  return (
    <>
      <div className='relative text-center'>
        <motion.div
          className='section-title pt-30 text-center text-2xl font-bold md:text-3xl'
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 1 }}
        >
          <h1> Web3 Page Word Game! </h1>
        </motion.div>
      </div>
      <div className='flex flex-col items-center justify-center space-x-2'>
        {/* <p className="my-2 font-medium">Connected Address:</p>
            <Address address={connectedAddress} /> */}

        <ShuffleText text='Send us a message!' />

        <section className='relative overflow-hidden py-1'>
          <div className='container'>
            <h2 className='text-black-400 section-description mt-5 text-center text-2xl font-bold'>
              Leave your message - it will be recorded on the blockchain and
              displayed here!
            </h2>

            <div className='mt-4 text-center'>
              <h2 className='text-black-400 text-2xl font-bold'>
                {isSepolia ? 'Contract Address: ' : 'ONLY SEPOLIA'}
                {deployedContractData?.address && isSepolia && (
                  <span className='font-semibold text-[#2d97a5]'>
                    <a
                      href={`https://sepolia.etherscan.io/address/${deployedContractData?.address}`}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='title-2 chainColor'
                    >
                      {isMobile ? (
                        shortenAddress(deployedContractData?.address || '')
                      ) : (
                        <ShuffleText
                          text={deployedContractData?.address || ''}
                        />
                      )}
                    </a>
                  </span>
                )}
              </h2>
              <br />
              <form onSubmit={handleSubmit1}>
                <input
                  name='value1'
                  value={wordInput}
                  onChange={(e) => setWordInput(e.target.value)}
                  placeholder='Enter a word'
                  className='mb-2 rounded border p-2'
                />
                <button
                  type='submit'
                  className='ml-2 rounded-lg border border-gray-400 bg-[#010d3e] px-6 py-2 font-bold text-white hover:bg-[#4035dd] hover:text-white'
                >
                  Text enter
                </button>
              </form>
            </div>

            {loading ? (
              <div className='flex justify-center py-10'>
                Downloading testimonials...
              </div>
            ) : (
              <div className='mt-10 flex max-h-[738px] justify-center overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] text-black'>
                <div className='block w-full max-w-[300px] md:hidden'>
                  <TestimonialsColumn
                    testimonials={testimonials}
                    duration={80}
                  />
                </div>

                <div className='hidden w-full gap-6 p-5 md:flex'>
                  {columns.map((column, i) => (
                    <TestimonialsColumn
                      key={i}
                      testimonials={column}
                      className='flex-1'
                      duration={90 + i * 5}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  )
}

export default Home
