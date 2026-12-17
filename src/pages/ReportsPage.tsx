import { useState } from 'react'
import type { MerchantProfile } from '../data/merchants'
import type { MockData } from '../data/mock-data'
import { getTier } from '../data/persona-map'
import AiDigest from '../components/reports/AiDigest'
import PayoutHistory from '../components/reports/PayoutHistory'
import PersonaSections from '../components/reports/PersonaSections'
import { SegmentedController, BarChart, MetricsLockup } from '../design-system'
import { formatCurrency } from '../utils/currency'

interface Props {
  merchant: MerchantProfile
  data: MockData
}

export default function ReportsPage({ merchant, data }: Props) {
  const [period, setPeriod] = useState<'7d' | '30d'>('7d')
  const tier = getTier(merchant.id)

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header + period selector */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Reports</h2>
          <p className="text-sm text-gray-400 mt-0.5">{merchant.businessName}</p>
        </div>
        <SegmentedController
          value={period}
          onChange={(v) => setPeriod(v as '7d' | '30d')}
          options={[{value:'7d',label:'7 days'},{value:'30d',label:'30 days'}]}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricsLockup
          label="Net Revenue"
          value={formatCurrency(data.sales.todayTotal * 100)}
          trend={data.sales.trend === 'up' ? 'positive' : data.sales.trend === 'down' ? 'negative' : 'neutral'}
        />
        <MetricsLockup
          label="Transactions"
          value={String(data.sales.transactionCount)}
        />
        <MetricsLockup
          label="Avg Order"
          value={formatCurrency(data.sales.transactionCount > 0 ? Math.round(data.sales.todayTotal / data.sales.transactionCount) * 100 : 0)}
        />
        <MetricsLockup
          label="Net Payout"
          value={formatCurrency(data.payout.nextPayoutAmount * 100)}
          delta={data.payout.nextPayoutDate}
        />
      </div>
      <AiDigest merchant={merchant} sales={data.sales} period={period} />
      <BarChart sales={data.sales} merchant={merchant} period={period} />
      <PayoutHistory payout={data.payout} merchant={merchant} />
      <PersonaSections merchant={merchant} data={data} tier={tier} />
    </div>
  )
}
