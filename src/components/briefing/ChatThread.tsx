import { useEffect, useRef } from 'react'
import type { ChatMessage } from '../../mock/useMockAI'

interface Props {
  messages: ChatMessage[]
  isStreaming: boolean
}

export default function ChatThread({ messages, isStreaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) return null

  return (
    <div className="border-t border-gray-100 flex flex-col">
      {messages.map((msg, i) => (
        <div
          key={msg.id}
          className={`px-3 py-[7px] border-b border-gray-100 last:border-0 ${
            msg.from === 'user' ? 'bg-gray-50' : 'bg-white'
          }`}
        >
          <div className={`text-[6.5px] font-semibold uppercase tracking-wider mb-[3px] ${
            msg.from === 'user' ? 'text-gray-400' : 'text-gray-300'
          }`}>
            {msg.from === 'user' ? 'You' : 'Commerce AI'}
          </div>
          <div className={`text-[8px] leading-[1.5] ${
            msg.from === 'user' ? 'text-gray-600' : 'text-gray-500'
          }`}>
            {msg.content}
            {msg.from === 'assistant' && isStreaming && i === messages.length - 1 && (
              <span className="inline-block w-[1px] h-[9px] bg-gray-400 ml-[2px] animate-pulse align-middle" />
            )}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
