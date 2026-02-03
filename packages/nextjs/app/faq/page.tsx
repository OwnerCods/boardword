'use client';

import { ExternalLinkButton } from '~~/components/common'
import { InformationSection, InlineCode } from '~~/components/common'
import { Address } from '~~/components/scaffold-eth'
import { motion } from 'framer-motion'
import { useDeployedContractInfo } from '~~/hooks/scaffold-eth'
import '~~/styles/globals.css'

export default function StatDisplay() {
  const { data: deployedContractData } = useDeployedContractInfo({
    contractName: 'WordGame',
  })
  return (
    <div className='bg-base-100 rounded-xl p-10 shadow-lg'>
      <div className='mb-10 flex flex-col items-center justify-center gap-2'>
        <div className='flex items-center gap-3'>
          <h3 className='text-center text-2xl font-bold md:text-3xl'>
            <motion.div
              className='section-title pt-10 text-center text-2xl font-bold md:text-3xl'
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ duration: 1 }}
            >
              <h1 className='pt-10 text-center'>
                {' '}
                Contract Etherscan chain sepolia{' '}
              </h1>
            </motion.div>{' '}
          </h3>
        </div>
        <Address
          size='xl'
          address={deployedContractData?.address}
        />
      </div>

      <div className=''>
        <InformationSection
          summary={
            <>
              <InlineCode text='WordGame ' /> — это децентрализованная лента
              объявлений и признаний, работающая в блокчейне Ethereum Sepolia.
              Здесь каждый может оставить короткое сообщение — признание в
              любви, предложение о продаже, жизненную мысль или просто
              приветствие миру. Все сообщения сохраняются навсегда в блокчейне и
              видны каждому пользователю сайта. Это новая форма открытого и
              неподцензурного общения — без серверов, без модерации, только
              честные слова на цепочке.
            </>
          }
          summary2={
            <>
              Хотя <InlineCode text='WordGame' /> работает без цензуры и
              посредников, это не означает вседозволенности. Блокчейн хранит
              каждое сообщение навсегда. Вы не сможете удалить написанное, даже
              если передумаете. Подключите кошелёк, напишите что-то от сердца —
              и станьте частью децентрализованной истории ✨ В{' '}
              <InlineCode text='WordGame' /> каждое сообщение — это блок в
              цепочке живых слов.
            </>
          }
          details={[
            <>
              Убедитесь, что вы используете сеть Sepolia. Если нет — сайт
              предложит переключиться автоматически.
            </>,
          ]}
          details2={[
            <>
              ❤️ Что можно писать? Признания в любви Объявления о продаже
              Юмористические фразы Пожелания Обращения к кому-то Запрещено:
              писать угрозы, оскорбления, нарушать законы.{' '}
            </>,
          ]}
          gettingStarted={[
            <>
              Перед тем как начать, убедитесь, что у вас установлен
              криптовалютный кошелёк, такой как: <InlineCode text='MetaMask' />{' '}
              или любой другой через <InlineCode text='WalletConnect' />
              Выберите свой кошелёк. Подтвердите подключение.
            </>,

            <>
              📌 Убедитесь, что вы используете сеть Sepolia. Если нет — сайт
              предложит переключиться автоматически.
            </>,
            <>
              Тестовые ETH можно приобрести по ссылке 👉{' '}
              <ExternalLinkButton href=' https://www.alchemy.com/faucets/ethereum-sepolia' />
            </>,
          ]}
          gettingStarted2={[
            <>
              {' '}
              <InlineCode text='Требования:' />
              ETH – для оплаты газа (комиссии сети Ethereum).
            </>,
            <>
              PLX – необходимо 0.01 токена (можно купить по курсу 0.05 ETH за 1
              PLX).
            </>,
            <>
              <InlineCode text='Покупка токенов PLX:' /> Перед отправкой
              объявления нужно купить 0.01 PLX = 0.0005 ETH.
            </>,

            <>
              {' '}
              На странице проекта "Crypto" 👉
              <ExternalLinkButton href='http://localhost:3000/crypto' />,
              предусмотрен прямой обмен.
            </>,
            <>
              {' '}
              По курсу: 1 PLX = 0.05 ETH 👉 Нужно обменять 0.0005 ETH на 0.01
              PLX.
            </>,
            <>
              <InlineCode text='Как оставить сообщение ' /> Введите короткий
              текст (например:«Продаю велик, писать в лс» «Леночка, я тебя
              люблю», «Куплю Bitcoin. Срочно!»)
            </>,

            <>
              Подтвердите транзакцию в своём кошельке (оплата в Sepolia ETH
              будет минимальной). посмотреть можно по ссылке
              <ExternalLinkButton href='https://sepolia.etherscan.io/address/0x304B7B720EB1d73ad3fd87BB2b761237775D1Ba5' />
            </>,
            <>Ваше сообщение появится в общей ленте спустя несколько секунд.</>,
            <>
              📌 Важно: можно добавить только одно сообщение за раз. Новые
              сообщения постепенно вытесняют старые — в ленте хранится только 50
              последних сообщений.
            </>,
          ]}
        />
      </div>

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-2'>
        <div>
          <p className='text-xl'>
            Хотя WordGame работает без цензуры и посредников, это не означает
            вседозволенности. Блокчейн хранит каждое сообщение навсегда. Вы не
            сможете удалить написанное, даже если передумаете. ❗
            <InlineCode text='❗ Запрещены: ' /> ❗ Матерные выражения
            Оскорбления и унижения Пропаганда насилия, расизма, вражды Любые
            действия, нарушающие законодательство
          </p>
        </div>

        <div className='bg-base-100 flex flex-wrap items-center justify-around rounded-xl'>
          <ul className='text-xl'>
            
            <li>
              🧠 Помните: за свободой следует ответственность. Мы не фильтруем
              ваши слова, но каждый участник проекта — человек. Проявляйте
              уважение, доброжелательность и внутреннюю культуру.
            </li>
            <li>
              🤝 Пишите так, как будто вас услышат близкие. Ведь, возможно,
              именно они читают эти строки.
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
