import { useState, useRef, useCallback, useEffect } from 'react'
import { getResponse } from './mockResponses'
import type { PersonaId } from '../fixtures/briefing-fixtures'

export interface ChatMessage {
  id: number
  from: 'user' | 'assistant'
  content: string
}

export function useMockAI(personaId: PersonaId) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const isStreamingRef = useRef(false)
  const msgIdRef = useRef(0)

  // Cleanup interval on unmount
  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
  }, [])

  const send = useCallback((input: string) => {
    // Read from ref so this callback doesn't need isStreaming in deps
    if (!input.trim() || isStreamingRef.current) return

    isStreamingRef.current = true
    setIsStreaming(true)

    const userId = ++msgIdRef.current
    const assistantId = ++msgIdRef.current

    setMessages(prev => [
      ...prev,
      { id: userId, from: 'user', content: input },
      { id: assistantId, from: 'assistant', content: '' },
    ])

    const fullText = getResponse(personaId, input)
    const words = fullText.split(' ')
    let wordIndex = 0
    let streamed = ''

    intervalRef.current = setInterval(() => {
      if (wordIndex >= words.length) {
        clearInterval(intervalRef.current!)
        isStreamingRef.current = false
        setIsStreaming(false)
        return
      }
      streamed += (wordIndex === 0 ? '' : ' ') + words[wordIndex]
      wordIndex++
      setMessages(prev => {
        const next = [...prev]
        const idx = next.findIndex(m => m.id === assistantId)
        if (idx !== -1) next[idx] = { id: assistantId, from: 'assistant', content: streamed }
        return next
      })
    }, 40)
  }, [personaId])

  const cancel = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      isStreamingRef.current = false
      setIsStreaming(false)
    }
  }, [])

  const reset = useCallback(() => {
    cancel()
    setMessages([])
  }, [cancel])

  return { messages, isStreaming, send, cancel, reset }
}
