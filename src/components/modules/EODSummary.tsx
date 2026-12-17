import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { EODData } from '../../data/mock-data'

interface Props {
  eod: EODData
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

export default function EODSummary({ eod }: Props) {
  const weekTrend = eod.weekVsLastWeek
  const TrendIcon = weekTrend > 0 ? TrendingUp : weekTrend < 0 ? TrendingDown : Minus
  const trendColor =
    weekTrend > 0 ? 'text-brand-success' : weekTrend < 0 ? 'text-brand-danger' : 'text-gray-400'

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">This Week</p>
      </div>

      <div className="p-5">
        <div className="grid grid-cols-3 gap-4">
          {/* Week total */}
          <div>
            <p className="text-xs text-gray-400 mb-1">Week total</p>
            <p className="text-xl font-bold text-gray-900">{fmt(eod.weekTotal)}</p>
            <div className={`flex items-center gap-1 mt-1 ${trendColor}`}>
              <TrendIcon size={11} />
              <span className="text-xs font-semibold">
                {Math.abs(weekTrend)}% vs last wk
              </span>
            </div>
          </div>

          {/* Yesterday */}
          <div>
            <p className="text-xs text-gray-400 mb-1">Yesterday</p>
            <p className="text-xl font-bold text-gray-900">{fmt(eod.yesterdayTotal)}</p>
            <p className="text-xs text-gray-400 mt-1">{eod.ordersProcessed} orders</p>
          </div>

          {/* Avg order */}
          <div>
            <p className="text-xs text-gray-400 mb-1">Avg order</p>
            <p className="text-xl font-bold text-gray-900">{fmt(eod.avgOrderValue)}</p>
            <p className="text-[10px] text-gray-400 mt-1 truncate leading-tight">
              Top: {eod.topProductYesterday}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
