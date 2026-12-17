import type { SalesData } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

interface Props {
  sales: SalesData
  merchant: MerchantProfile
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function formatHour(h: number): string {
  if (h === 0) return '12am'
  if (h < 12) return `${h}am`
  if (h === 12) return '12pm'
  return `${h - 12}pm`
}

const HOUR_LABEL_SET = new Set([6, 9, 12, 15, 18, 21])

export default function PeakHoursSection({ sales, merchant }: Props) {
  const seed = merchant.id.length + sales.transactionCount
  const rawValues = Array.from({ length: 24 }, (_, h) => {
    const base = sales.todayTotal * Math.max(0, Math.sin((h - 6) * 0.45) * 0.15 + (h >= 9 && h <= 18 ? 0.08 : 0))
    const jitter = ((seed * (h + 7)) % 13) * 0.004 * sales.todayTotal
    return Math.max(0, base + jitter)
  })

  const maxVal = Math.max(...rawValues, 1)
  const peakHour = rawValues.indexOf(Math.max(...rawValues))
  const total = sales.byChannel.reduce((s, c) => s + c.amount, 0)

  const paymentItems = sales.byChannel.length > 1
    ? sales.byChannel
    : [{ label: 'Card', amount: Math.round(total * 0.72), color: '#09757a' }, { label: 'Cash', amount: total - Math.round(total * 0.72), color: '#bac0c3' }]

  const payTotal = paymentItems.reduce((s, c) => s + c.amount, 0)

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="px-5 pt-5 pb-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">When do you sell?</p>
        <div className="overflow-x-auto no-scrollbar -mx-1">
          <div className="flex items-end gap-1 px-1" style={{ minWidth: '360px' }}>
            {rawValues.map((val, h) => {
              const heightPx = Math.max(4, Math.round((val / maxVal) * 48))
              const opacity = 0.2 + (val / maxVal) * 0.8
              const isPeak = h === peakHour
              return (
                <div key={h} className="flex flex-col items-center gap-0.5 flex-none" style={{ width: '20px' }}>
                  <div style={{ height: `${heightPx}px`, width: '100%', backgroundColor: isPeak ? '#09757a' : `rgba(9, 117, 122, ${opacity.toFixed(2)})`, borderRadius: '3px 3px 0 0' }} />
                  <span className="text-[9px] text-gray-300 leading-none" style={{ height: '12px' }}>
                    {HOUR_LABEL_SET.has(h) ? formatHour(h) : ''}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-2">Peak: {formatHour(peakHour)} – {formatHour(peakHour + 1)}</p>
      </div>
      <div className="border-t border-gray-100 mx-5" />
      <div className="px-5 pt-4 pb-5">
        <p className="text-sm font-semibold text-gray-700 mb-3">Payment mix</p>
        <div className="flex h-3 rounded-full overflow-hidden gap-px mb-3">
          {paymentItems.map(c => <div key={c.label} style={{ width: `${(c.amount / payTotal) * 100}%`, backgroundColor: c.color }} />)}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {paymentItems.map(c => {
            const pct = ((c.amount / payTotal) * 100).toFixed(0)
            return (
              <div key={c.label} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full flex-none" style={{ backgroundColor: c.color }} />
                <span className="text-xs text-gray-500">{c.label}</span>
                <span className="text-xs font-semibold text-gray-700">{pct}%</span>
                <span className="text-xs text-gray-400">{fmt(c.amount)}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
