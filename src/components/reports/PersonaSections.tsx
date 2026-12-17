import type { MerchantProfile } from '../../data/merchants'
import type { MockData } from '../../data/mock-data'
import type { ReportingTier } from '../../data/persona-map'
import PeakHoursSection from './PeakHoursSection'
import ARAgingSection from './ARAgingSection'
import ChannelPnLSection from './ChannelPnLSection'
import TopProductsSection from './TopProductsSection'
import LeadToPaymentSection from './LeadToPaymentSection'
import PaymentLinkPerformanceSection from './PaymentLinkPerformanceSection'

interface Props {
  merchant: MerchantProfile
  data: MockData
  tier: ReportingTier
}

export default function PersonaSections({ merchant, data, tier }: Props) {
  if (tier === 'A') return <PeakHoursSection sales={data.sales} merchant={merchant} />
  if (tier === 'B') return <ARAgingSection merchantId={merchant.id} />
  if (tier === 'D') {
    return (
      <div className="space-y-4">
        {data.websiteData && <LeadToPaymentSection websiteData={data.websiteData} merchant={merchant} />}
        {data.paymentLinks && data.paymentLinks.length > 0 && <PaymentLinkPerformanceSection links={data.paymentLinks} />}
      </div>
    )
  }
  // tier === 'C'
  return (
    <div className="space-y-4">
      <ChannelPnLSection channels={data.channels} sales={data.sales} merchant={merchant} />
      <TopProductsSection topMovers={data.topMovers} merchant={merchant} />
    </div>
  )
}
