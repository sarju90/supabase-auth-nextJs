'use client'

import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  style?: React.CSSProperties
}

export function Card({ children, className = '', hover = false, style }: CardProps) {
  return (
    <div
      className={`
        glass rounded-2xl p-8 shadow-2xl
        ${hover ? 'card-hover' : ''}
        ${className}
      `}
      style={style}
    >
      {children}
    </div>
  )
}
