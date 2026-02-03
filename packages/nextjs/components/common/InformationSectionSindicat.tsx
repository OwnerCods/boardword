import { ReactNode } from 'react'

interface InformationSectionSindicatProps {
  Summary: ReactNode
  Summary2: ReactNode
  Details: ReactNode[]
  Details2: ReactNode[]
  GettingStarted: ReactNode[]
  GettingStarted2: ReactNode[]
}

export const InformationSectionSindicat: React.FC<
  InformationSectionSindicatProps
> = ({
  Summary,
  Summary2,
  Details,
  Details2,
  GettingStarted,
  GettingStarted2,
}) => {
  return (
    <div className='collapse-plus bg-base-200 collapse'>
      <input
        type='checkbox'
        name='my-accordion-1 '
        className='ml-4'
      />
      <div className='collapse-title text-3xl font-bold'>
        <h1 className='collapse-title text-3xl font-bold'>
          Welcome to Crypto Syndicate
        </h1>
      </div>
      <div className='collapse-content'>
        <div className='mb-10'>
          <p className='text-xl'>{Summary}</p>
        </div>
        <div className='mb-10'>
          <p className='text-xl'>{Summary2}</p>
        </div>
        <div className='grid grid-cols-1 gap-14 lg:grid-cols-2'>
          <div>
            <h3 className='text-2xl font-bold'>Warning:</h3>
            <ol className='list-inside list-decimal text-xl'>
              {GettingStarted.map((step, index) => (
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
            <h3 className='text-2xl font-bold'>Band rules:</h3>
            <ol className='list-inside list-decimal text-xl'>
              {GettingStarted2.map((step, index) => (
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
              {Details.map((detail, index) => (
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
              {Details2.map((detail, index) => (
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
