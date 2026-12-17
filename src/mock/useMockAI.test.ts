import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useMockAI } from './useMockAI'

describe('useMockAI', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('starts with empty messages and not streaming', () => {
    const { result } = renderHook(() => useMockAI('devon'))
    expect(result.current.messages).toHaveLength(0)
    expect(result.current.isStreaming).toBe(false)
  })

  it('adds user message immediately on send', () => {
    const { result } = renderHook(() => useMockAI('devon'))
    act(() => { result.current.send('show me stock') })
    const msg = result.current.messages[0]
    expect(msg.from).toBe('user')
    expect(msg.content).toBe('show me stock')
    expect(typeof msg.id).toBe('number')
  })

  it('sets isStreaming true after send', () => {
    const { result } = renderHook(() => useMockAI('devon'))
    act(() => { result.current.send('any question') })
    expect(result.current.isStreaming).toBe(true)
  })

  it('adds assistant message and stops streaming after timer completes', () => {
    const { result } = renderHook(() => useMockAI('devon'))
    act(() => { result.current.send('stock') })
    act(() => { vi.runAllTimers() })
    const lastMsg = result.current.messages[result.current.messages.length - 1]
    expect(lastMsg.from).toBe('assistant')
    expect(result.current.isStreaming).toBe(false)
  })

  it('uses persona-aware responses — devon stock vs rosa stock differ', () => {
    const { result: devonResult } = renderHook(() => useMockAI('devon'))
    const { result: rosaResult } = renderHook(() => useMockAI('rosa'))
    act(() => { devonResult.current.send('stock') })
    act(() => { rosaResult.current.send('stock') })
    act(() => { vi.runAllTimers() })
    const devonReply = devonResult.current.messages.find(m => m.from === 'assistant')?.content
    const rosaReply = rosaResult.current.messages.find(m => m.from === 'assistant')?.content
    expect(devonReply).not.toBe(rosaReply)
  })
})
