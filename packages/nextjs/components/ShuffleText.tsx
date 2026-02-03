'use client';

import { useState, useEffect } from 'react'

const velocity = 50

const shuffleArray = (arr: string[]): string[] => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

const ShuffleText = ({ text }: { text: string }) => {
  const [shuffledText, setShuffledText] = useState(text)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (!hovered) return
    let currentIndex = 0

    const shuffleEffect = () => {
      if (currentIndex === text.length) {
        setShuffledText(text)
        return
      }

      setTimeout(() => {
        const textArray = text.split('')
        const shuffled = shuffleArray([...textArray])
        for (let i = 0; i < currentIndex; i++) {
          shuffled[i] = text[i]
        }
        setShuffledText(shuffled.join(''))
        currentIndex++
        shuffleEffect()
      }, velocity)
    }

    shuffleEffect()
  }, [hovered, text])

  return (
    <span
      className='cursor-pointer font-mono text-2xl tracking-wider uppercase hover:text-[#6bf018]'
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {shuffledText}
    </span>
  )
}

export default ShuffleText
