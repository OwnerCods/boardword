"use client";

import { ExternalLinkButton } from '~~/components/common'
import {
  InformationSectionSindicat,
  InlineCodeSindicat,
} from '~~/components/common'
import React, { useState, useEffect } from 'react'
import Modal from '~~/components/Modal'
import Link from 'next/link'
import { contractAddressPS } from '~~/components/contract'
import { contractAbiPS } from '~~/components/contract'
import { motion } from 'framer-motion'
import { useAccount, useChainId, useReadContract } from 'wagmi'
import { useRouter } from 'next/navigation'

export default function Page() {
  const [open, setOpen] = useState(true)

  const router = useRouter()

  const { address, isConnected } = useAccount()

  const chainId = useChainId()

  // const { chainId } = await provider.getNetwork();

  const { data: decimals } = useReadContract({
    address: contractAddressPS,
    functionName: 'decimals',
    abi: contractAbiPS,
  }) as { data: number | undefined }

  const { data: balanceOf, isLoading } = useReadContract({
    address: contractAddressPS,
    abi: contractAbiPS,
    functionName: 'balanceOf',
    args: [address],
    query: {
      enabled: isConnected, // Запрос выполняется только при подключенном кошельке
    },
  }) as { data: bigint | undefined; isLoading: boolean }

  //const minRequired = 0.2; // Минимальное требуемое количество токенов 0.1 для входа Web3 Sindicat
  const minRequired = 0.1
  const minRequiredWei = decimals
    ? BigInt(Math.floor(minRequired * 10 ** decimals))
    : BigInt(0)
  // Конвертируем 0.2 токена в BigInt с учетом decimals
  //const minRequiredWei = BigInt(Math.floor(minRequired * 10 ** decimals));

  const hasToken =
    balanceOf && decimals !== undefined && balanceOf >= minRequiredWei

  // Проверка доступа при загрузке страницы
  // useEffect(() => {
  //   if (!isLoading && !hasToken && isConnected) {
  //     router.push('/') // Редирект, если нет токена
  //   }
  // }, [isLoading, hasToken, isConnected, router])

  const handleClose = () => {
    if (chainId !== 11155111) {
      alert('ERROR: Please switch to Sepolia network')
      return
    }
    if (hasToken) {
      setOpen(false)
    } else {
      // модалка не закроется
      alert(
        'Для продолжения необходимо владеть PLX токеном, приобретите на странице Crypto'
      )
    }
  }

  return (
    <>
      <div className='flex flex-nowrap gap-4 overflow-x-auto pb-2 md:overflow-x-hidden'>
        {[...Array(15)].map((_, i) => (
          <h1
            key={i}
            className='flex-shrink-0 pt-2'
          >
            Crypto Syndicate: <br /> Members by Proof!
          </h1>
        ))}
      </div>

      <div className='relative flex min-h-screen flex-col items-center justify-start pt-5'>
        <div className='relative text-center'>
          <motion.div
            className='section-title pt-45 text-center text-2xl font-bold md:text-3xl'
            initial={{ opacity: 0, y: -120 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            transition={{ duration: 1 }}
          >
            <h1> Crypto Syndicate : Members by Proof! </h1>
          </motion.div>
        </div>

        {/* Основной контент */}
        <div className='flex w-full flex-1 flex-col items-center justify-center'>
          {/* Здесь может быть ваш основной контент */}
        </div>

        <div className='mx-auto flex w-full max-w-3xl flex-col items-center justify-center p-6 text-center'>
          <h1 className='mb-6 text-3xl font-bold text-gray-900 dark:text-white'>
            {/* Здесь может быть ваш основной контент */}
          </h1>

          <div className='prose prose-lg dark:prose-invert space-y-4 text-gray-400 dark:text-gray-300'>
            <p className='text-lg leading-relaxed'>
              — это закрытое сообщество экспертов в блокчейн-технологиях,
              криптоварютной торговле и инсайдерской аналитике.
            </p>

            <ul className='mx-auto max-w-md list-inside list-disc space-y-2 text-left text-xl'>
              <li>
                Глубокий анализ перспективных токенов и стратегии прибыльной
                торговли
              </li>
              <li>
                Эксклюзивный доступ к инсайдам по запускам монет, листингам и
                скрытым гемам
              </li>

              <li>
                Разработка и аудит смарт-контрактов, созданием собственных
                web3-проектов
              </li>
            </ul>

            <p className='mt-4 leading-relaxed'>
              Только для проверенных участников — вход{' '}
              <span className='font-semibold'>Proof of Reputation.</span>
            </p>
          </div>
        </div>

        {/* InformationSection - теперь будет внизу */}
        <div className='w-full max-w-4xl px-4 pb-10'>
          <div className='bg-base-100 flex flex-col gap-3 rounded-4xl p-10 shadow-lg'>
            <InformationSectionSindicat
              Summary={
                <>
                  <InlineCodeSindicat text='Crypto Syndicate: Members by Proof! ' />
                  — это закрытое сообщество профессионалов и энтузиастов
                  блокчейн-индустрии, объединённых эксклюзивным доступом по
                  on-chain-доказательствам. Мы занимаемся исследованием и
                  трейдингом перспективных токенов, стратегической аналитикой
                  DeFi-проектов и ранним входом в криптостартапы. Главное
                  преимущество — доступ к проверенным инсайдам и сигналам,
                  которые недоступны широкой публике. Участие в синдикате — это
                  не просто клуб, а реальный edge на рынке.
                </>
              }
              Summary2={
                <>
                  <InlineCodeSindicat text='Crypto Syndicate: Members by Proof! ' />{' '}
                  — закрытое сообщество трейдеров, инвесторов и
                  криптоаналитиков, объединённых через on-chain-доказательства
                  участия. Мы профессионально занимаемся торговлей токенами и
                  криптовалютами как на децентрализованных, так и
                  централизованных рынках, а также организуем покупку и продажу
                  криптовалют в различных городах через сеть доверенных агентов.
                  Внутри синдиката — эксклюзивный доступ к инсайдам, ранним
                  проектам, приватным сейлам и аналитике. Это больше, чем группа
                  — это инструмент для получения рыночного преимущества.
                </>
              }
              Details={[
                <>
                  Убедитесь, что вы используете сеть Ethereum. Если нет — сайт
                  предложит переключиться автоматически.
                </>,
              ]}
              Details2={[
                <>
                  ❤️ В группе Crypto Syndicate: Members by Proof! разрешено
                  публиковать только проверенные сигналы, инсайдерскую
                  информацию, аналитические обзоры, актуальные новости, отчёты
                  по сделкам и вопросы по операциям внутри синдиката. Флуд,
                  оффтоп и внешняя реклама — строго запрещены.{' '}
                </>,
              ]}
              GettingStarted={[
                <>
                  <InlineCodeSindicat text='Соблюдение локального законодательства' />
                  ⚖️ Мы не даём юридических или налоговых советов. Участники
                  самостоятельно несут ответственность за свои действия в рамках
                  своей юрисдикции.
                </>,
                <>
                  📌{' '}
                  <InlineCodeSindicat text='Оффлайн-операции только с доверенными агентами' />
                  🏙 Покупка/продажа криптовалют в городах проводится через
                  проверенных участников. Все сделки — строго по правилам
                  безопасности и верификации.
                </>,
                <>
                  <InlineCodeSindicat text='Поддержка и конструктив — в приоритете' />
                  🤝 Мы здесь, чтобы помогать друг другу зарабатывать и расти.
                  Уважительное поведение, помощь новичкам и обмен опытом
                  поощряются.
                </>,
              ]}
              GettingStarted2={[
                <>
                  <InlineCodeSindicat text='Конфиденциальность  — превыше всего' />
                  🔒 Всё, что публикуется в группе, остаётся в группе. Запрещено
                  делиться информацией, инсайдами, стратегиями и сигналами с
                  третьими лицами.)
                </>,
                <>
                  <InlineCodeSindicat text='Верификация участия по on-chain-данным' />
                  ✅ Участие возможно только через проверку владения
                  токеном-допуском или по приглашению от действующего участника
                  с on-chain-подтверждением.
                </>,

                <>
                  <InlineCodeSindicat text='Запрещены скам, шиллинг и спам' />
                  🚫 Любая реклама без согласования, обсуждение некачественных
                  проектов или попытка обмана — мгновенное исключение и
                  блокировка.
                </>,
              ]}
            />
          </div>
        </div>
        <Modal
          isOpen={open}
          onClose={handleClose}
        >
          <h2 className='mb-2 text-2xl font-bold text-[#010d3e]'>
            Content for crypto syndicate of Plexus (PLX) token holders{' '}
          </h2>
          {/* <p className="text-gray-600 mb-4">приобретите PLX Token</p> */}

          {isLoading ? (
            <p className='text-gray-500'>Проверка владения токеном...</p>
          ) : hasToken ? (
            <h2 className='text-blue-600 underline hover:text-blue-800'>
              <button
                onClick={() => setOpen(false)}
                className='rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700'
              >
                Вход разрешен!
              </button>
            </h2>
          ) : (
            <div className='space-y-2'>
              <p className='font-semibold text-red-600'>
                У вас нет PLX токена. Доступ запрещён.
              </p>
              <Link
                href='/crypto'
                className='text-blue-600 underline hover:text-blue-800'
              >
                Перейти к покупке токена
              </Link>
            </div>
          )}
        </Modal>
      </div>
    </>
  )
}
