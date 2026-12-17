import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { getTier } from '../../data/persona-map'
import { formatCurrency } from '../../utils/currency'
import { Button } from '../../design-system'

interface InvoiceRecord {
  id: string
  customerName: string | null
  description: string
  total: number      // cents
  paymentStatus: 'paid' | 'unpaid'
  createdAt: string  // ISO date
}

// Static invoice data by tier — amounts in cents
const INVOICES_BY_TIER: Record<string, InvoiceRecord[]> = {
  'remote-maker': [
    { id: 'ORD-B003', customerName: 'Lisa Park',       description: 'Business cards 500ct',       total: 45000,  paymentStatus: 'unpaid', createdAt: '2026-03-13' },
    { id: 'ORD-B004', customerName: 'Sarah Johnson',   description: 'Kitchen reno — phase 2',     total: 180000, paymentStatus: 'unpaid', createdAt: '2026-04-01' },
    { id: 'ORD-B006', customerName: 'Amy Walsh',       description: 'Brochure layout',            total: 28000,  paymentStatus: 'unpaid', createdAt: '2026-04-05' },
  ],
  'services-grower': [
    { id: 'SG-001', customerName: 'Maple & Stone Media',  description: 'Brand video — 1st installment', total: 120000, paymentStatus: 'unpaid', createdAt: '2026-04-16' },
    { id: 'SG-002', customerName: 'Thornfield Events',    description: 'Event photography',            total: 84000,  paymentStatus: 'unpaid', createdAt: '2026-03-25' },
    { id: 'SG-003', customerName: 'Aldercroft Studio',    description: 'Headshot session (3)',          total: 48000,  paymentStatus: 'unpaid', createdAt: '2026-04-21' },
    { id: 'SG-004', customerName: 'Westbrook PR',         description: 'Content package',               total: 96000,  paymentStatus: 'unpaid', createdAt: '2026-04-05' },
    { id: 'SG-005', customerName: 'Hillcrest Brewing',    description: 'Product photography',           total: 72000,  paymentStatus: 'unpaid', createdAt: '2026-04-10' },
    { id: 'SG-006', customerName: 'Dune Media',           description: 'Podcast cover art',             total: 36000,  paymentStatus: 'unpaid', createdAt: '2026-03-15' },
  ],
}

const TODAY = new Date('2026-04-27')

function ageInDays(createdAt: string): number {
  const d = new Date(createdAt)
  return Math.floor((TODAY.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))
}

type BucketKey = 'current' | '1-30' | '31-60' | '60+'

function bucketFor(days: number): BucketKey {
  if (days <= 30) return 'current'
  if (days <= 60) return '1-30'
  if (days <= 90) return '31-60'
  return '60+'
}

const BUCKETS: { key: BucketKey; label: string; bg: string; border: string; badgeBg: string; badgeText: string; defaultOpen: boolean }[] = [
  { key: 'current', label: 'Current',           bg: 'bg-gray-50',   border: 'border-gray-200',  badgeBg: 'bg-gray-100',   badgeText: 'text-gray-600',  defaultOpen: false },
  { key: '1-30',    label: '1–30 days overdue',  bg: 'bg-amber-50',  border: 'border-amber-200', badgeBg: 'bg-amber-100',  badgeText: 'text-amber-700', defaultOpen: true  },
  { key: '31-60',   label: '31–60 days overdue', bg: 'bg-orange-50', border: 'border-orange-200',badgeBg: 'bg-orange-100', badgeText: 'text-orange-700',defaultOpen: true  },
  { key: '60+',     label: '60+ days overdue',   bg: 'bg-red-50',    border: 'border-red-200',   badgeBg: 'bg-red-100',    badgeText: 'text-red-700',   defaultOpen: true  },
]

interface EnrichedInvoice extends InvoiceRecord { age: number; bucket: BucketKey }

