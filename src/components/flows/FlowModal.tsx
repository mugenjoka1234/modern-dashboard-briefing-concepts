import { X } from 'lucide-react'
import type { ActionItem } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

interface Props {
  item: ActionItem
  merchant: MerchantProfile
  onClose: () => void
}

function Row({ label, value, valueClass = 'text-gray-700' }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-xs text-gray-400">{label}</span>
      <span className={`text-sm font-medium ${valueClass}`}>{value}</span>
    </div>
  )
}

function OrderDetailFlow({ item, onClose }: Props) {
  return (
    <div className="p-6 space-y-5">
      <div>
        <p className="text-[10px] font-semibold text-blue-600 uppercase tracking-wider">
          Order Detail
        </p>
        <h2 className="text-lg font-bold text-gray-900 mt-1 leading-snug">{item.title}</h2>
        <p className="text-sm text-gray-500 mt-1">{item.subtitle}</p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-xl divide-y divide-gray-100">
        <Row label="Status" value="Awaiting fulfillment" valueClass="text-amber-600 font-semibold" />
        <Row label="Channel" value={item.channel ?? 'Direct'} />
        <Row label="Age" value={item.age} />
      </div>

      <div className="space-y-2.5">
        <button className="w-full py-3 bg-brand-primary text-white font-bold rounded-xl text-sm hover:opacity-90 active:scale-[0.99] transition-all">
          Mark as Shipped
        </button>
        <button className="w-full py-3 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl text-sm hover:border-gray-300 hover:bg-gray-50 transition-all">
          Print Shipping Label
        </button>
        <button onClick={onClose} className="w-full py-2.5 text-gray-400 text-sm hover:text-gray-600 transition-all">
          Close
        </button>
      </div>
    </div>
  )
}

function StockAlertFlow({ item, onClose }: Props) {
  return (
    <div className="p-6 space-y-5">
      <div>
        <p className="text-[10px] font-semibold text-brand-danger uppercase tracking-wider">
          Stock Alert
        </p>
        <h2 className="text-lg font-bold text-gray-900 mt-1 leading-snug">{item.title}</h2>
        <p className="text-sm text-gray-500 mt-1">{item.subtitle}</p>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
        <p className="text-sm text-red-700 leading-relaxed">
          This product is out of stock but may still be visible on your sales channels. Customers
          can place orders you can't fulfill — remove or pause the listing to protect your seller
          rating.
        </p>
      </div>

      <div className="space-y-2.5">
        <button className="w-full py-3 bg-brand-danger text-white font-bold rounded-xl text-sm hover:opacity-90 active:scale-[0.99] transition-all">
          Remove from All Channels
        </button>
        <button className="w-full py-3 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl text-sm hover:border-gray-300 hover:bg-gray-50 transition-all">
          Update Stock Count
        </button>
        <button onClick={onClose} className="w-full py-2.5 text-gray-400 text-sm hover:text-gray-600 transition-all">
          Close
        </button>
      </div>
    </div>
  )
}

function ChannelFixFlow({ item, onClose }: Props) {
  return (
    <div className="p-6 space-y-5">
      <div>
        <p className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider">
          Sync Issue · {item.channel}
        </p>
        <h2 className="text-lg font-bold text-gray-900 mt-1 leading-snug">{item.title}</h2>
        <p className="text-sm text-gray-500 mt-1">{item.subtitle}</p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl divide-y divide-amber-100">
        <div className="px-4 py-2.5 flex justify-between">
          <span className="text-xs text-gray-400">Last sync</span>
          <span className="text-sm font-semibold text-amber-700">{item.age} ago</span>
        </div>
        <div className="px-4 py-2.5 flex justify-between">
          <span className="text-xs text-gray-400">Affected</span>
          <span className="text-sm text-gray-600">Inventory counts, order status</span>
        </div>
      </div>

      <div className="space-y-2.5">
        <button className="w-full py-3 bg-brand-primary text-white font-bold rounded-xl text-sm hover:opacity-90 active:scale-[0.99] transition-all">
          Force Sync Now
        </button>
        <button className="w-full py-3 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl text-sm hover:border-gray-300 hover:bg-gray-50 transition-all">
          Reconnect {item.channel}
        </button>
        <button onClick={onClose} className="w-full py-2.5 text-gray-400 text-sm hover:text-gray-600 transition-all">
          Close
        </button>
      </div>
    </div>
  )
}

function InvoiceDetailFlow({ item, onClose }: Props) {
  return (
    <div className="p-6 space-y-5">
      <div>
        <p className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider">
          Invoice Reminder
        </p>
        <h2 className="text-lg font-bold text-gray-900 mt-1 leading-snug">{item.title}</h2>
        <p className="text-sm text-gray-500 mt-1">{item.subtitle}</p>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-xl divide-y divide-gray-100">
        <Row label="Outstanding" value="$680.00" valueClass="text-gray-900 font-bold" />
        <Row label="Oldest invoice" value="4 days unpaid" valueClass="text-amber-700 font-semibold" />
        <Row label="Method" value="Auto-reminder email" />
      </div>

      <div className="space-y-2.5">
        <button className="w-full py-3 bg-brand-primary text-white font-bold rounded-xl text-sm hover:opacity-90 active:scale-[0.99] transition-all">
          Send Reminder to All
        </button>
        <button className="w-full py-3 bg-white border border-gray-200 text-gray-700 font-medium rounded-xl text-sm hover:border-gray-300 hover:bg-gray-50 transition-all">
          View All Invoices
        </button>
        <button onClick={onClose} className="w-full py-2.5 text-gray-400 text-sm hover:text-gray-600 transition-all">
          Close
        </button>
      </div>
    </div>
  )
}

export default function FlowModal({ item, merchant, onClose }: Props) {
  const renderFlow = () => {
    switch (item.flow) {
      case 'order-detail':
        return <OrderDetailFlow item={item} merchant={merchant} onClose={onClose} />
      case 'stock-alert':
        return <StockAlertFlow item={item} merchant={merchant} onClose={onClose} />
      case 'channel-fix':
        return <ChannelFixFlow item={item} merchant={merchant} onClose={onClose} />
      case 'invoice-detail':
        return <InvoiceDetailFlow item={item} merchant={merchant} onClose={onClose} />
      default:
        return null
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Sheet */}
      <div
        className="relative w-full max-w-lg bg-white border border-gray-200 rounded-t-3xl sm:rounded-2xl max-h-[88vh] overflow-y-auto shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div className="w-10 h-1 bg-gray-200 rounded-full" />
        </div>

        {/* Close (desktop) */}
        <button
          onClick={onClose}
          className="hidden sm:flex absolute top-4 right-4 w-7 h-7 items-center justify-center rounded-full bg-gray-100 text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-all"
        >
          <X size={14} />
        </button>

        {renderFlow()}
      </div>
    </div>
  )
}
