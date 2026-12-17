import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { TopMover } from '../../data/mock-data'

interface Props {
  movers: TopMover[]
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

export default function TopMovers({ movers }: Props) {
  if (movers.length === 0) return null

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Top Movers Today
        </p>
      </div>

      {/* Rows */}
      <div className="divide-y divide-gray-100">
        {movers.map(m => {
          const totalUnits = m.inPersonUnits + m.onlineUnits
          const onlinePct = totalUnits > 0 ? (m.onlineUnits / totalUnits) * 100 : 0

          const TrendIcon =
            m.trend === 'up' ? TrendingUp : m.trend === 'down' ? TrendingDown : Minus
          const trendColor =
            m.trend === 'up'
              ? 'text-brand-success'
              : m.trend === 'down'
                ? 'text-brand-danger'
                : 'text-gray-300'

          return (
            <div key={m.rank} className="px-5 py-3.5">
              <div className="flex items-start justify-between gap-3">
                {/* Rank + name + split */}
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <span className="text-xs text-gray-300 font-mono w-4 flex-none mt-0.5">
                    {m.rank}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{m.name}</p>
                    {totalUnits > 0 && (
                      <div className="flex items-center gap-2 mt-1.5">
                        <div className="w-16 h-1 bg-gray-100 rounded-full overflow-hidden flex-none">
                          <div
                            className="h-full bg-blue-400 rounded-full"
                            style={{ width: `${onlinePct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-gray-400">
                          {m.onlineUnits > 0 && m.inPersonUnits > 0
                            ? `${m.inPersonUnits} store · ${m.onlineUnits} online`
                            : m.onlineUnits > 0
                              ? 'online only'
                              : 'in-store only'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Revenue + trend */}
                <div className="text-right flex-none">
                  <p className="text-sm font-bold text-gray-900">{fmt(m.revenue)}</p>
                  <div className="flex items-center justify-end gap-1 mt-0.5">
                    <TrendIcon size={11} className={trendColor} />
                    <span className="text-xs text-gray-400">{m.unitsSold} sold</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
