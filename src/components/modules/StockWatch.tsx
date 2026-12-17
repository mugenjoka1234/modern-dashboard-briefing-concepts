import { AlertTriangle, ChevronRight } from 'lucide-react'
import type { StockItem, ActionItem } from '../../data/mock-data'
import { Button } from '../../design-system'

interface Props {
  items: StockItem[]
  onFlow: (a: ActionItem) => void
  onDetail?: () => void
}

export default function StockWatch({ items, onFlow, onDetail }: Props) {
  const atRisk = items.filter(i => i.status !== 'ok')
  if (atRisk.length === 0) return null

  const critical = atRisk.filter(i => i.status === 'critical')

  const handleItemFlow = (item: StockItem) => {
    onFlow({
      id: `stock-${item.id}`,
      type: 'alert',
      urgency: item.status === 'critical' ? 'critical' : 'high',
      title: `${item.name} — ${item.unitsLeft} unit${item.unitsLeft !== 1 ? 's' : ''} left`,
      subtitle: `${item.dailyVelocity}/day avg · ${item.daysOfStock === 0 ? 'out today' : `${item.daysOfStock} days of stock`}`,
      age: 'Now',
      actionLabel: item.listedOnline ? 'Delist now' : 'Update stock',
      flow: 'stock-alert',
    })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Stock Watch
          </p>
          {critical.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border font-semibold bg-red-50 text-red-700 border-red-200">
              {critical.length} critical
            </span>
          )}
        </div>
        <span className="text-xs text-gray-400">{atRisk.length} at risk</span>
      </div>

      {/* Items */}
      <div className="divide-y divide-gray-100">
        {atRisk.map(item => {
          const isCritical = item.status === 'critical'
          return (
            <div
              key={item.id}
              className={`px-5 py-4 ${isCritical ? 'border-l-4 border-l-red-400' : 'border-l-4 border-l-amber-400'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                  <AlertTriangle
                    size={14}
                    className={`flex-none mt-0.5 ${isCritical ? 'text-red-500' : 'text-amber-500'}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {item.sku} · {item.dailyVelocity}/day avg
                    </p>
                    {item.listedOnline && item.unitsLeft === 0 && (
                      <p className="text-xs text-brand-danger font-medium mt-0.5">
                        Live on {item.channels.join(', ')} — oversell risk
                      </p>
                    )}
                    {item.listedOnline && item.unitsLeft > 0 && (
                      <div className="flex gap-1 mt-1.5 flex-wrap">
                        {item.channels.map(ch => (
                          <span
                            key={ch}
                            className="text-[10px] text-gray-500 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded"
                          >
                            {ch}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-none text-right">
                  <p className={`text-lg font-bold ${isCritical ? 'text-brand-danger' : 'text-amber-600'}`}>
                    {item.unitsLeft}
                  </p>
                  <p className="text-[10px] text-gray-400">
                    {item.daysOfStock === 0 ? 'out today' : `${item.daysOfStock}d left`}
                  </p>
                  <Button variant="primary" size="sm" onClick={() => handleItemFlow(item)}>Fix</Button>
                </div>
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
