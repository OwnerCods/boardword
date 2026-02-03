import { ReactNode } from 'react'

interface InformationSectionProps {
  summary: ReactNode
  summary2: ReactNode
  details: ReactNode[]
  details2: ReactNode[]
  gettingStarted: ReactNode[]
  gettingStarted2: ReactNode[]
}

export const InformationSection: React.FC<InformationSectionProps> = ({
  summary,
  summary2,
  details,
  details2,
  gettingStarted,
  gettingStarted2,
}) => {
  return (
    <div className='collapse-plus bg-base-200 collapse '>
      <input
        type='checkbox'
        name='my-accordion-1'
      />
      <div className='collapse-title text-3xl font-bold'>  
        <div className='collapse-title text-3xl font-bold'>
          Добро пожаловать в WordGame
        </div>
      </div>
      <div className='collapse-content'>
        <div className='mb-10'>
          <p className='text-xl'>{summary}</p>
        </div>
        <div className='mb-10'>
          <p className='text-xl'>{summary2}</p>
        </div>
        <div className='grid grid-cols-1 gap-14 lg:grid-cols-2'>
          <div>
            <h3 className='text-2xl font-bold'>Подключение:</h3>
            <ol className='list-inside list-decimal text-xl'>
              {gettingStarted.map((step, index) => (
                <li
                  key={index}
                  className='mb-1'
                >
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className='text-2xl font-bold'>
              Инструкция по отправке сообщения в смарт-контракт:
            </h3>
            <ol className='list-inside list-decimal text-xl'>
              {gettingStarted2.map((step, index) => (
                <li
                  key={index}
                  className='mb-1'
                >
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className='text-2xl font-bold'>Details</h3>
            <ul className='list-inside list-disc text-xl'>
              {details.map((detail, index) => (
                <li
                  key={index}
                  className='mb-1 text-xl'
                >
                  {detail}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className='text-2xl font-bold'>Details</h3>
            <ul className='list-inside list-disc text-xl'>
              {details2.map((detail, index) => (
                <li
                  key={index}
                  className='mb-1 text-xl'
                >
                  {detail}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
