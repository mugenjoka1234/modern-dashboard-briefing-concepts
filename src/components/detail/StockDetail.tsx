import type { StockItem } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'
import { Button } from '../../design-system'

interface Props {
  stock: StockItem[]
  merchant: MerchantProfile
}

function StatusDot({ status }: { status: StockItem['status'] }) {
  const color = status === 'critical' ? 'bg-red-500' : status === 'warning' ? 'bg-amber-400' : 'bg-green-400'
  return <span className={`inline-block w-2 h-2 rounded-full flex-none ${color}`} />
}

function RiskSummary({ stock }: { stock: StockItem[] }) {
  const critical = stock.filter(i => i.status === 'critical').length
  const warning = stock.filter(i => i.status === 'warning').length
  const onlineAtRisk = stock.filter(i => i.listedOnline && (i.status === 'critical' || i.status === 'warning')).length

  if (critical === 0 && warning === 0) {
    return (
      <div className="px-4 pt-5 pb-4">
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-green-50 border border-green-200">
          <span className="w-2 h-2 rounded-full bg-green-500 flex-none" />
          <span className="text-sm font-semibold text-green-800">All items well-stocked</span>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 pt-5 pb-4">
      <div className="flex gap-2">
        <div className="flex-1 flex flex-col items-center gap-0.5 px-3 py-2.5 rounded-xl bg-red-50 border border-red-200">
          <span className="text-lg font-bold text-red-700 leading-none">{critical}</span>
          <span className="text-[10px] font-semibold text-red-500 uppercase tracking-wider">Critical</span>
        </div>
        <div className="flex-1 flex flex-col items-center gap-0.5 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200">
          <span className="text-lg font-bold text-amber-700 leading-none">{warning}</span>
          <span className="text-[10px] font-semibold text-amber-500 uppercase tracking-wider">Warning</span>
        </div>
        <div className="flex-1 flex flex-col items-center gap-0.5 px-3 py-2.5 rounded-xl bg-orange-50 border border-orange-200">
          <span className="text-lg font-bold text-orange-700 leading-none">{onlineAtRisk}</span>
          <span className="text-[10px] font-semibold text-orange-500 uppercase tracking-wider leading-tight text-center">Online at risk</span>
        </div>
      </div>
      {onlineAtRisk > 0 && (
        <p className="mt-3 text-xs text-gray-500 leading-relaxed">
          <span className="font-semibold text-orange-700">{onlineAtRisk} item{onlineAtRisk > 1 ? 's' : ''}</span> with low or zero stock still have active online listings.
        </p>
      )}
    </div>
  )
}

function ItemRow({ item, accentColor, buttonLabel }: { item: StockItem; accentColor: string; buttonLabel: string }) {
  return (
    <div className={`px-4 py-3 border-l-4 ${accentColor}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm text-gray-900 truncate">{item.name}</p>
          <p className="text-xs text-gray-500 mt-0.5">{item.unitsLeft} unit{item.unitsLeft !== 1 ? 's' : ''} · {item.daysOfStock} day{item.daysOfStock !== 1 ? 's' : ''} of stock</p>
          {(item.listedOnline || item.channels.length > 0) && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {item.listedOnline && <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 rounded px-1.5 py-0.5">Listed online</span>}
              {item.channels.map(ch => <span key={ch} className="text-xs bg-gray-100 text-gray-500 border border-gray-200 rounded px-1.5 py-0.5">{ch}</span>)}
            </div>
          )}
          <p className="text-xs text-gray-400 mt-1">Selling {item.dailyVelocity} per day</p>
        </div>
        <div className="flex-none">
          <Button variant="primary" size="sm">{buttonLabel}</Button>
        </div>
      </div>
    </div>
  )
}

function AllItems({ items }: { items: StockItem[] }) {
  const sorted = [...items].sort((a, b) => a.daysOfStock - b.daysOfStock)
  return (
    <div className="border-t border-gray-100 px-4 py-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">All inventory</p>
      <div className="flex flex-col divide-y divide-gray-50">
        {sorted.map(item => (
          <div key={item.id} className="flex items-center justify-between py-2 first:pt-0 last:pb-0">
            <div className="flex items-center gap-2 min-w-0">
              <StatusDot status={item.status} />
              <div className="min-w-0">
                <span className="text-sm text-gray-800 font-medium truncate block">{item.name}</span>
                <span className="text-xs text-gray-400">{item.sku}</span>
              </div>
            </div>
            <span className="text-xs text-gray-500 flex-none ml-3 tabular-nums">{item.unitsLeft} units · {item.daysOfStock}d</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function StockDetail({ stock, merchant }: Props) {
  if (!merchant.inventoryEnabled) {
    return <div className="flex items-center justify-center px-6 py-16"><p className="text-sm text-gray-400 text-center">Inventory tracking not enabled for this account.</p></div>
  }
  if (stock.length === 0) {
    return <div className="flex items-center justify-center px-6 py-16"><p className="text-sm text-gray-400 text-center">No inventory data available.</p></div>
  }

  const critical = stock.filter(i => i.status === 'critical')
  const warning = stock.filter(i => i.status === 'warning')

  return (
    <div>
      <RiskSummary stock={stock} />
      {critical.length > 0 && (
        <div className="border-t border-gray-100">
          <div className="px-4 pt-3 pb-2"><p className="text-xs font-semibold text-red-600 uppercase tracking-wider">Needs reorder now</p></div>
          <div className="divide-y divide-gray-50">{critical.map(item => <ItemRow key={item.id} item={item} accentColor="border-l-red-400" buttonLabel="Reorder" />)}</div>
        </div>
      )}
      {warning.length > 0 && (
        <div className="border-t border-gray-100">
          <div className="px-4 pt-3 pb-2"><p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Running low</p></div>
          <div className="divide-y divide-gray-50">{warning.map(item => <ItemRow key={item.id} item={item} accentColor="border-l-amber-400" buttonLabel="Watch" />)}</div>
        </div>
      )}
      <AllItems items={stock} />
    </div>
  )
}