function BucketSection({ meta, invoices }: { meta: typeof BUCKETS[0]; invoices: EnrichedInvoice[] }) {
  const [open, setOpen] = useState(meta.defaultOpen)
  if (invoices.length === 0) return null
  const total = invoices.reduce((s, inv) => s + inv.total, 0)

  return (
    <div className={`mx-4 mb-3 rounded-xl border overflow-hidden ${meta.border}`}>
      <button onClick={() => setOpen(o => !o)} className={`w-full flex items-center justify-between px-4 py-3 ${meta.bg}`}>
        <div className="flex items-center gap-2">
          {open ? <ChevronDown size={14} className="text-gray-400 flex-none" /> : <ChevronRight size={14} className="text-gray-400 flex-none" />}
          <span className="text-sm font-semibold text-gray-800">{meta.label}</span>
          <span className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${meta.badgeBg} ${meta.badgeText}`}>{invoices.length}</span>
        </div>
        <span className="text-sm font-bold text-gray-900">{formatCurrency(total)}</span>
      </button>
      {open && (
        <div className="divide-y divide-gray-100 bg-white">
          {invoices.map(inv => (
            <div key={inv.id} className="flex items-center justify-between px-4 py-3 gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{inv.customerName ?? `Invoice #${inv.id}`}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">{inv.description} · {inv.age === 0 ? 'Today' : `${inv.age}d ago`}</p>
              </div>
              <div className="flex items-center gap-2 flex-none">
                <span className="text-sm font-semibold text-gray-900">{formatCurrency(inv.total)}</span>
                <Button variant="primary" size="sm">Send reminder</Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface Props {
  merchantId: string
}

export default function ARAgingDetail({ merchantId }: Props) {
  const tier = getTier(merchantId)

  if (tier === 'A' || tier === 'C') {
    return <div className="flex items-center justify-center py-16 px-4"><p className="text-sm text-gray-400 text-center">No invoices for this business type.</p></div>
  }

  const rawInvoices = INVOICES_BY_TIER[merchantId] ?? []
  const unpaid: EnrichedInvoice[] = rawInvoices
    .filter(inv => inv.paymentStatus === 'unpaid')
    .map(inv => ({ ...inv, age: ageInDays(inv.createdAt), bucket: bucketFor(ageInDays(inv.createdAt)) }))

  const byBucket = new Map<BucketKey, EnrichedInvoice[]>()
  for (const b of BUCKETS) byBucket.set(b.key, [])
  for (const inv of unpaid) byBucket.get(inv.bucket)!.push(inv)

  const totalOutstanding = unpaid.reduce((s, inv) => s + inv.total, 0)
  const overdueCount = unpaid.filter(inv => inv.bucket !== 'current').length
  const oldestAge = unpaid.length > 0 ? Math.max(...unpaid.map(inv => inv.age)) : 0

  const stats = [
    { label: 'Total outstanding', value: formatCurrency(totalOutstanding), sub: `${unpaid.length} unpaid invoice${unpaid.length !== 1 ? 's' : ''}` },
    { label: 'Overdue',           value: overdueCount.toString(),           sub: overdueCount === 0 ? 'None past due' : 'past due' },
    { label: 'Oldest invoice',    value: oldestAge > 0 ? `${oldestAge}d` : '—', sub: 'days since created' },
    { label: 'Avg days to pay',   value: `~${tier === 'B' ? 18 : 12}d`,    sub: 'historical average' },
  ]

  return (
    <div className="pb-6">
      <div className="px-4 pt-5 pb-4">
        <div className="grid grid-cols-2 gap-3">
          {stats.map(stat => (
            <div key={stat.label} className="bg-gray-50 border border-gray-100 rounded-xl p-3">
              <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider leading-none mb-1">{stat.label}</p>
              <p className="text-xl font-bold text-gray-900 leading-tight">{stat.value}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{stat.sub}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-gray-100 pt-4">
        <p className="px-4 mb-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">By age</p>
        {BUCKETS.map(meta => <BucketSection key={meta.key} meta={meta} invoices={byBucket.get(meta.key) ?? []} />)}
        {unpaid.length === 0 && (
          <div className="flex items-center justify-center py-8 px-4">
            <p className="text-sm text-gray-400 text-center">No outstanding invoices.</p>
          </div>
        )}
      </div>
    </div>
  )
}
