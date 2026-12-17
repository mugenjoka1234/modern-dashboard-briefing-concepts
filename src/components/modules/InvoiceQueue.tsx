import { ChevronRight } from 'lucide-react'
import type { SalesData, ActionItem } from '../../data/mock-data'

interface Props {
  sales: SalesData
  actions: ActionItem[]
  onFlow: (a: ActionItem) => void
  onDetail?: () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)
}

export default function InvoiceQueue({ sales, actions, onFlow, onDetail }: Props) {
  if (!sales.pendingInvoices || sales.pendingInvoices === 0) return null

  const invoiceAction = actions.find(a => a.type === 'invoice')
  const avgValue = Math.round((sales.pendingInvoiceValue ?? 0) / sales.pendingInvoices)

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Invoices</p>
        <div className="flex items-center gap-2">
          <span className="text-[10px] px-1.5 py-0.5 rounded-full border font-semibold bg-amber-50 text-amber-700 border-amber-200">{sales.pendingInvoices} unpaid</span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-2xl font-bold text-gray-900">
            {fmt(sales.pendingInvoiceValue ?? 0)}
          </span>
          <span className="text-sm text-gray-400">outstanding</span>
        </div>
        <p className="text-xs text-gray-400">
          {sales.pendingInvoices} invoices · avg {fmt(avgValue)} each
        </p>

        {invoiceAction && (
          <button
            onClick={() => onFlow(invoiceAction)}
            className="mt-4 w-full py-2.5 text-sm bg-brand-primary text-white font-semibold rounded-xl hover:opacity-90 active:scale-[0.99] transition-all"
          >
            Send reminders · {fmt(sales.pendingInvoiceValue ?? 0)} at stake
          </button>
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
