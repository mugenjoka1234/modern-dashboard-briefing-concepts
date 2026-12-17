import { formatCurrency } from '../../utils/currency'
import { getTier } from '../../data/persona-map'

interface Props {
  merchantId: string
}

const TODAY = new Date('2026-04-27')

function daysAgo(dateStr: string): number {
  return Math.floor((TODAY.getTime() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24))
}

type BucketKey = 'current' | '1-30' | '31-60' | '60+'
function bucketFor(days: number): BucketKey {
  if (days <= 30) return 'current'
  if (days <= 60) return '1-30'
  if (days <= 90) return '31-60'
  return '60+'
}

const BUCKET_DEFS: { key: BucketKey; shortLabel: string; barColor: string; chipBg: string; chipText: string }[] = [
  { key: 'current', shortLabel: 'Current',  barColor: '#e5e7eb', chipBg: 'bg-gray-100',   chipText: 'text-gray-600'  },
  { key: '1-30',   shortLabel: '1–30d late', barColor: '#fcd34d', chipBg: 'bg-amber-100',  chipText: 'text-amber-700' },
  { key: '31-60',  shortLabel: '31–60d late',barColor: '#fb923c', chipBg: 'bg-orange-100', chipText: 'text-orange-700'},
  { key: '60+',    shortLabel: '60d+ late',  barColor: '#ef4444', chipBg: 'bg-red-100',    chipText: 'text-red-700'   },
]

const AVG_COLLECTION_DAYS = 18

const INVOICES_BY_MERCHANT: Record<string, { id: string; total: number; createdAt: string }[]> = {
  'remote-maker': [
    { id: 'B003', total: 45000,  createdAt: '2026-03-13' },
    { id: 'B004', total: 180000, createdAt: '2026-04-01' },
    { id: 'B006', total: 28000,  createdAt: '2026-04-05' },
  ],
  'services-grower': [
    { id: 'SG-001', total: 120000, createdAt: '2026-04-16' },
    { id: 'SG-002', total: 84000,  createdAt: '2026-03-25' },
    { id: 'SG-003', total: 48000,  createdAt: '2026-04-21' },
    { id: 'SG-004', total: 96000,  createdAt: '2026-04-05' },
    { id: 'SG-005', total: 72000,  createdAt: '2026-04-10' },
    { id: 'SG-006', total: 36000,  createdAt: '2026-03-15' },
  ],
}

export default function ARAgingSection({ merchantId }: Props) {
  const tier = getTier(merchantId)
  if (tier !== 'B' && tier !== 'D') return null

  const invoices = (INVOICES_BY_MERCHANT[merchantId] ?? []).map(inv => ({
    ...inv, age: daysAgo(inv.createdAt), bucket: bucketFor(daysAgo(inv.createdAt))
  }))

  if (invoices.length === 0) return null

  const bucketMap = new Map<BucketKey, { count: number; amount: number }>()
  for (const def of BUCKET_DEFS) bucketMap.set(def.key, { count: 0, amount: 0 })
  for (const inv of invoices) { const b = bucketMap.get(inv.bucket)!; b.count++; b.amount += inv.total }
  const grandTotal = invoices.reduce((s, inv) => s + inv.total, 0)

  const forecastTicks = invoices.map(inv => {
    const expected = new Date(inv.createdAt)
    expected.setDate(expected.getDate() + AVG_COLLECTION_DAYS)
    const daysFromToday = Math.floor((expected.getTime() - TODAY.getTime()) / (1000 * 60 * 60 * 24))
    return { label: formatCurrency(inv.total), daysFromNow: daysFromToday, amount: inv.total }
  }).sort((a, b) => a.daysFromNow - b.daysFromNow)

  const TIMELINE_MIN = -10, TIMELINE_MAX = 30, TIMELINE_SPAN = TIMELINE_MAX - TIMELINE_MIN

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="px-5 pt-5 pb-5 space-y-5">
        <div>
          <p className="text-sm font-semibold text-gray-700 mb-3">Outstanding invoices</p>
          <div className="flex h-3 rounded-full overflow-hidden gap-px">
            {BUCKET_DEFS.map(def => {
              const stats = bucketMap.get(def.key)!
              if (stats.amount === 0) return null
              return <div key={def.key} style={{ width: `${(stats.amount / grandTotal) * 100}%`, backgroundColor: def.barColor }} />
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {BUCKET_DEFS.map(def => {
              const stats = bucketMap.get(def.key)!
              return (
                <div key={def.key} className={`rounded-xl px-3 py-2.5 ${def.chipBg}`}>
                  <p className={`text-[11px] font-semibold ${def.chipText} leading-none mb-1`}>{def.shortLabel}</p>
                  <p className={`text-sm font-bold ${def.chipText}`}>{formatCurrency(stats.amount)}</p>
                  <p className={`text-[11px] ${def.chipText} opacity-70 mt-0.5`}>{stats.count} invoice{stats.count !== 1 ? 's' : ''}</p>
                </div>
              )
            })}
          </div>
        </div>
        <div className="border-t border-gray-100" />
        <div>
          <p className="text-sm font-semibold text-gray-700">Expected cash in</p>
          <p className="text-xs text-gray-400 mt-0.5 mb-3">Based on your average collection pace of ~{AVG_COLLECTION_DAYS} days</p>
          <div className="relative h-10 bg-gray-50 rounded-xl overflow-hidden">
            <div className="absolute top-0 bottom-0 w-px bg-gray-300" style={{ left: `${((-TIMELINE_MIN) / TIMELINE_SPAN) * 100}%` }} />
            <span className="absolute top-1 text-[9px] text-gray-400" style={{ left: `calc(${((-TIMELINE_MIN) / TIMELINE_SPAN) * 100}% + 3px)` }}>Today</span>
            {forecastTicks.map((tick, i) => {
              const pct = ((tick.daysFromNow - TIMELINE_MIN) / TIMELINE_SPAN) * 100
              if (pct < 0 || pct > 100) return null
              return (
                <div key={i} className="absolute flex flex-col items-center" style={{ left: `${pct}%`, top: 0, transform: 'translateX(-50%)' }}>
                  <div className="w-px h-3 bg-[#09757a]" />
                  <span className="text-[9px] font-semibold text-[#09757a] leading-none mt-0.5 whitespace-nowrap">{tick.label}</span>
                </div>
              )
            })}
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[9px] text-gray-300">{Math.abs(TIMELINE_MIN)}d ago</span>
            <span className="text-[9px] text-gray-300">+{TIMELINE_MAX}d</span>
          </div>
        </div>
      </div>
    </div>
  )
}
