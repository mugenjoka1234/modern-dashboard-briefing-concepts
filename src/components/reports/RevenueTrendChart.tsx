import { useState } from 'react'
import { formatCurrency } from '../../utils/currency'
import type { SalesData } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

interface Props {
  sales: SalesData
  merchant: MerchantProfile
  period: '7d' | '30d'
}

interface BarValue {
  day: number
  label: string
  total: number
  segments: { color: string; pct: number }[]
  isToday: boolean
}

const DAY_ABBRS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function buildBars(sales: SalesData, merchantId: string, period: '7d' | '30d'): BarValue[] {
  const n = period === '7d' ? 7 : 30
  const seed = merchantId.length + sales.todayTotal
  const multiChannel = sales.byChannel.length > 1
  const today = new Date()

  return Array.from({ length: n }, (_, i) => {
    const isToday = i === n - 1
    const d = new Date(today)
    d.setDate(today.getDate() - (n - 1 - i))
    const label = period === '7d' ? DAY_ABBRS[d.getDay()] : ([0, 6, 13, 20, 29].includes(i) ? String(d.getDate()) : '')
    const total = isToday ? sales.todayTotal : Math.max(0, sales.todayTotal * (0.7 + Math.sin(i * 0.8 + seed * 0.1) * 0.35))

    const segments: { color: string; pct: number }[] = multiChannel && sales.byChannel.length > 0
      ? (() => {
          const channelTotal = sales.byChannel.reduce((s, c) => s + c.amount, 0)
          return sales.byChannel.map(ch => ({ color: ch.color, pct: channelTotal > 0 ? ch.amount / channelTotal : 1 / sales.byChannel.length }))
        })()
      : [{ color: '#09757a', pct: 1 }]

    return { day: i, label, total, segments, isToday }
  })
}

export default function RevenueTrendChart({ sales, merchant, period }: Props) {
  const [tooltip, setTooltip] = useState<{ day: number; total: number; label: string } | null>(null)
  const bars = buildBars(sales, merchant.id, period)
  const maxVal = Math.max(...bars.map(b => b.total), 1)
  const barHeightPx = period === '7d' ? 64 : 48
  const priorAvg = bars.slice(0, bars.length - 1).reduce((s, b) => s + b.total, 0) / Math.max(bars.length - 1, 1)
  const priorLinePct = Math.min(100, (priorAvg / maxVal) * 100)
  const trendSign = sales.trend === 'up' ? '+' : sales.trend === 'down' ? '-' : ''
  const trendChipColor = sales.trend === 'up' ? 'bg-green-50 text-green-700' : sales.trend === 'down' ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'

  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-gray-900">Revenue — last {period === '7d' ? '7 days' : '30 days'}</p>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-gray-900">{formatCurrency(sales.todayTotal * 100)}</span>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${trendChipColor}`}>{trendSign}{Math.abs(sales.trendPct)}%</span>
        </div>
      </div>

      {/* Bar chart — explicit pixel heights avoid CSS % chain issues in flex contexts */}
      <div>
        <div className="flex items-end gap-0.5" style={{ height: `${barHeightPx}px`, position: 'relative' }}>
          {/* Average reference line */}
          <div className="absolute left-0 right-0 border-t border-dashed border-gray-200 pointer-events-none z-10"
            style={{ bottom: `${(priorLinePct / 100) * barHeightPx}px` }} />

          {bars.map(bar => {
            const fillH = Math.max(2, Math.round((bar.total / maxVal) * barHeightPx))
            return (
              <div key={bar.day} className="relative flex-1 flex flex-col justify-end h-full cursor-default"
                onMouseEnter={() => setTooltip({ day: bar.day, total: bar.total, label: bar.label || `Day ${bar.day + 1}` })}
                onMouseLeave={() => setTooltip(null)}
              >
                {tooltip?.day === bar.day && (
                  <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 z-20 bg-gray-900 text-white text-[10px] rounded px-2 py-1 whitespace-nowrap pointer-events-none">
                    {tooltip.label} · {formatCurrency(tooltip.total * 100)}
                  </div>
                )}
                <div
                  className={`w-full rounded-t-sm overflow-hidden flex flex-col ${bar.isToday ? 'outline outline-2 outline-[#09757a]' : ''}`}
                  style={{ height: `${fillH}px` }}
                >
                  {bar.segments.map((seg, si) => (
                    <div key={si} style={{ flex: seg.pct, minHeight: si === 0 ? 1 : 0, backgroundColor: seg.color, opacity: 0.85 }} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Day labels */}
        <div className="flex gap-0.5 mt-1">
          {bars.map(bar => (
            <div key={bar.day} className="flex-1 text-center text-[9px] text-gray-400 overflow-hidden">{bar.label}</div>
          ))}
        </div>
      </div>

      {sales.byChannel.length > 1 && (
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 pt-3 border-t border-gray-100">
          {sales.byChannel.map(ch => (
            <div key={ch.label} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: ch.color }} />
              <span className="text-[10px] text-gray-500">{ch.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
