import { ArrowRight, Zap, ChevronRight } from 'lucide-react'
import type { PayoutData } from '../../data/mock-data'

interface Props {
  payout: PayoutData
  onDetail?: () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n)
}

function fmtFull(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

const networkColors: Record<string, string> = {
  weekly: 'text-blue-600',
  daily: 'text-brand-success',
  monthly: 'text-gray-500',
}

export default function PayoutStatus({ payout, onDetail }: Props) {
  const urgencyDays = payout.nextPayoutDaysAway
  const dateColor =
    urgencyDays === 0 ? 'text-brand-success' : urgencyDays === 1 ? 'text-gray-900' : 'text-gray-500'

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between bg-gray-50">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Your Money
        </p>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-medium ${networkColors[payout.payoutFrequency] ?? 'text-gray-400'}`}>
            {payout.payoutFrequency === 'daily' ? 'Daily deposits' : payout.payoutFrequency === 'weekly' ? 'Weekly deposits' : 'Monthly deposits'}
          </span>
        </div>
      </div>

      <div className="p-5">
        {/* Next payout — primary */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-xs text-gray-400 mb-1">Next deposit</p>
            <p className="text-3xl font-bold text-gray-900 tracking-tight">
              {fmt(payout.nextPayoutAmount)}
            </p>
            <p className={`text-sm font-medium mt-0.5 ${dateColor}`}>
              {payout.nextPayoutDate}
            </p>
          </div>

          {/* Fee breakdown — compact */}
          <div className="text-right bg-gray-50 border border-gray-100 rounded-xl px-3 py-2">
            <p className="text-xs text-gray-400 mb-1">Gross processed</p>
            <p className="text-sm font-semibold text-gray-700">{fmt(payout.nextPayoutGross)}</p>
            <div className="flex items-center justify-end gap-1 mt-0.5">
              <span className="text-xs text-gray-400">−</span>
              <span className="text-xs text-gray-400">{fmt(payout.nextPayoutFees)} fees</span>
            </div>
          </div>
        </div>

        {/* Balance row */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-50 border border-gray-100 rounded-xl px-3 py-2.5">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Being processed
            </p>
            <p className="text-base font-bold text-gray-900">{fmt(payout.pendingBalance)}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Not yet deposited</p>
          </div>
          <div
            className={`border rounded-xl px-3 py-2.5 ${
              payout.availableBalance > 0
                ? 'bg-green-50 border-green-200'
                : 'bg-gray-50 border-gray-100'
            }`}
          >
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Available now
            </p>
            <p
              className={`text-base font-bold ${payout.availableBalance > 0 ? 'text-green-700' : 'text-gray-400'}`}
            >
              {payout.availableBalance > 0 ? fmt(payout.availableBalance) : '—'}
            </p>
            <p className="text-[10px] text-gray-400 mt-0.5">Ready to transfer</p>
          </div>
        </div>

        {/* Instant payout CTA */}
        {payout.instantPayoutAvailable && payout.availableBalance > 0 && (
          <button className="w-full flex items-center justify-between py-3 px-4 bg-brand-primary text-white rounded-xl hover:opacity-90 active:scale-[0.99] transition-all">
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-amber-400" />
              <span className="text-sm font-semibold">
                Get {fmt(payout.availableBalance)} now
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-gray-400">
                {(payout.instantPayoutFeeRate * 100).toFixed(1)}% fee ·{' '}
                {fmtFull(payout.availableBalance * payout.instantPayoutFeeRate)}
              </span>
              <ArrowRight size={13} className="text-gray-400" />
            </div>
          </button>
        )}

        {/* Last payout footnote */}
        <p className="text-xs text-gray-400 mt-3">
          Last deposit: {fmt(payout.lastPayoutAmount)} on {payout.lastPayoutDate}
        </p>

        {onDetail && (
          <button
            onClick={onDetail}
            className="mt-3 flex w-full items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            <span>See detail</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
