export type RevenueTier = 'starter' | 'grower' | 'operator' | 'power'
export type Vertical = 'retail' | 'food_bev' | 'services' | 'maker'
export type Channel =
  | 'in_person'
  | 'online_store'
  | 'marketplace'
  | 'phone'
  | 'instagram'
  | 'virtual_terminal'
  | 'invoicing'
  | 'payment_links'

export type SalesMode = 'in_person' | 'phone_remote' | 'hybrid'
export type FulfillmentMode = 'in_person' | 'pickup' | 'shipping' | 'delivery'

export interface MerchantProfile {
  id: string
  name: string
  businessName: string
  tier: RevenueTier
  vertical: Vertical
  salesMode: SalesMode
  fulfillmentModes: FulfillmentMode[]
  annualRevenue: number
  activeChannels: Channel[]
  skuCount: number
  hasStaff: boolean
  inventoryEnabled: boolean
  marketplacesConnected: string[]
  avatarInitials: string
  color: string
  tagline: string
}

export const MERCHANTS: MerchantProfile[] = [
  {
    id: 'starter-retail',
    name: 'Jamie Chen',
    businessName: "Jamie's Candle Co.",
    tier: 'starter',
    vertical: 'retail',
    salesMode: 'in_person',
    fulfillmentModes: ['in_person'],
    annualRevenue: 32000,
    activeChannels: ['in_person'],
    skuCount: 28,
    hasStaff: false,
    inventoryEnabled: true,
    marketplacesConnected: [],
    avatarInitials: 'JC',
    color: '#6366f1',
    tagline: 'Solo retail · In-person only',
  },
  {
    id: 'remote-maker',
    name: 'Taylor Kim',
    businessName: 'Kim Custom Prints',
    tier: 'grower',
    vertical: 'maker',
    salesMode: 'phone_remote',
    fulfillmentModes: ['shipping'],
    annualRevenue: 54000,
    activeChannels: ['virtual_terminal', 'invoicing', 'payment_links', 'instagram'],
    skuCount: 18,
    hasStaff: false,
    inventoryEnabled: false,
    marketplacesConnected: [],
    avatarInitials: 'TK',
    color: '#ec4899',
    tagline: 'Made-to-order · Phone & social · Ships nationwide',
  },
  {
    id: 'grower-retail',
    name: 'Marcus Webb',
    businessName: 'Webb Supply Co.',
    tier: 'grower',
    vertical: 'retail',
    salesMode: 'hybrid',
    fulfillmentModes: ['in_person', 'shipping', 'pickup'],
    annualRevenue: 78000,
    activeChannels: ['in_person', 'online_store', 'marketplace'],
    skuCount: 142,
    hasStaff: true,
    inventoryEnabled: true,
    marketplacesConnected: ['Etsy', 'Amazon'],
    avatarInitials: 'MW',
    color: '#0ea5e9',
    tagline: 'Multi-channel retail · Ships + in-store pickup',
  },
  {
    id: 'operator-fb',
    name: 'Rosa Navarro',
    businessName: "Rosa's Kitchen",
    tier: 'operator',
    vertical: 'food_bev',
    salesMode: 'hybrid',
    fulfillmentModes: ['in_person', 'pickup', 'delivery'],
    annualRevenue: 185000,
    activeChannels: ['in_person', 'online_store', 'phone'],
    skuCount: 64,
    hasStaff: true,
    inventoryEnabled: true,
    marketplacesConnected: [],
    avatarInitials: 'RN',
    color: '#f59e0b',
    tagline: 'F&B · Dine-in + online ordering + phone',
  },
  {
    id: 'services-grower',
    name: 'Jordan Reyes',
    businessName: 'Reyes Creative Studio',
    tier: 'grower',
    vertical: 'services',
    salesMode: 'phone_remote',
    fulfillmentModes: [],
    annualRevenue: 68000,
    activeChannels: ['invoicing', 'virtual_terminal', 'payment_links'],
    skuCount: 0,
    hasStaff: false,
    inventoryEnabled: false,
    marketplacesConnected: [],
    avatarInitials: 'JR',
    color: '#8b5cf6',
    tagline: 'B2B services · Invoice-first · Zero physical inventory',
  },
  {
    id: 'power-retail',
    name: 'Devon Park',
    businessName: 'Park Street Goods',
    tier: 'power',
    vertical: 'retail',
    salesMode: 'hybrid',
    fulfillmentModes: ['in_person', 'shipping', 'pickup'],
    annualRevenue: 420000,
    activeChannels: ['in_person', 'online_store', 'marketplace', 'phone', 'instagram'],
    skuCount: 812,
    hasStaff: true,
    inventoryEnabled: true,
    marketplacesConnected: ['Etsy', 'Amazon', 'eBay', 'Walmart'],
    avatarInitials: 'DP',
    color: '#10b981',
    tagline: 'Power seller · 5 channels · Ships + in-store',
  },
]

export const TIER_LABELS: Record<RevenueTier, string> = {
  starter: '$0–$50K',
  grower: '$50K–$100K',
  operator: '$100K–$250K',
  power: '$250K+',
}

export const VERTICAL_LABELS: Record<Vertical, string> = {
  retail: 'Retail',
  food_bev: 'Food & Beverage',
  services: 'Services',
  maker: 'Maker / Artisan',
}

export const SALES_MODE_LABELS: Record<SalesMode, string> = {
  in_person: 'In-Person',
  phone_remote: 'Phone & Remote',
  hybrid: 'Hybrid',
}

export const CHANNEL_LABELS: Record<Channel, string> = {
  in_person: 'In-Store / POS',
  online_store: 'Online Store',
  marketplace: 'Marketplace',
  phone: 'Phone Orders',
  instagram: 'Instagram',
  virtual_terminal: 'Virtual Terminal',
  invoicing: 'Invoicing',
  payment_links: 'Payment Links',
}
