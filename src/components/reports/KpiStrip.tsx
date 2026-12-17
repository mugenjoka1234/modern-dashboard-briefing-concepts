import { formatCurrency } from '../../utils/currency'
import type { SalesData, PayoutData } from '../../data/mock-data'

interface Props {
  sales: SalesData
  payout: PayoutData
  period: '7d' | '30d'
}

function Chip({ label, value, delta, deltaColor }: { label: string; value: string; delta: string; deltaColor: 'green' | 'red' | 'neutral' }) {
  const deltaClass = deltaColor === 'green' ? 'text-green-600' : deltaColor === 'red' ? 'text-red-500' : 'text-gray-400'
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-3">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
      <p className={`text-xs mt-1 ${deltaClass}`}>{delta}</p>
    </div>
  )
}

export default function KpiStrip({ sales, payout, period }: Props) {
  const periodLabel = period === '7d' ? '7 days' : '30 days'
  const avgOrder = sales.transactionCount > 0 ? Math.round((sales.todayTotal / sales.transactionCount) * 100) : 0
  const trendDeltaColor: 'green' | 'red' | 'neutral' = sales.trend === 'up' ? 'green' : sales.trend === 'down' ? 'red' : 'neutral'
  const trendSign = sales.trend === 'up' ? '+' : sales.trend === 'down' ? '-' : ''

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <Chip label="Net Revenue" value={formatCurrency(sales.todayTotal * 100)} delta={`${trendSign}${Math.abs(sales.trendPct)}% vs prior ${periodLabel}`} deltaColor={trendDeltaColor} />
      <Chip label="Transactions" value={sales.transactionCount.toString()} delta="this period" deltaColor="neutral" />
      <Chip label="Avg Order Value" value={formatCurrency(avgOrder)} delta="avg per transaction" deltaColor="neutral" />
      <Chip label="Net Payout" value={formatCurrency(payout.nextPayoutAmount * 100)} delta={payout.nextPayoutDate} deltaColor="neutral" />
    </div>
  )
}
