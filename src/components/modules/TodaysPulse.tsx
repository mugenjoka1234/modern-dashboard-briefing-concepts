import { TrendingUp, TrendingDown, Minus, ChevronRight } from 'lucide-react'
import type { SalesData } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

function getSalesLabel(merchant: MerchantProfile): string {
  const chs = merchant.activeChannels
  if (chs.length === 1) {
    if (chs[0] === 'in_person')      return "Today's In-Store Sales"
    if (chs[0] === 'online_store')   return "Today's Online Sales"
    if (chs[0] === 'instagram')      return "Today's Social Sales"
    if (chs[0] === 'invoicing' || chs[0] === 'payment_links' || chs[0] === 'virtual_terminal')
                                     return "Today's Revenue"
  }
  if (merchant.salesMode === 'phone_remote') return "Today's Revenue"
  return "Today's Sales"
}

interface Props {
  sales: SalesData
  merchant: MerchantProfile
  onDetail?: () => void
}

export default function TodaysPulse({ sales, merchant, onDetail }: Props) {
  const isAbove = sales.pctOfRunRate >= 100
  const total = sales.byChannel.reduce((s, c) => s + c.amount, 0)

  const TrendIcon =
    sales.trend === 'up' ? TrendingUp : sales.trend === 'down' ? TrendingDown : Minus
  const trendColor =
    sales.trend === 'up'
      ? 'text-brand-success'
      : sales.trend === 'down'
        ? 'text-brand-danger'
        : 'text-gray-400'

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Section label */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {getSalesLabel(merchant)}
        </p>
        <p className="text-xs text-gray-400">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </p>
      </div>

      <div className="p-5">
        {/* Primary metric */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-3xl font-bold text-gray-900 tracking-tight">
              {fmt(sales.todayTotal)}
            </p>
            <div className={`flex items-center gap-1.5 mt-1 ${trendColor}`}>
              <TrendIcon size={14} />
              <span className="text-sm font-medium">{sales.trendPct}% vs yesterday</span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {sales.transactionCount} transactions
            </p>
          </div>

          {/* Run rate */}
          <div className="text-right">
            <p className="text-xs text-gray-400 mb-1">vs daily target</p>
            <p
              className={`text-xl font-bold ${isAbove ? 'text-brand-success' : 'text-amber-600'}`}
            >
              {sales.pctOfRunRate}%
            </p>
            <p className="text-xs text-gray-400">{fmt(sales.runRate)} target</p>
          </div>
        </div>

        {/* Channel breakdown */}
        {sales.byChannel.length > 1 && (
          <div>
            <p className="text-xs text-gray-400 mb-2">Revenue by channel</p>
            {/* Stacked bar */}
            <div className="flex h-2.5 rounded-full overflow-hidden gap-px mb-3">
              {sales.byChannel.map(c => (
                <div
                  key={c.label}
                  style={{ width: `${(c.amount / total) * 100}%`, backgroundColor: c.color }}
                />
              ))}
            </div>
            {/* Legend */}
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {sales.byChannel.map(c => (
                <div key={c.label} className="flex items-center gap-1.5">
                  <div
                    className="w-2 h-2 rounded-full flex-none"
                    style={{ backgroundColor: c.color }}
                  />
                  <span className="text-xs text-gray-500">{c.label}</span>
                  <span className="text-xs font-semibold text-gray-700">{fmt(c.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pending invoices callout */}
        {sales.pendingInvoices && sales.pendingInvoices > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-500">
              {sales.pendingInvoices} invoices not yet paid
            </span>
            <span className="text-sm font-bold text-amber-600">
              +{fmt(sales.pendingInvoiceValue ?? 0)} pending
            </span>
          </div>
        )}
      </div>

      {onDetail && (
        <div className="px-5 pb-4">
          <button
            onClick={onDetail}
            className="mt-3 flex w-full items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            <span>See detail</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
