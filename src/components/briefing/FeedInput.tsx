import { useState } from 'react'

interface Props {
  sendColor?: string  // kept for API compatibility, unused in light theme
  placeholder?: string
  isStreaming?: boolean
  onSubmit: (value: string) => void
}

export default function FeedInput({
  placeholder = 'Ask anything about your store...',
  isStreaming = false,
  onSubmit,
}: Props) {
  const [value, setValue] = useState('')

  function handleSubmit() {
    if (!value.trim() || isStreaming) return
    onSubmit(value.trim())
    setValue('')
  }

  return (
    <div className="bg-gray-50 border-t border-gray-100 px-[10px] py-[6px] flex gap-[6px] items-center flex-none">
      <div className="flex-1 bg-white border border-gray-200 rounded-xl h-[22px] px-[10px] flex items-center">
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          placeholder={isStreaming ? 'Thinking...' : placeholder}
          disabled={isStreaming}
          className="bg-transparent w-full text-[7px] text-gray-600 placeholder-gray-300 outline-none disabled:opacity-50"
        />
      </div>
      <button
        onClick={handleSubmit}
        disabled={isStreaming || !value.trim()}
        className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[9px] text-white flex-none transition-opacity bg-brand-primary disabled:opacity-30"
      >
        {isStreaming ? '…' : '↑'}
      </button>
    </div>
  )
}
