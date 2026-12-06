import { useCallback, useEffect, useRef, useState } from 'react'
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

interface AuthResponse {
  token?: string
  data?: {
    token?: string
  }
}

const { APP_CONFIG } = ConstantsService
const api = new clientAPI(APP_CONFIG.apiUrl)

const suggestions = [
  'Help me understand a complex topic',
  'Summarize key ideas from an article',
  'Brainstorm ideas for a new project',
  'Help me write something from scratch',
]

function getToken(response: AuthResponse): string | undefined {
  return response.token ?? response.data?.token
}

function getMessageContent(response: unknown): string {
  if (typeof response === 'string') {
    return response
  }

  if (typeof response === 'object' && response !== null) {
    const result = response as { content?: unknown; data?: unknown }
    if (typeof result.content === 'string') {
      return result.content
    }
    if (typeof result.data === 'string') {
      return result.data
    }
  }

  throw new Error('The chat API returned an unexpected response.')
}

function NewChatIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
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
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [threadId, setThreadId] = useState<number>(APP_CONFIG.initialThreadId)
  const [isAuthenticating, setIsAuthenticating] = useState(APP_CONFIG.isApiConfigured)
  const [isSending, setIsSending] = useState(false)
  const [authError, setAuthError] = useState('')
  const [requestError, setRequestError] = useState('')
  const [hasConversation, setHasConversation] = useState(false)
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
      const response = await api.request<AuthResponse>('/auth')
      const token = getToken(response)
      if (!token) {
        throw new Error('The auth API response did not include a token.')
      }

      api.setHeader('Authorization', `Bearer ${token}`)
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
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isSending])

  const sendMessage = async (prompt = input) => {
    const trimmedPrompt = prompt.trim()
    if (!trimmedPrompt || isSending || isAuthenticating || authError) {
      return
    }

    setRequestError('')
    setInput('')
    setHasConversation(true)
    setIsSending(true)
    setMessages((currentMessages) => [
      ...currentMessages,
      { id: nextMessageId.current++, role: 'user', content: trimmedPrompt },
    ])

    try {
      const response = await api.request<unknown>('/chat', {
        prompt: trimmedPrompt,
        thread_id: threadId,
      })
      const content = getMessageContent(response)
      setMessages((currentMessages) => [
        ...currentMessages,
        { id: nextMessageId.current++, role: 'assistant', content },
      ])
    } catch (error) {
      setRequestError(getErrorMessage(error))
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

  const startNewChat = () => {
    setMessages([])
    setInput('')
    setHasConversation(false)
    setRequestError('')
    setThreadId((currentThreadId) => currentThreadId + 1)
  }

  return (
    <div className="app-shell flex min-h-screen flex-col">
      <header className="topbar">
        <div className="header-actions">
          <span className="status-indicator" role="status">
            <span className={`status-dot${isAuthenticating ? ' is-loading' : authError ? ' is-offline' : ''}`} />
            {isAuthenticating ? 'Connecting' : authError ? 'Offline' : 'Ready'}
          </span>
          <button className="new-chat-button" type="button" onClick={startNewChat}>
            <NewChatIcon />
            New chat
          </button>
        </div>
      </header>

      <main className="chat-main flex min-h-0 flex-1 flex-col">
        <section className="conversation mx-auto flex w-full max-w-[790px] flex-1 flex-col" aria-label="Chat conversation">
          {!hasConversation && (
            <div className="welcome-block">
              <p className="eyebrow">A little space to think</p>
              <h1 className="welcome-title">Where should we begin?</h1>
              <p className="welcome-description">
                Ask a question, explore an idea, or bring a challenge you&apos;re working through.
              </p>
            </div>
          )}

          <div className="message-list" aria-live="polite">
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

          {!hasConversation && (
            <div className="suggestions" aria-label="Suggested prompts">
              {suggestions.map((suggestion) => (
                <button
                  className="suggestion-button"
                  key={suggestion}
                  type="button"
                  disabled={isAuthenticating || Boolean(authError)}
                  onClick={() => void sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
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
            {requestError && !authError && (
              <div className="api-error" role="alert">
                {requestError}
              </div>
            )}
            <ChatComposer
              value={input}
              onChange={setInput}
              onSubmit={() => void sendMessage()}
              disabled={isAuthenticating || Boolean(authError)}
              isLoading={isSending}
              placeholder={isAuthenticating ? 'Connecting to the chat service...' : 'Ask anything...'}
            />
            <p className="composer-hint">
              Press <kbd>Enter</kbd> to send <span aria-hidden="true">·</span> <kbd>Shift</kbd> +{' '}
              <kbd>Enter</kbd> for a new line
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default ChatPage
