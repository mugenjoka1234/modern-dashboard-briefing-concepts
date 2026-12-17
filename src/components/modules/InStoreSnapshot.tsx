import { TrendingUp, TrendingDown, Clock, ShoppingBag } from 'lucide-react'
import type { InStoreData } from '../../data/mock-data'

interface Props {
  data: InStoreData
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

export default function InStoreSnapshot({ data }: Props) {
  const isAbove = data.avgTicketVsBaseline >= 0
  const TrendIcon = isAbove ? TrendingUp : TrendingDown
  const trendColor = isAbove ? 'text-brand-success' : 'text-red-500'

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          In-Store Today
        </p>
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Clock size={11} />
          <span>Live</span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Avg ticket */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-gray-400 mb-1">Avg ticket</p>
            <p className="text-2xl font-bold text-gray-900 tracking-tight">
              {fmt(data.avgTicket)}
            </p>
            <div className={`flex items-center gap-1 mt-0.5 ${trendColor}`}>
              <TrendIcon size={12} />
              <span className="text-xs font-medium">
                {Math.abs(data.avgTicketVsBaseline)}% vs 7-day avg
              </span>
            </div>
          </div>

          {/* Transactions this hour */}
          <div className="text-right bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
            <p className="text-xs text-gray-400">Last hour</p>
            <p className="text-xl font-bold text-gray-900 mt-0.5">
              {data.transactionsLastHour}
            </p>
            <p className="text-[10px] text-gray-400">transactions</p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100" />

        {/* Peak window + top item */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <Clock size={11} className="text-gray-400" />
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                {data.peakWindowLabel}
              </p>
            </div>
            <p className="text-sm font-semibold text-gray-900">{data.peakWindow}</p>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <ShoppingBag size={11} className="text-gray-400" />
              <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                Top seller
              </p>
            </div>
            <p className="text-sm font-semibold text-gray-900 truncate">{data.topItem}</p>
            <p className="text-xs text-gray-400">{data.topItemUnits} units sold</p>
          </div>
        </div>
      </div>
    </div>
  )
}
