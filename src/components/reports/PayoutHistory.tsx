import { formatCurrency } from '../../utils/currency'
import type { PayoutData } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

interface Props {
  payout: PayoutData
  merchant: MerchantProfile
}

interface DepositEntry {
  label: string
  amount: number
  date?: string
  status: 'pending' | 'deposited'
}

function buildEntries(payout: PayoutData): DepositEntry[] {
  return [
    { label: 'Today', amount: payout.pendingBalance, status: 'pending' },
    { label: 'Last deposit', amount: payout.lastPayoutAmount, date: payout.lastPayoutDate, status: 'deposited' },
    { label: '2 weeks ago', amount: Math.round(payout.lastPayoutAmount * 0.93), status: 'deposited' },
    { label: '3 weeks ago', amount: Math.round(payout.lastPayoutAmount * 1.07), status: 'deposited' },
    { label: '4 weeks ago', amount: Math.round(payout.lastPayoutAmount * 0.96), status: 'deposited' },
  ]
}

function StatusDot({ status }: { status: 'pending' | 'deposited' }) {
  if (status === 'pending') return <div className="w-4 h-4 rounded-full flex-shrink-0 border-2 border-dashed" style={{ borderColor: '#09757a' }} />
  return <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ backgroundColor: '#09757a' }} />
}

export default function PayoutHistory({ payout }: Props) {
  const entries = buildEntries(payout)

  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-4">
      <p className="text-sm font-semibold text-gray-900 mb-4">Deposit History</p>

      {/* Horizontal timeline */}
      <div className="relative flex items-start justify-between">
        <div className="absolute top-2 left-4 right-4 h-px bg-gray-200" style={{ zIndex: 0 }} />
        {entries.map((entry, i) => (
          <div key={i} className="relative flex flex-col items-center gap-1.5" style={{ flex: 1, zIndex: 1 }}>
            <StatusDot status={entry.status} />
            <p className="text-sm font-semibold text-gray-900 text-center">{formatCurrency(entry.amount * 100)}</p>
            <p className="text-[10px] text-gray-400 text-center leading-tight">
              {entry.label}{entry.date && <><br />{entry.date}</>}
            </p>
            {entry.status === 'pending' && (
              <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full" style={{ color: '#09757a', backgroundColor: '#f0fafa' }}>Pending</span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
