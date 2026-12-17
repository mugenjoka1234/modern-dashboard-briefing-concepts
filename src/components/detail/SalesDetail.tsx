import type { SalesData, TopMover } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'
import { formatCurrency, dollarsToCents } from '../../utils/currency'

function fmtDollars(dollars: number): string {
  return formatCurrency(dollarsToCents(dollars))
}

interface Props {
  merchant: MerchantProfile
  sales: SalesData
  topMovers?: TopMover[]
}

function PaceSignal({ sales }: { sales: SalesData }) {
  const pct = sales.pctOfRunRate
  const badge =
    pct >= 100
      ? { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', label: 'On pace' }
      : pct >= 80
        ? { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', label: 'Slightly behind' }
        : { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', label: 'Behind pace' }

  const trendUp = sales.trend === 'up'
  const trendFlat = sales.trend === 'flat'
  const trendColor = trendUp ? 'text-emerald-600' : trendFlat ? 'text-gray-400' : 'text-red-500'
  const trendArrow = trendUp ? '↑' : trendFlat ? '→' : '↓'

  return (
    <div className="px-4 pt-5 pb-4">
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold ${badge.bg} ${badge.border} ${badge.text}`}>
        <span className={`w-2 h-2 rounded-full flex-none ${pct >= 100 ? 'bg-green-500' : pct >= 80 ? 'bg-amber-500' : 'bg-red-500'}`} />
        {badge.label}
      </div>
      <p className="mt-3 text-2xl font-bold text-gray-900 tracking-tight">
        {pct}%{' '}
        <span className="text-base font-normal text-gray-400">of daily target</span>
      </p>
      <p className="text-sm text-gray-500 mt-0.5">
        {fmtDollars(sales.todayTotal)} of {fmtDollars(sales.runRate)} goal
      </p>
      <p className={`mt-2 text-sm font-medium ${trendColor}`}>
        {trendArrow} {sales.trendPct}% vs yesterday
      </p>
    </div>
  )
}

function ChannelBreakdown({ sales }: { sales: SalesData }) {
  if (sales.byChannel.length <= 1) return null
  const total = sales.byChannel.reduce((s, c) => s + c.amount, 0)

  return (
    <div className="px-4 py-4 border-t border-gray-100">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Revenue by channel</p>
      <div className="flex h-3 rounded-full overflow-hidden gap-px mb-3">
        {sales.byChannel.map(c => (
          <div key={c.label} style={{ width: `${(c.amount / total) * 100}%`, backgroundColor: c.color }} />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {sales.byChannel.map(c => (
          <div key={c.label} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full flex-none" style={{ backgroundColor: c.color }} />
              <span className="text-sm text-gray-600">{c.label}</span>
            </div>
            <span className="text-sm font-semibold text-gray-800">{fmtDollars(c.amount)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function HourlyPace({ sales, merchantIdLen }: { sales: SalesData; merchantIdLen: number }) {
  const currentHour = new Date().getHours()
  const BAR_COUNT = 12
  const seed = merchantIdLen * 0.07

  const bars = Array.from({ length: BAR_COUNT }, (_, i) => {
    const hour = ((currentHour - (BAR_COUNT - 1) + i) + 24) % 24
    const value = sales.todayTotal * (Math.sin(i * 0.4 + 1 + seed) * 0.06 + 0.08)
    return { hour, value, isCurrent: hour === currentHour, isPast: i < BAR_COUNT - 1 }
  })

  const maxValue = Math.max(...bars.map(b => b.value))
  const MAX_PX = 48

  function fmtHour(h: number): string {
    if (h === 0 || h === 24) return '12a'
    if (h === 12) return '12p'
    return h < 12 ? `${h}a` : `${h - 12}p`
  }

  return (
    <div className="px-4 py-4 border-t border-gray-100">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Hourly pace today</p>
      <div className="flex items-end gap-1" style={{ height: `${MAX_PX + 4}px` }}>
        {bars.map((b, i) => {
          const barH = Math.max(4, Math.round((b.value / maxValue) * MAX_PX))
          const bg = b.isCurrent ? 'bg-indigo-600' : b.isPast ? 'bg-gray-200' : 'bg-gray-100'
          return (
            <div key={i} className="flex-1 flex flex-col items-center justify-end gap-0.5">
              <div className={`w-full rounded-sm ${bg}`} style={{ height: `${barH}px` }} />
            </div>
          )
        })}
      </div>
      <div className="flex items-center mt-1">
        {bars.map((b, i) => (
          <div key={i} className="flex-1 text-center">
            {i % 4 === 0 ? <span className="text-[9px] text-gray-400">{fmtHour(b.hour)}</span> : null}
          </div>
        ))}
      </div>
    </div>
  )
}

function TopMoversSection({ movers }: { movers: TopMover[] | undefined }) {
  return (
    <div className="px-4 py-4 border-t border-gray-100">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Top sellers today</p>
      {!movers || movers.length === 0 ? (
        <p className="text-xs text-gray-400">No top product data available.</p>
      ) : (
        <div className="flex flex-col divide-y divide-gray-50">
          {movers.slice(0, 5).map(m => (
            <div key={m.rank} className="flex items-center justify-between py-2 first:pt-0 last:pb-0">
              <div className="flex items-center gap-2.5">
                <span className="w-5 h-5 flex-none rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">{m.rank}</span>
                <div>
                  <p className="text-sm font-medium text-gray-800 leading-tight">{m.name}</p>
                  <p className="text-xs text-gray-400">{m.unitsSold} units sold</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-gray-700 flex-none ml-2">{fmtDollars(m.revenue)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function InvoiceCallout({ sales }: { sales: SalesData }) {
  if (!sales.pendingInvoices || sales.pendingInvoices === 0) return null
  return (
    <div className="mx-4 mb-5 mt-1 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-amber-400 flex-none" />
        <span className="text-sm font-medium text-amber-800">{sales.pendingInvoices} invoice{sales.pendingInvoices > 1 ? 's' : ''} pending</span>
      </div>
      <span className="text-sm font-bold text-amber-700">{fmtDollars(sales.pendingInvoiceValue ?? 0)} outstanding</span>
    </div>
  )
}

export default function SalesDetail({ merchant, sales, topMovers }: Props) {
  return (
    <div>
      <PaceSignal sales={sales} />
      <ChannelBreakdown sales={sales} />
      <HourlyPace sales={sales} merchantIdLen={merchant.id.length} />
      <TopMoversSection movers={topMovers} />
      <InvoiceCallout sales={sales} />
    </div>
  )
}
