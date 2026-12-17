import type { ChannelStatus as Ch, ActionItem } from '../../data/mock-data'

interface Props {
  channels: Ch[]
  onFlow: (a: ActionItem) => void
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

const statusConfig = {
  active: { dot: 'bg-green-500', syncColor: 'text-gray-400' },
  error: { dot: 'bg-red-500', syncColor: 'text-brand-danger' },
  syncing: { dot: 'bg-blue-500 animate-pulse', syncColor: 'text-blue-500' },
  paused: { dot: 'bg-gray-300', syncColor: 'text-gray-400' },
}

export default function ChannelStatus({ channels, onFlow }: Props) {
  const errors = channels.filter(c => c.status === 'error')

  const handleChannelFix = (ch: Ch) => {
    onFlow({
      id: `ch-${ch.id}`,
      type: 'sync_error',
      urgency: 'normal',
      title: `${ch.name} sync issue`,
      subtitle: ch.errorMessage ?? 'Channel sync error',
      age: ch.lastSync,
      actionLabel: 'Fix sync',
      channel: ch.name,
      flow: 'channel-fix',
    })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {channels.length === 1 ? 'Channel' : 'Channels'}
        </p>
        {errors.length > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-full border font-semibold bg-red-50 text-red-700 border-red-200">
            {errors.length} issue{errors.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Channel rows */}
      <div className="divide-y divide-gray-100">
        {channels.map(ch => {
          const cfg = statusConfig[ch.status]
          return (
            <div key={ch.id} className="px-5 py-3.5">
              <div className="flex items-center justify-between gap-3">
                {/* Status dot + name */}
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className={`w-2 h-2 rounded-full flex-none ${cfg.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{ch.name}</p>
                    {ch.status === 'error' && ch.errorMessage ? (
                      <p className="text-xs text-brand-danger mt-0.5 leading-snug">
                        {ch.errorMessage}
                      </p>
                    ) : (
                      <p className={`text-xs mt-0.5 ${cfg.syncColor}`}>Synced {ch.lastSync}</p>
                    )}
                  </div>
                </div>

                {/* Revenue + orders + optional fix */}
                <div className="flex items-center gap-3 flex-none">
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">{fmt(ch.revenue)}</p>
                    <p className="text-xs text-gray-400">{ch.ordersToday} orders</p>
                  </div>
                  {ch.status === 'error' && (
                    <button
                      onClick={() => handleChannelFix(ch)}
                      className="text-xs px-2.5 py-1.5 rounded-lg bg-brand-primary text-white font-semibold hover:opacity-90 transition-all active:scale-95"
                    >
                      Fix
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
