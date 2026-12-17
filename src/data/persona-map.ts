// A = single-channel POS, B = invoice/pay-link, C = full commerce, D = web presence + payment links
export type ReportingTier = 'A' | 'B' | 'C' | 'D'

export const PERSONA_TIER: Record<string, ReportingTier> = {
  'starter-retail':  'A',
  'remote-maker':    'B',
  'grower-retail':   'C',
  'operator-fb':     'C',
  'power-retail':    'C',
  'services-grower': 'D',
}

export function getTier(merchantId: string): ReportingTier {
  return PERSONA_TIER[merchantId] ?? 'A'
}
