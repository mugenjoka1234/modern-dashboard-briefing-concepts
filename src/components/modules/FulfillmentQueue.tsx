import { ChevronRight } from 'lucide-react'
import type { FulfillmentItem, ActionItem } from '../../data/mock-data'
import { Button } from '../../design-system'

interface Props {
  items: FulfillmentItem[]
  onFlow: (a: ActionItem) => void
  onDetail?: () => void
}

const modeConfig = {
  shipping: { emoji: '📦', label: 'Ship' },
  pickup: { emoji: '🏪', label: 'Pickup' },
  delivery: { emoji: '🛵', label: 'Deliver' },
}

const statusConfig = {
  overdue: { bar: 'border-l-red-400', deadlineColor: 'text-brand-danger font-semibold', badge: 'bg-brand-primary text-white' },
  new: { bar: 'border-l-blue-300', deadlineColor: 'text-gray-500', badge: 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300' },
  preparing: { bar: 'border-l-amber-400', deadlineColor: 'text-amber-600', badge: 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300' },
  ready: { bar: 'border-l-green-400', deadlineColor: 'text-brand-success font-medium', badge: 'bg-brand-success text-white hover:opacity-90' },
}

export default function FulfillmentQueue({ items, onFlow, onDetail }: Props) {
  if (items.length === 0) return null

  const overdue = items.filter(i => i.status === 'overdue')

  const handleItemFlow = (item: FulfillmentItem) => {
    onFlow({
      id: `fulfil-${item.id}`,
      type: 'order',
      urgency: item.status === 'overdue' ? 'critical' : 'normal',
      title: `Order ${item.orderId} — ${item.customerName}`,
      subtitle: item.items,
      age: item.deadline,
      actionLabel: modeConfig[item.mode].label,
      channel: item.channel,
      flow: 'order-detail',
    })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Fulfillment
          </p>
          {overdue.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border font-semibold bg-red-50 text-red-700 border-red-200">
              {overdue.length} overdue
            </span>
          )}
        </div>
        <span className="text-xs text-gray-400">{items.length} open</span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-gray-100">
        {items.map(item => {
          const mode = modeConfig[item.mode]
          const status = statusConfig[item.status]

          return (
            <div key={item.id} className={`pl-4 pr-5 py-4 border-l-4 ${status.bar}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <span className="text-base leading-none flex-none mt-0.5">{mode.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-mono text-gray-400">{item.orderId}</span>
                      <span className="text-gray-300 text-xs">·</span>
                      <span className="text-xs font-medium text-gray-600">{item.customerName}</span>
                      {item.channel && (
                        <span className="text-[10px] text-gray-400 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded">
                          {item.channel}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate">
                      {item.items}
                    </p>
                    <p className={`text-xs mt-0.5 ${status.deadlineColor}`}>{item.deadline}</p>
                  </div>
                </div>

                <Button variant="primary" size="sm" onClick={() => handleItemFlow(item)}>{mode.label}</Button>
              </div>
            </div>
          )
        })}
      </div>

      {onDetail && (
        <div className="px-5 pb-4">
          <button
            onClick={onDetail}
            className="mt-3 flex w-full items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            <span>See detail</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
