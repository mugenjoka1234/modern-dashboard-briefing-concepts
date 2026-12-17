import type { FulfillmentItem } from '../../data/mock-data'
import { Button } from '../../design-system'

interface Props {
  fulfillment: FulfillmentItem[]
}

const modeConfig: Record<FulfillmentItem['mode'], { label: string; emoji: string; badgeClass: string; actionLabel: string }> = {
  shipping: { label: 'Shipping', emoji: '📦', badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200', actionLabel: 'Mark shipped' },
  pickup:   { label: 'Pickup',   emoji: '🏪', badgeClass: 'bg-purple-50 text-purple-700 border border-purple-200', actionLabel: 'Mark ready' },
  delivery: { label: 'Delivery', emoji: '🛵', badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200', actionLabel: 'Confirm delivery' },
}

const statusConfig: Record<FulfillmentItem['status'], { label: string; chipClass: string }> = {
  overdue:   { label: 'Overdue',   chipClass: 'bg-red-100 text-red-700 border border-red-200' },
  new:       { label: 'New',       chipClass: 'bg-blue-100 text-blue-700 border border-blue-200' },
  preparing: { label: 'Preparing', chipClass: 'bg-amber-100 text-amber-700 border border-amber-200' },
  ready:     { label: 'Ready',     chipClass: 'bg-green-100 text-green-700 border border-green-200' },
}

const STATUS_ORDER: FulfillmentItem['status'][] = ['overdue', 'new', 'preparing', 'ready']

function SlaSummary({ fulfillment }: { fulfillment: FulfillmentItem[] }) {
  const total = fulfillment.length
  const overdueCount = fulfillment.filter(i => i.status === 'overdue').length
  const readyCount = fulfillment.filter(i => i.status === 'ready').length

  return (
    <div className="px-4 pt-5 pb-4">
      <div className="flex gap-2">
        <div className="flex-1 flex flex-col items-center gap-0.5 px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200">
          <span className="text-lg font-bold text-gray-800 leading-none">{total}</span>
          <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">In queue</span>
        </div>
        <div className={`flex-1 flex flex-col items-center gap-0.5 px-3 py-2.5 rounded-xl border ${overdueCount > 0 ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
          <span className={`text-lg font-bold leading-none ${overdueCount > 0 ? 'text-red-700' : 'text-gray-400'}`}>{overdueCount}</span>
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${overdueCount > 0 ? 'text-red-500' : 'text-gray-400'}`}>Overdue</span>
        </div>
        <div className={`flex-1 flex flex-col items-center gap-0.5 px-3 py-2.5 rounded-xl border ${readyCount > 0 ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
          <span className={`text-lg font-bold leading-none ${readyCount > 0 ? 'text-green-700' : 'text-gray-400'}`}>{readyCount}</span>
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${readyCount > 0 ? 'text-green-500' : 'text-gray-400'}`}>Ready</span>
        </div>
      </div>
    </div>
  )
}

export default function FulfillmentDetail({ fulfillment }: Props) {
  if (fulfillment.length === 0) {
    return <div className="flex items-center justify-center px-6 py-16"><p className="text-sm text-gray-400 text-center">No fulfillment orders for this business type.</p></div>
  }

  const overdueItems = fulfillment.filter(i => i.status === 'overdue')
  const sorted = [...fulfillment].sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status))

  return (
    <div>
      <SlaSummary fulfillment={fulfillment} />

      {overdueItems.length > 0 && (
        <div className="border-t border-gray-100 px-4 pt-4 pb-4">
          <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-2">Overdue</p>
          <div className="flex flex-col gap-2">
            {overdueItems.map(item => {
              const mode = modeConfig[item.mode]
              return (
                <div key={item.id} className="bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-mono text-gray-500">{item.orderId}</span>
                        <span className="text-gray-300 text-xs">·</span>
                        <span className="text-xs font-semibold text-gray-800">{item.customerName}</span>
                      </div>
                      <p className="text-sm font-medium text-gray-900 mt-0.5 truncate">{item.items}</p>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${mode.badgeClass}`}>{mode.emoji} {mode.label}</span>
                        {item.channel && <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 border border-gray-200">{item.channel}</span>}
                      </div>
                      <p className="text-xs text-red-700 font-medium mt-1.5">Due {item.deadline}</p>
                    </div>
                    <Button variant="primary" size="sm">{mode.actionLabel}</Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="border-t border-gray-100">
        <div className="px-4 pt-4 pb-2"><p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">All orders</p></div>
        <div className="divide-y divide-gray-50">
          {sorted.map(item => {
            const mode = modeConfig[item.mode]
            const status = statusConfig[item.status]
            return (
              <div key={item.id} className="px-4 py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-mono text-gray-400">{item.orderId}</span>
                    <span className="text-gray-300 text-xs">·</span>
                    <span className="text-xs font-medium text-gray-700">{item.customerName}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${mode.badgeClass}`}>{mode.emoji} {mode.label}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{item.deadline}</p>
                </div>
                <span className={`flex-none text-[10px] px-2 py-0.5 rounded-full font-semibold ${status.chipClass}`}>{status.label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
