import { useState } from 'react'
import type { ChannelStatus, SalesData } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

interface Props {
  channels: ChannelStatus[]
  sales: SalesData
  merchant: MerchantProfile
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

const FEE_RATES: Record<string, { rate: number; fixedCents: number }> = {
  in_person: { rate: 0.025, fixedCents: 0 }, online_store: { rate: 0.029, fixedCents: 30 },
  etsy: { rate: 0.065, fixedCents: 0 }, amazon: { rate: 0.065, fixedCents: 0 },
  marketplace: { rate: 0.065, fixedCents: 0 }, invoicing: { rate: 0.0349, fixedCents: 0 },
  payment_links: { rate: 0.0349, fixedCents: 0 }, virtual_terminal: { rate: 0.0349, fixedCents: 0 },
  instagram: { rate: 0.05, fixedCents: 0 }, phone: { rate: 0.025, fixedCents: 0 },
}

type SortCol = 'net' | 'netPct' | 'revenue'

export default function ChannelPnLSection({ channels, sales }: Props) {
  const [sortCol, setSortCol] = useState<SortCol>('netPct')
  const activeChannels = channels.filter(ch => ch.status === 'active' || ch.revenue > 0)

  if (activeChannels.length <= 1) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        <div className="px-5 pt-5 pb-5">
          <p className="text-sm font-semibold text-gray-700 mb-2">Channel performance</p>
          <div className="bg-teal-50 border border-[#a6fff8] rounded-xl px-4 py-4">
            <p className="text-sm font-medium text-gray-700 mb-1">Add another sales channel to unlock channel comparison</p>
            <p className="text-xs text-gray-500 mb-3">See net-of-fees performance side by side across all your channels.</p>
            <button className="text-xs font-semibold text-white bg-[#09757a] hover:bg-[#065255] transition-colors rounded-lg px-3 py-1.5">Explore channels</button>
          </div>
        </div>
      </div>
    )
  }

  const channelRevenueMap = new Map<string, number>()
  for (const ch of sales.byChannel) {
    const matched = activeChannels.find(c => c.name.toLowerCase() === ch.label.toLowerCase() || ch.label.toLowerCase().includes(c.name.toLowerCase()) || c.name.toLowerCase().includes(ch.label.toLowerCase()))
    if (matched) channelRevenueMap.set(matched.id, ch.amount)
  }

  const rows = activeChannels.map(ch => {
    const revenue = channelRevenueMap.get(ch.id) ?? ch.revenue
    const fee = FEE_RATES[ch.id.toLowerCase()] ?? { rate: 0.029, fixedCents: 0 }
    const feesTotal = revenue * fee.rate + (ch.ordersToday * fee.fixedCents) / 100
    const net = revenue - feesTotal
    const netPct = revenue > 0 ? (net / revenue) * 100 : 0
    return { id: ch.id, name: ch.name, revenue, feesTotal, net, netPct, ordersToday: ch.ordersToday }
  })

  const sorted = [...rows].sort((a, b) => sortCol === 'netPct' ? b.netPct - a.netPct : sortCol === 'net' ? b.net - a.net : b.revenue - a.revenue)
  const bestNetPct = Math.max(...rows.map(r => r.netPct))
  const worstNetPct = Math.min(...rows.map(r => r.netPct))

  function SortHeader({ col, label }: { col: SortCol; label: string }) {
    const active = sortCol === col
    return (
      <button onClick={() => setSortCol(col)} className={`text-right text-[11px] font-semibold uppercase tracking-wide flex items-center justify-end gap-0.5 ${active ? 'text-[#09757a]' : 'text-gray-400'}`}>
        {label}{active && <span className="text-[9px]">▾</span>}
      </button>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="px-5 pt-5 pb-5">
        <p className="text-sm font-semibold text-gray-700 mb-3">Channel performance <span className="text-xs font-normal text-gray-400">net of fees</span></p>
        <div className="w-full">
          <div className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-x-3 items-center pb-2 border-b border-gray-100">
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">Channel</span>
            <SortHeader col="revenue" label="Rev" />
            <span className="text-right text-[11px] font-semibold text-gray-400 uppercase tracking-wide">Fees</span>
            <SortHeader col="net" label="Net" />
            <SortHeader col="netPct" label="Net%" />
          </div>
          {sorted.map(row => {
            const isBest = row.netPct === bestNetPct
            const isWorst = row.netPct === worstNetPct && rows.length > 1
            return (
              <div key={row.id} className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-x-3 items-center py-2.5 border-b border-gray-50">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className={`w-1.5 h-1.5 rounded-full flex-none ${isBest ? 'bg-green-500' : 'bg-transparent'}`} />
                  <span className="text-xs text-gray-700 font-medium truncate">{row.name}</span>
                  {isWorst && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 flex-none">High fees</span>}
                </div>
                <span className="text-xs text-gray-600 text-right tabular-nums">{fmt(row.revenue)}</span>
                <span className="text-xs text-red-500 text-right tabular-nums">−{fmt(row.feesTotal)}</span>
                <span className="text-xs font-semibold text-gray-900 text-right tabular-nums">{fmt(row.net)}</span>
                <span className={`text-xs font-bold text-right tabular-nums ${row.netPct >= 95 ? 'text-green-600' : row.netPct >= 90 ? 'text-gray-700' : 'text-amber-600'}`}>{row.netPct.toFixed(1)}%</span>
              </div>
            )
          })}
        </div>
        <p className="text-[11px] text-gray-400 mt-3">Estimates based on standard platform rates. Actual fees may vary.</p>
      </div>
    </div>
  )
}
