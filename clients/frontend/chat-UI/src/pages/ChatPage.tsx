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
  const threadId = APP_CONFIG.initialThreadId
  const [isAuthenticating, setIsAuthenticating] = useState(APP_CONFIG.isApiConfigured)
  const [isSending, setIsSending] = useState(false)
  const [authError, setAuthError] = useState('')
  const [requestError, setRequestError] = useState('')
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

  return (
    <div className="app-shell">
      <main className="chat-panel">
        <section className="conversation" aria-label="Chat conversation">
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
              placeholder="Type your message..."
            />
          </div>
        </footer>
      </main>
    </div>
  )
}

export default ChatPage
