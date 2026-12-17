import type { ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'

export type DetailSheet = 'sales' | 'money-journey' | 'stock' | 'fulfillment' | 'ar-aging'

const TITLES: Record<DetailSheet, string> = {
  'sales':          'Sales Breakdown',
  'money-journey':  'Money Journey',
  'stock':          'Inventory Detail',
  'fulfillment':    'Fulfillment Queue',
  'ar-aging':       'Invoices & Aging',
}

interface Props {
  sheet: DetailSheet
  onClose: () => void
  children: ReactNode
}

export default function DetailShell({ sheet, onClose, children }: Props) {
  const title = TITLES[sheet]

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div
        className="
          relative flex flex-col
          w-full bg-white
          rounded-t-3xl md:rounded-none
          max-h-[92vh] md:max-h-full md:h-full
          md:w-full md:max-w-lg
          shadow-2xl overflow-hidden
        "
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle — mobile only */}
        <div className="flex justify-center pt-3 pb-1 md:hidden flex-none">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200 flex-none">
          <button
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-all flex-none"
            aria-label="Close"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="text-base font-bold text-gray-900 leading-tight">{title}</h2>
        </div>

        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
