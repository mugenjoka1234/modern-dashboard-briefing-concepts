import type { ActionItem } from '../../data/mock-data'
import { Button } from '../../design-system'

interface Props {
  actions: ActionItem[]
  onFlow: (a: ActionItem) => void
}

const urgencyConfig = {
  critical: {
    bar: 'border-l-red-400',
    badge: 'bg-red-50 text-red-700 border-red-200',
    countBadge: 'bg-red-50 text-red-700 border-red-200',
    cta: 'bg-brand-danger text-white hover:opacity-90',
  },
  high: {
    bar: 'border-l-amber-400',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    countBadge: 'bg-amber-50 text-amber-700 border-amber-200',
    cta: 'bg-brand-primary text-white hover:opacity-90',
  },
  normal: {
    bar: 'border-l-blue-300',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    countBadge: 'bg-blue-50 text-blue-700 border-blue-200',
    cta: 'bg-white border border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50',
  },
}

export default function ActionRequired({ actions, onFlow }: Props) {
  if (actions.length === 0) return null

  const criticalCount = actions.filter(a => a.urgency === 'critical').length

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Action Required
          </p>
          {criticalCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border font-semibold bg-red-50 text-red-700 border-red-200">
              {criticalCount} critical
            </span>
          )}
        </div>
        <span className="text-xs text-gray-400">{actions.length} items</span>
      </div>

      {/* Items */}
      <div className="divide-y divide-gray-100">
        {actions.map(a => {
          const cfg = urgencyConfig[a.urgency]
          return (
            <div key={a.id} className={`pl-4 pr-5 py-4 border-l-4 ${cfg.bar}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  {a.agentId && (
                    <div className="mb-1.5">
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${cfg.badge}`}>
                        {a.agentId === 'fulfillment' ? '🚚' : a.agentId === 'inventory' ? '📦' : a.agentId === 'ar' ? '📋' : '🤖'} {a.agentName}
                      </span>
                    </div>
                  )}
                  <div className="flex items-start gap-2 flex-wrap">
                    <p className="text-sm font-semibold text-gray-900 leading-snug">
                      {a.title}
                    </p>
                    {a.channel && (
                      <span className="text-[10px] text-gray-500 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded mt-0.5 flex-none">
                        {a.channel}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-snug">{a.subtitle}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{a.age}</p>
                </div>

                {a.flow ? (
                  <Button variant="primary" size="sm" onClick={() => onFlow(a)}>{a.actionLabel}</Button>
                ) : (
                  <Button variant="secondary" size="sm" onClick={() => onFlow(a)}>{a.actionLabel}</Button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
