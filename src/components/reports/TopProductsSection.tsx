import type { TopMover } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

interface Props {
  topMovers: TopMover[]
  merchant: MerchantProfile
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function TrendArrow({ trend }: { trend: 'up' | 'down' | 'flat' }) {
  if (trend === 'up') return <span className="text-green-500 font-bold text-sm leading-none">↑</span>
  if (trend === 'down') return <span className="text-red-500 font-bold text-sm leading-none">↓</span>
  return <span className="text-gray-400 font-bold text-sm leading-none">→</span>
}

export default function TopProductsSection({ topMovers, merchant: _merchant }: Props) {
  if (!topMovers || topMovers.length === 0) return null

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="px-5 pt-5 pb-5">
        <div className="flex items-baseline gap-2 mb-3">
          <p className="text-sm font-semibold text-gray-700">Top products</p>
          <p className="text-xs text-gray-400">by revenue</p>
        </div>
        <div>
          {topMovers.slice(0, 8).map((mover, idx) => (
            <div key={mover.rank} className={`flex items-center gap-3 py-2.5 ${idx < Math.min(topMovers.length, 8) - 1 ? 'border-b border-gray-50' : ''}`}>
              <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center flex-none">
                <span className="text-[10px] font-bold text-gray-500">{mover.rank}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{mover.name}</p>
                <p className="text-xs text-gray-400">{mover.unitsSold} units</p>
              </div>
              <div className="flex items-center gap-1.5 flex-none">
                <span className="text-sm font-bold text-gray-900">{fmt(mover.revenue)}</span>
                <TrendArrow trend={mover.trend} />
              </div>
            </div>
          ))}
        </div>
        <button className="mt-3 text-xs font-medium text-[#09757a] hover:text-[#065255] transition-colors">View all products →</button>
      </div>
    </div>
  )
}
