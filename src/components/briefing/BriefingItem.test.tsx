import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BriefingItem from './BriefingItem'
import type { FeedItem } from '../../fixtures/briefing-fixtures'

const baseItem: FeedItem = {
  id: 'test-item',
  accent: 'ok',
  category: 'Today',
  metric: '$2,840',
  metricSize: 'lg',
  metricColor: 'green',
  detail: 'On track',
  pinnable: true,
}

describe('BriefingItem', () => {
  it('renders category and metric', () => {
    render(<BriefingItem item={baseItem} isPinned={false} onPin={() => {}} />)
    expect(screen.getByText('TODAY')).toBeInTheDocument()
    expect(screen.getByText('$2,840')).toBeInTheDocument()
  })

  it('renders detail text', () => {
    render(<BriefingItem item={baseItem} isPinned={false} onPin={() => {}} />)
    expect(screen.getByText('On track')).toBeInTheDocument()
  })

  it('calls onPin when pin button clicked', async () => {
    const onPin = vi.fn()
    render(<BriefingItem item={baseItem} isPinned={false} onPin={onPin} />)
    await userEvent.click(screen.getByRole('button', { name: /pin/i }))
    expect(onPin).toHaveBeenCalledWith('test-item')
  })

  it('renders alert rows', () => {
    const item: FeedItem = {
      ...baseItem,
      metric: undefined,
      alerts: [{ icon: '🔴', text: 'Something broke', variant: 'red' }],
    }
    render(<BriefingItem item={item} isPinned={false} onPin={() => {}} />)
    expect(screen.getByText('Something broke')).toBeInTheDocument()
  })

  it('does not render pin button when pinnable is false', () => {
    const item: FeedItem = { ...baseItem, pinnable: false }
    render(<BriefingItem item={item} isPinned={false} onPin={() => {}} />)
    expect(screen.queryByRole('button', { name: /pin/i })).not.toBeInTheDocument()
  })
})
