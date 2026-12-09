import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChatComposer } from '../components/ChatComposer'
import { ChatMessage, type MessageRole } from '../components/ChatMessage'
import { clientAPI } from '../services/clientAPI'
import { ConstantsService } from '../services/constants.service'

interface Message {
  id: number
  role: MessageRole
  content: string
  isError?: boolean
}

interface ChatResponse {
  content?: unknown
  data?: unknown
}

const { APP_CONFIG } = ConstantsService
const api = new clientAPI(APP_CONFIG.apiUrl)
const suggestedPrompts = [
  'Find HR and recruiting profiles on LinkedIn in [location] for [industry].',
  'Find LinkedIn jobs for [job title] in [location] and summarize the hiring companies.',
  'Show Glassdoor company reviews relevant to [industry or role].',
  'Compare Glassdoor reviews for [company 1] and [company 2], focusing on pay, culture, and work-life balance.',
]

function getMessageContent(response: unknown): string {
  if (typeof response === 'string') {
    return response
  }

  if (typeof response === 'object' && response !== null) {
    const result = response as ChatResponse
    if (typeof result.content === 'string') {
      return result.content
    }
    if (typeof result.data === 'string') {
      return result.data
    }
  }

  throw new Error('The chat API returned an unexpected response.')
}

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = error.response
    if (
      typeof response === 'object' &&
      response !== null &&
      'data' in response &&
      typeof response.data === 'object' &&
      response.data !== null &&
      'data' in response.data &&
      typeof response.data.data === 'object' &&
      response.data.data !== null &&
      'message' in response.data.data &&
      typeof response.data.data.message === 'string'
    ) {
      return response.data.data.message
    }
  }

  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function ChatPage() {
  const reduceMotion = useReducedMotion()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isAuthenticating, setIsAuthenticating] = useState(APP_CONFIG.isApiConfigured)
  const [isSending, setIsSending] = useState(false)
  const [authError, setAuthError] = useState('')
  const nextMessageId = useRef(0)
  const authStarted = useRef(false)
  const conversationEndRef = useRef<HTMLDivElement>(null)

  const authenticate = useCallback(async () => {
    if (!APP_CONFIG.isApiConfigured) {
      setAuthError('Set VITE_API_URL to connect to the chat service.')
      setIsAuthenticating(false)
      return
    }

    setIsAuthenticating(true)
    setAuthError('')

    try {
      await api.request<void>('/auth')

      setIsAuthenticating(false)
    } catch (error) {
      setAuthError(`Could not connect to the chat service. ${getErrorMessage(error)}`)
      setIsAuthenticating(false)
    }
  }, [])

  useEffect(() => {
    if (authStarted.current) {
      return
    }

    authStarted.current = true
    void authenticate()
  }, [authenticate])

  useEffect(() => {
    if (messages.length === 0 && !isSending) {
      return
    }

    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isSending])

  const sendMessage = async (message = input) => {
    const query = message.trim()
    if (!query || isSending || isAuthenticating || authError) {
      return
    }

    setInput('')
    setIsSending(true)
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: nextMessageId.current++, role: 'user', content: query },
    ])

    try {
      const response = await api.request<unknown>('/chat', {
        query,
      })
      const content = getMessageContent(response)
      setMessages((currentMessages) => [
        ...currentMessages,
        { id: nextMessageId.current++, role: 'assistant', content },
      ])
    } catch {
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: nextMessageId.current++,
          role: 'assistant',
          content: 'I could not get a response. Please try again.',
          isError: true,
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="app-shell">
      <main className="chat-panel">
        <header className="chat-header">
          <div className="brand-lockup">
            <svg className="brand-logo" aria-hidden="true" width="44" height="44" viewBox="0 0 48 48" fill="none">
              <defs>
                <linearGradient id="brand-spark-gradient" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F0B7FF" />
                  <stop offset="0.52" stopColor="#B98AFF" />
                  <stop offset="1" stopColor="#8655F5" />
                </linearGradient>
              </defs>
              <path
                d="M24 5.5 28.5 19.5 42.5 24 28.5 28.5 24 42.5 19.5 28.5 5.5 24 19.5 19.5 24 5.5Z"
                fill="url(#brand-spark-gradient)"
              />
              <path
                d="M38.2 5.2 39.7 9.3 43.8 10.8 39.7 12.3 38.2 16.4 36.7 12.3 32.6 10.8 36.7 9.3 38.2 5.2Z"
                fill="#F5D7FF"
              />
              <path
                d="M9.3 33.2c2.4 4.5 6.8 7.5 12 8.3"
                stroke="url(#brand-spark-gradient)"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <circle cx="8.1" cy="31.1" r="1.7" fill="#D6B6FF" />
              <circle cx="31.8" cy="38.1" r="1.2" fill="#BD93FF" />
            </svg>
            <p className="brand-title">Opportunity search</p>
          </div>
        </header>
        <section className="conversation" aria-label="Chat conversation">
          <div className="message-list" aria-live="polite">
            <AnimatePresence>
              {messages.length === 0 && (
                <motion.div
                  className="welcome-panel"
                  key="welcome"
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: reduceMotion ? 0 : 0.60, ease: 'easeOut' }}
                >
                  <h1>Job search, grounded in your indexed data</h1>
                  <p>
                    Ask about LinkedIn jobs and HR profiles, or Glassdoor company reviews.
                    This assistant searches indexed data, not live listings.
                  </p>
                  <div className="suggestion-list" aria-label="Suggested job-search prompts">
                    {suggestedPrompts.map((prompt) => (
                      <button
                        className="suggestion-prompt"
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        disabled={isAuthenticating || Boolean(authError) || isSending}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {messages.map((message) => (
              <ChatMessage key={message.id} role={message.role} isError={message.isError}>
                {message.content}
              </ChatMessage>
            ))}
            {isSending && (
              <ChatMessage role="assistant">
                <span className="loading-dots" aria-label="Thinking">
                  <span />
                  <span />
                  <span />
                </span>
              </ChatMessage>
            )}
            <div ref={conversationEndRef} />
          </div>
        </section>

        <footer className="composer-area">
          <div className="composer-wrap">
            {authError && (
              <div className="api-error" role="alert">
                {authError}{' '}
                {APP_CONFIG.isApiConfigured && (
                  <button type="button" onClick={() => void authenticate()}>
                    Try again
                  </button>
                )}
              </div>
            )}
            <ChatComposer
              value={input}
              onChange={setInput}
              onSubmit={() => void sendMessage()}
              disabled={isAuthenticating || Boolean(authError)}
              isLoading={isSending}
              placeholder="Ask about roles, companies, or people..."
            />
          </div>
        </footer>
      </main>
    </div>
  )
}

export default ChatPage
