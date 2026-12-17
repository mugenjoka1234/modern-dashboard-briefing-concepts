import type { WebsiteData } from '../../data/mock-data'
import type { MerchantProfile } from '../../data/merchants'

interface Props {
  websiteData: WebsiteData
  merchant: MerchantProfile
}

export default function LeadToPaymentSection({ websiteData, merchant: _merchant }: Props) {
  const { contactFormSubmissions7d, unansweredInquiries, inquiryConversionRate, avgDaysToFirstPayment } = websiteData
  const inquiries30d = contactFormSubmissions7d * 4
  const replied = Math.round(inquiries30d * 0.64)
  const paid = Math.round(replied * inquiryConversionRate / 0.64)
  const endToEndRate = inquiries30d > 0 ? Math.round((paid / inquiries30d) * 100) : 0

  const steps = [
    { num: 1, label: 'Contact form inquiries', count: inquiries30d, convPct: null as number | null },
    { num: 2, label: 'Replied within 24h',     count: replied,      convPct: inquiries30d > 0 ? Math.round((replied / inquiries30d) * 100) : 0 },
    { num: 3, label: 'Paid',                   count: paid,         convPct: replied > 0 ? Math.round((paid / replied) * 100) : 0 },
  ]

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Lead to payment · last 30 days</p>
      </div>
      <div>
        {steps.map((step, i) => (
          <div key={step.num} className={`flex items-center gap-3 px-4 py-3 ${i < steps.length - 1 ? 'border-b border-gray-50' : ''}`}>
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center flex-none">
              <span className="text-[10px] font-bold text-gray-500">{step.num}</span>
            </div>
            <p className="flex-1 text-sm text-gray-700 leading-snug">{step.label}</p>
            <div className="flex items-center gap-2 flex-none">
              <span className="text-sm font-semibold text-gray-900">{step.count}</span>
              {step.convPct !== null && <span className="text-xs bg-green-50 text-green-700 rounded px-1.5 py-0.5">{step.convPct}%</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-700">End-to-end conversion: {endToEndRate}%</p>
        <p className="text-xs text-gray-400">Avg {avgDaysToFirstPayment}d inquiry → payment</p>
      </div>
      {unansweredInquiries > 0 && (
        <div className="mx-4 mb-4 mt-0 border-l-2 border-teal-400 bg-teal-50 px-3 py-2 rounded-r-lg">
          <p className="text-xs text-teal-700 leading-snug">
            Quick replies convert at 3× the rate.{' '}
            <span className="font-semibold">{unansweredInquiries}</span>{' '}
            {unansweredInquiries === 1 ? 'inquiry' : 'inquiries'} last week had no reply within 48h.
          </p>
        </div>
      )}
    </div>
  )
}
