import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export type MessageRole = 'assistant' | 'user'

interface ChatMessageProps {
  role: MessageRole
  children: ReactNode
  isError?: boolean
}

export function ChatMessage({ role, children, isError = false }: ChatMessageProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.article
      className={`message-row ${role}`}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.60, ease: 'easeOut' }}
    >
      {role === 'assistant' && (
        <svg className="message-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M10 5.8v4.5l2.8 1.8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <div className={`message-content${isError ? ' message-error' : ''}`}>{children}</div>
      {role === 'user' && (
        <svg className="message-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M4.6 16.4c.5-2.7 2.4-4.2 5.4-4.2s4.9 1.5 5.4 4.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}
    </motion.article>
  )
}
