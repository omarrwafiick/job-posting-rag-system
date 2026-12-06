import type { ReactNode } from 'react'

export type MessageRole = 'assistant' | 'user'

interface ChatMessageProps {
  role: MessageRole
  children: ReactNode
  isError?: boolean
}

export function ChatMessage({ role, children, isError = false }: ChatMessageProps) {
  return (
    <article className={`message-row ${role}`}>
      <div className={`message-content${isError ? ' message-error' : ''}`}>{children}</div>
    </article>
  )
}
