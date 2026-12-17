import type { MerchantProfile } from '../data/merchants'

export type ModuleId =
  | 'todays_pulse'
  | 'in_store_snapshot'
  | 'action_required'
  | 'payout_status'
  | 'chargeback_alert'
  | 'stock_watch'
  | 'fulfillment_queue'
  | 'channel_status'
  | 'top_movers'
  | 'invoice_queue'
  | 'eod_summary'

// 'summary' = left rail — financial overview (sticky on desktop)
// 'stream'  = right column — operational actions and monitoring
export type ModuleZone = 'summary' | 'stream'

const MODULE_ZONE: Record<ModuleId, ModuleZone> = {
  todays_pulse:       'summary',
  in_store_snapshot:  'summary',
  payout_status:      'summary',
  action_required:    'stream',
  chargeback_alert:   'stream',
  invoice_queue:      'stream',
  fulfillment_queue:  'stream',
  stock_watch:        'stream',
  channel_status:     'stream',
  top_movers:         'stream',
  eod_summary:        'stream',
}

export interface ScoredModule {
  id: ModuleId
  score: number
  reason: string
  zone: ModuleZone
}

export function scoreModules(merchant: MerchantProfile): ScoredModule[] {
  const modules: ScoredModule[] = []
  const add = (id: ModuleId, score: number, reason: string) =>
    modules.push({ id, score, reason, zone: MODULE_ZONE[id] })

  // Always present
  add('todays_pulse',     1.00, 'always')
  add('action_required',  0.99, 'always')

  // In-store snapshot — for any merchant with an in-person channel
  if (merchant.activeChannels.includes('in_person')) {
    add('in_store_snapshot', 0.98, 'in-person-channel')
  }
  add('payout_status',    0.97, 'always-payment-processor')
  add('chargeback_alert', 0.95, 'payment-processor-risk')  // renders null when no disputes

  // Invoice queue — always present; component returns null when no pending invoices.
  // Gating on channel type would hide the concept from merchants who might adopt invoicing.
  add('invoice_queue', 0.92, 'always-data-conditional')

  // Fulfillment queue — always present; component returns null when queue is empty.
  // Non-in-person filter kept because the module concept only exists for shipped/pickup/delivery.
  if (merchant.fulfillmentModes.some(m => m !== 'in_person')) {
    add('fulfillment_queue', 0.88, 'non-in-person-fulfillment')
  }

  // Stock watch — conditional on inventory tracking being enabled (a user setting, not a type).
  // Component returns null when no items are at risk.
  if (merchant.inventoryEnabled) {
    add('stock_watch', 0.85, 'inventory-enabled')
  }

  // Channel status — always present; single-channel merchants see one row.
  // Hiding this from single-channel merchants is a type-based visibility gate — wrong model.
  add('channel_status', 0.78, 'always-data-conditional')

  // Top movers — threshold lowered: a 10-SKU merchant still has a best seller.
  if (merchant.skuCount >= 5) {
    add('top_movers', 0.70, 'sku-depth')
  }

  // EOD summary — operator and power tier only (weekly context is noise at micro-volume).
  if (merchant.tier === 'operator' || merchant.tier === 'power') {
    add('eod_summary', 0.60, 'high-volume-tier')
  }

  return modules.sort((a, b) => b.score - a.score)
}
