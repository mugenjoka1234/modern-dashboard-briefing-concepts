import { ShieldAlert } from 'lucide-react'
import type { DisputeData, DisputeItem, ActionItem } from '../../data/mock-data'
import { Button } from '../../design-system'

interface Props {
  disputes: DisputeData
  onFlow: (a: ActionItem) => void
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

const networkLabels: Record<DisputeItem['network'], string> = {
  visa: 'Visa',
  mastercard: 'MC',
  amex: 'Amex',
  discover: 'Discover',
}

function urgencyBadge(daysToRespond: number) {
  if (daysToRespond <= 5)
    return { cls: 'bg-red-50 text-red-700 border-red-200', label: `${daysToRespond}d left` }
  if (daysToRespond <= 10)
    return { cls: 'bg-amber-50 text-amber-700 border-amber-200', label: `${daysToRespond}d left` }
  return { cls: 'bg-gray-100 text-gray-500 border-gray-200', label: `${daysToRespond}d left` }
}

export default function ChargebackAlert({ disputes, onFlow }: Props) {
  if (disputes.openCount === 0) return null

  const urgent = disputes.items.filter(d => d.daysToRespond <= 7 && d.status === 'action_needed')

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between bg-gray-50">
        <div className="flex items-center gap-2">
          <ShieldAlert size={13} className="text-red-500" />
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Disputes
          </p>
          {urgent.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border bg-red-50 text-red-700 border-red-200 font-semibold">
              {urgent.length} urgent
            </span>
          )}
        </div>
        <div className="text-right">
          <span className="text-sm font-bold text-brand-danger">{fmt(disputes.totalAtRisk)}</span>
          <span className="text-xs text-gray-400 ml-1">at risk</span>
        </div>
      </div>

      {/* Dispute rows */}
      <div className="divide-y divide-gray-100">
        {disputes.items.map(item => {
          const badge = urgencyBadge(item.daysToRespond)
          const isCritical = item.daysToRespond <= 5 && item.status === 'action_needed'

          return (
            <div
              key={item.id}
              className={`px-5 py-4 ${isCritical ? 'border-l-4 border-l-red-400' : 'border-l-4 border-l-transparent'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  {/* Order + network */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-mono text-gray-400">{item.orderId}</span>
                    <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-medium border border-gray-200">
                      {networkLabels[item.network]}
                    </span>
                    {item.status === 'under_review' && (
                      <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-medium border border-blue-200">
                        Under review
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-gray-700 leading-snug">{item.reason}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Respond by {item.respondByDate}
                  </p>
                </div>

                <div className="flex-none flex flex-col items-end gap-2">
                  <p className="text-sm font-bold text-gray-900">{fmt(item.amount)}</p>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full border font-semibold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                    {item.status === 'action_needed' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          onFlow({
                            id: item.id,
                            type: 'payment',
                            urgency: item.daysToRespond <= 5 ? 'critical' : 'high',
                            title: `Dispute: ${item.orderId}`,
                            subtitle: item.reason,
                            age: `${item.daysToRespond} days to respond`,
                            actionLabel: 'Respond',
                            flow: 'order-detail',
                          })
                        }
                      >
                        Respond
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer note */}
      <div className="px-5 py-3 bg-gray-50 border-t border-gray-100">
        <p className="text-xs text-gray-400">
          Unresponded disputes result in automatic loss.{' '}
          <span className="font-medium text-gray-600">
            Visa: 20 days · Mastercard: 45 days from transaction.
          </span>
        </p>
      </div>
    </div>
  )
}
