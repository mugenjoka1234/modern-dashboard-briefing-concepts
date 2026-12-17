import { formatCurrency } from '../../utils/currency'
import type { SalesData } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

interface Props {
  merchant: MerchantProfile
  sales: SalesData
  period: '7d' | '30d'
}

function buildDigest(sales: SalesData, period: '7d' | '30d'): string {
  const periodLabel = period === '7d' ? 'week' : 'month'
  const revenue = formatCurrency(sales.todayTotal * 100)
  const trendPct = Math.abs(sales.trendPct)
  const topChannel = sales.byChannel.length > 0 ? sales.byChannel[0].label : 'In-store'
  const multiChannel = sales.byChannel.length > 1

  if (sales.trend === 'up' && multiChannel) return `Strong ${periodLabel} — ${revenue} net, up ${trendPct}% vs prior period. ${topChannel} drove the gain — worth checking your channel mix.`
  if (sales.trend === 'up' && !multiChannel) return `Good ${periodLabel} — ${revenue} net, up ${trendPct}% vs prior. You're trending ahead of last ${periodLabel}'s pace.`
  if (sales.trend === 'down') return `${revenue} this ${periodLabel}, down ${trendPct}% vs prior. ${topChannel} underperformed — tap Channel breakdown to investigate.`
  return `Steady ${periodLabel} at ${revenue}. Revenue is tracking close to last period.`
}

export default function AiDigest({ sales, period }: Props) {
  const digest = buildDigest(sales, period)

  return (
    <div className="border-l-2 rounded-r-xl px-4 py-3" style={{ background: 'linear-gradient(to right, var(--color-brand-notice, #f0fafa), transparent)', borderLeftColor: 'var(--color-brand-primary, #09757a)' }}>
      <p className="mb-1 font-semibold uppercase tracking-wider" style={{ fontSize: '10px', color: 'var(--color-brand-primary, #09757a)' }}>GD Intelligence</p>
      <p className="text-sm text-gray-700 leading-relaxed">{digest}</p>
    </div>
  )
}
