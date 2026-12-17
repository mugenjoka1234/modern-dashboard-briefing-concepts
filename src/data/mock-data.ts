export interface SalesData {
  todayTotal: number
  runRate: number
  pctOfRunRate: number
  trend: 'up' | 'down' | 'flat'
  trendPct: number
  byChannel: { label: string; amount: number; color: string }[]
  transactionCount: number
  pendingInvoices?: number
  pendingInvoiceValue?: number
}

export interface ActionItem {
  id: string
  type: 'order' | 'alert' | 'sync_error' | 'payment' | 'invoice' | 'fulfillment'
  urgency: 'critical' | 'high' | 'normal'
  title: string
  subtitle: string
  age: string
  actionLabel: string
  channel?: string
  flow?: 'order-detail' | 'stock-alert' | 'channel-fix' | 'invoice-detail'
  // Agent attribution — renders a badge above the title when set
  agentId?: string
  agentName?: string
}

export interface AgentActivityItem {
  id: string
  agentId: string
  agentName: string
  action: string        // what the agent did
  detail: string        // supporting detail
  status: 'done' | 'needs-review'
  undoMinutesLeft?: number  // if status=done and undo is still available
  age: string
}

export interface StockItem {
  id: string
  name: string
  sku: string
  unitsLeft: number
  daysOfStock: number
  dailyVelocity: number
  listedOnline: boolean
  channels: string[]
  status: 'critical' | 'warning' | 'ok'
}

export interface TopMover {
  rank: number
  name: string
  unitsSold: number
  revenue: number
  trend: 'up' | 'down' | 'flat'
  inPersonUnits: number
  onlineUnits: number
}

export interface ChannelStatus {
  id: string
  name: string
  status: 'active' | 'error' | 'syncing' | 'paused'
  ordersToday: number
  revenue: number
  lastSync: string
  errorMessage?: string
}

export interface FulfillmentItem {
  id: string
  orderId: string
  customerName: string
  items: string
  mode: 'shipping' | 'pickup' | 'delivery'
  deadline: string
  status: 'new' | 'preparing' | 'ready' | 'overdue'
  channel: string
}

export interface EODData {
  yesterdayTotal: number
  weekTotal: number
  weekVsLastWeek: number
  topProductYesterday: string
  ordersProcessed: number
  avgOrderValue: number
}

export interface InStoreData {
  avgTicket: number           // average transaction value today
  avgTicketVsBaseline: number // % vs 7-day average (positive = above)
  transactionsLastHour: number
  peakWindow: string          // e.g. "11am – 1pm"
  peakWindowLabel: string     // "Today's busy window"
  topItem: string             // top selling item in-store today
  topItemUnits: number
}

export interface PayoutSettlement {
  period: string          // "This week" | "Last 2 days" etc — shown in header
  startingBalance: number
  cardPayments: number
  cashPayments: number    // 0 = no cash rows rendered
  refunds: number
  feeRateLabel: string    // e.g. "2.6%" — display only
  processingFees: number  // positive number, shown as negative deduction
  deposited: number       // already paid to bank this period
  pending: number         // in queue, not yet deposited
}

export interface PayoutData {
  // Next scheduled payout
  nextPayoutAmount: number      // net amount after fees
  nextPayoutGross: number       // gross before fees
  nextPayoutFees: number        // fees deducted
  nextPayoutDate: string        // "Tomorrow, Apr 12" or "Mon, Apr 14"
  nextPayoutDaysAway: number    // 0 = today, 1 = tomorrow, etc.
  // Current balances
  pendingBalance: number        // captured but not yet in next payout batch
  availableBalance: number      // ready to transfer now
  // History
  lastPayoutAmount: number
  lastPayoutDate: string
  // Payout settings
  payoutFrequency: 'daily' | 'weekly' | 'monthly'
  instantPayoutAvailable: boolean
  instantPayoutFeeRate: number  // e.g. 0.015 = 1.5%
  // Settlement statement data (used by MoneyJourneyDetail)
  settlement: PayoutSettlement
}

export interface DisputeItem {
  id: string
  orderId: string
  amount: number
  reason: string
  network: 'visa' | 'mastercard' | 'amex' | 'discover'
  respondByDate: string
  daysToRespond: number
  status: 'action_needed' | 'under_review' | 'won' | 'lost'
}

export interface DisputeData {
  openCount: number
  totalAtRisk: number
  items: DisputeItem[]
}

export interface WebsiteData {
  siteVisitsYesterday: number
  siteVisitsThisWeek: number
  contactFormSubmissions24h: number
  contactFormSubmissions7d: number
  unansweredInquiries: number
  oldestUnansweredHours: number
  inquiryConversionRate: number
  avgDaysToFirstPayment: number
  trafficVsAvgMultiplier: number
}

export interface PaymentLinkItem {
  id: string
  name: string
  url: string
  usesThisWeek: number
  usesAllTime: number
  revenueThisWeek: number
  revenueAllTime: number
  lastUsed: string | null
  status: 'active' | 'inactive'
  options?: string[]
}

export interface MockData {
  sales: SalesData
  actions: ActionItem[]
  stock: StockItem[]
  topMovers: TopMover[]
  channels: ChannelStatus[]
  fulfillment: FulfillmentItem[]
  eod: EODData
  payout: PayoutData
  disputes: DisputeData
  inStore: InStoreData | null  // null for merchants with no in_person channel
  websiteData?: WebsiteData
  paymentLinks?: PaymentLinkItem[]
}

const MOCK_BY_MERCHANT: Record<string, MockData> = {
  'services-grower': {
    sales: {
      todayTotal: 420,
      runRate: 380,
      pctOfRunRate: 110,
      trend: 'up',
      trendPct: 10,
      transactionCount: 2,
      byChannel: [{ label: 'Invoicing', amount: 280, color: '#8b5cf6' }, { label: 'Payment Links', amount: 140, color: '#a78bfa' }],
      pendingInvoices: 6,
      pendingInvoiceValue: 4800,
    },
    actions: [
      { id: 'a1', type: 'invoice', urgency: 'critical', title: 'Maple & Stone Media · $1,200 · 8 days overdue', subtitle: 'Corporate client · follow-up drafted', age: '8d', actionLabel: 'Send reminder', flow: 'invoice-detail' },
      { id: 'a2', type: 'invoice', urgency: 'high',     title: 'Thornfield Events · $840 · due tomorrow',       subtitle: '30-day net terms ending Apr 24', age: '1d', actionLabel: 'Remind', flow: 'invoice-detail' },
      { id: 'a3', type: 'invoice', urgency: 'normal',   title: 'Aldercroft Studio · $480 · due in 3 days',      subtitle: 'Repeat client · always pays on time', age: '3d', actionLabel: 'Preview invoice', flow: 'invoice-detail' },
      // Agent-attributed: AR Agent has drafted batch reminder for open invoices
      { id: 'a-agent-1', type: 'invoice', urgency: 'high', agentId: 'ar', agentName: 'Invoice follow-up', title: '$4,800 in open invoices · batch reminder drafted', subtitle: '6 invoices · oldest 8 days · approve to send batch', age: '5 min ago', actionLabel: 'Review →' },
    ],
    stock: [],
    topMovers: [
      { rank: 1, name: 'Brand Video Package',      unitsSold: 1, revenue: 2400, trend: 'up',   inPersonUnits: 0, onlineUnits: 1 },
      { rank: 2, name: 'Event Photography (Half)',  unitsSold: 2, revenue: 1600, trend: 'flat', inPersonUnits: 0, onlineUnits: 2 },
      { rank: 3, name: 'Headshot Session',          unitsSold: 3, revenue: 720,  trend: 'up',   inPersonUnits: 0, onlineUnits: 3 },
    ],
    channels: [
      { id: 'ch1', name: 'Invoicing',       status: 'active', ordersToday: 2,  revenue: 420, lastSync: '2 min ago' },
      { id: 'ch2', name: 'Virtual Terminal', status: 'active', ordersToday: 0,  revenue: 0,   lastSync: '2 min ago' },
      { id: 'ch3', name: 'Payment Links',   status: 'active', ordersToday: 0,  revenue: 0,   lastSync: '2 min ago' },
    ],
    fulfillment: [],
    eod: { yesterdayTotal: 380, weekTotal: 2840, weekVsLastWeek: 8, topProductYesterday: 'Brand Video Package', ordersProcessed: 2, avgOrderValue: 190 },
    payout: {
      nextPayoutAmount: 410,
      nextPayoutGross: 420,
      nextPayoutFees: 10,
      nextPayoutDate: 'Mon, Apr 28',
      nextPayoutDaysAway: 5,
      pendingBalance: 420,
      availableBalance: 0,
      lastPayoutAmount: 380,
      lastPayoutDate: 'Apr 21',
      payoutFrequency: 'weekly',
      instantPayoutAvailable: false,
      instantPayoutFeeRate: 0.015,
      settlement: {
        period: 'This week',
        startingBalance: 0,
        cardPayments: 420,
        cashPayments: 0,
        refunds: 0,
        feeRateLabel: '2.4%',
        processingFees: 10,
        deposited: 0,
        pending: 410,
      },
    },
    disputes: { openCount: 0, totalAtRisk: 0, items: [] },
    inStore: null,
    websiteData: {
      siteVisitsYesterday: 47,
      siteVisitsThisWeek: 214,
      contactFormSubmissions24h: 2,
      contactFormSubmissions7d: 8,
      unansweredInquiries: 2,
      oldestUnansweredHours: 22,
      inquiryConversionRate: 0.36,
      avgDaysToFirstPayment: 4.2,
      trafficVsAvgMultiplier: 1.0,
    },
    paymentLinks: [
      { id: 'pl1', name: 'Photography session — $250 deposit', url: '#', usesThisWeek: 3, usesAllTime: 18, revenueThisWeek: 750, revenueAllTime: 4500, lastUsed: 'Today', status: 'active' as const },
      { id: 'pl2', name: 'Elopement package — $500', url: '#', usesThisWeek: 1, usesAllTime: 4, revenueThisWeek: 500, revenueAllTime: 2000, lastUsed: 'Yesterday', status: 'active' as const },
      { id: 'pl3', name: 'Headshots 1hr', url: '#', usesThisWeek: 0, usesAllTime: 0, revenueThisWeek: 0, revenueAllTime: 0, lastUsed: null, status: 'active' as const },
      { id: 'pl4', name: 'Custom quote', url: '#', usesThisWeek: 0, usesAllTime: 0, revenueThisWeek: 0, revenueAllTime: 0, lastUsed: null, status: 'active' as const },
    ],
  },
  'starter-retail': {
    sales: {
      todayTotal: 284,
      runRate: 260,
      pctOfRunRate: 109,
      trend: 'up',
      trendPct: 12,
      transactionCount: 9,
      byChannel: [{ label: 'In-Store', amount: 284, color: '#6366f1' }],
    },
    actions: [
      { id: 'a1', type: 'alert', urgency: 'high', title: 'Lavender Candle — 1 unit left', subtitle: 'Selling 3/day avg · reorder before tomorrow', age: 'Now', actionLabel: 'Update stock', flow: 'stock-alert' },
      // Inventory Agent — reorder draft ready
      { id: 'a-inv-1', type: 'alert', urgency: 'high', agentId: 'inventory', agentName: 'Low-stock reorder', title: 'Lavender Candle — out by noon · reorder drafted', subtitle: '30 units · approve to submit', age: 'Just now', actionLabel: 'Review →', flow: 'stock-alert' },
    ],
    stock: [
      { id: 's1', name: 'Lavender Candle', sku: 'CND-LAV-8', unitsLeft: 1, daysOfStock: 0, dailyVelocity: 3.1, listedOnline: false, channels: ['In-Store'], status: 'critical' },
      { id: 's2', name: 'Vanilla Wax Melt', sku: 'WMT-VAN-4', unitsLeft: 4, daysOfStock: 2, dailyVelocity: 1.8, listedOnline: false, channels: ['In-Store'], status: 'warning' },
    ],
    topMovers: [
      { rank: 1, name: 'Lavender Candle', unitsSold: 4, revenue: 92, trend: 'up', inPersonUnits: 4, onlineUnits: 0 },
      { rank: 2, name: 'Eucalyptus Set', unitsSold: 3, revenue: 87, trend: 'flat', inPersonUnits: 3, onlineUnits: 0 },
    ],
    channels: [
      { id: 'in_person', name: 'In-Store', status: 'active', ordersToday: 9, revenue: 284, lastSync: 'Live' },
    ],
    fulfillment: [],
    eod: { yesterdayTotal: 253, weekTotal: 1240, weekVsLastWeek: 8, topProductYesterday: 'Lavender Candle', ordersProcessed: 34, avgOrderValue: 36 },
    payout: {
      nextPayoutAmount: 247,
      nextPayoutGross: 253,
      nextPayoutFees: 6,
      nextPayoutDate: 'Mon, Apr 14',
      nextPayoutDaysAway: 3,
      pendingBalance: 284,
      availableBalance: 0,
      lastPayoutAmount: 241,
      lastPayoutDate: 'Apr 7',
      payoutFrequency: 'weekly',
      instantPayoutAvailable: false,
      instantPayoutFeeRate: 0.015,
      settlement: {
        period: 'This week',
        startingBalance: 0,
        cardPayments: 228,
        cashPayments: 25,
        refunds: 0,
        feeRateLabel: '2.4%',
        processingFees: 6,
        deposited: 0,
        pending: 247,
      },
    },
    disputes: { openCount: 0, totalAtRisk: 0, items: [] },
    inStore: {
      avgTicket: 31.56,
      avgTicketVsBaseline: 8,
      transactionsLastHour: 3,
      peakWindow: '11am – 1pm',
      peakWindowLabel: "Today's busy window",
      topItem: 'Lavender Candle',
      topItemUnits: 4,
    },
  },

  'remote-maker': {
    sales: {
      todayTotal: 420,
      runRate: 370,
      pctOfRunRate: 113,
      trend: 'up',
      trendPct: 22,
      transactionCount: 4,
      pendingInvoices: 3,
      pendingInvoiceValue: 680,
      byChannel: [
        { label: 'Payment Links', amount: 220, color: '#ec4899' },
        { label: 'Invoices Paid', amount: 140, color: '#f472b6' },
        { label: 'Virtual Terminal', amount: 60, color: '#fbcfe8' },
      ],
    },
    actions: [
      { id: 'a1', type: 'invoice', urgency: 'high', title: '3 invoices unpaid · $680 outstanding', subtitle: 'Oldest sent 4 days ago · Sarah M.', age: '4d', actionLabel: 'Send reminder', flow: 'invoice-detail' },
      { id: 'a2', type: 'fulfillment', urgency: 'high', title: 'Order #1042 ready to ship', subtitle: 'Custom 16×20 print · Alex T. · paid 2 days ago', age: '2d', actionLabel: 'Print label', flow: 'order-detail' },
      { id: 'a3', type: 'alert', urgency: 'normal', title: '2 Instagram DMs with order questions', subtitle: 'Reply to convert — avg 40% close rate', age: '6h', actionLabel: 'View messages' },
    ],
    stock: [],
    topMovers: [
      { rank: 1, name: '16×20 Custom Print', unitsSold: 3, revenue: 270, trend: 'up', inPersonUnits: 0, onlineUnits: 3 },
      { rank: 2, name: '8×10 Mini Set (×3)', unitsSold: 2, revenue: 150, trend: 'flat', inPersonUnits: 0, onlineUnits: 2 },
    ],
    channels: [
      { id: 'payment_links', name: 'Payment Links', status: 'active', ordersToday: 2, revenue: 220, lastSync: 'Live' },
      { id: 'invoicing', name: 'Invoicing', status: 'active', ordersToday: 1, revenue: 140, lastSync: 'Live' },
      { id: 'virtual_terminal', name: 'Virtual Terminal', status: 'active', ordersToday: 1, revenue: 60, lastSync: 'Live' },
    ],
    fulfillment: [
      { id: 'f1', orderId: '#1042', customerName: 'Alex T.', items: 'Custom 16×20 print', mode: 'shipping', deadline: 'Ship today', status: 'overdue', channel: 'Payment Link' },
      { id: 'f2', orderId: '#1043', customerName: 'Maria S.', items: '8×10 Mini Set ×3', mode: 'shipping', deadline: 'Ship by tomorrow', status: 'preparing', channel: 'Invoice' },
    ],
    eod: { yesterdayTotal: 344, weekTotal: 1820, weekVsLastWeek: 18, topProductYesterday: '16×20 Custom Print', ordersProcessed: 4, avgOrderValue: 105 },
    payout: {
      nextPayoutAmount: 335,
      nextPayoutGross: 344,
      nextPayoutFees: 9,
      nextPayoutDate: 'Tomorrow, Apr 12',
      nextPayoutDaysAway: 1,
      pendingBalance: 420,
      availableBalance: 0,
      lastPayoutAmount: 298,
      lastPayoutDate: 'Apr 10',
      payoutFrequency: 'daily',
      instantPayoutAvailable: false,
      instantPayoutFeeRate: 0.015,
      settlement: {
        period: 'Last 2 days',
        startingBalance: 0,
        cardPayments: 650,
        cashPayments: 0,
        refunds: 0,
        feeRateLabel: '2.6%',
        processingFees: 17,
        deposited: 298,
        pending: 335,
      },
    },
    disputes: { openCount: 0, totalAtRisk: 0, items: [] },
    inStore: null,
  },

  'grower-retail': {
    sales: {
      todayTotal: 847,
      runRate: 900,
      pctOfRunRate: 94,
      trend: 'down',
      trendPct: 6,
      transactionCount: 23,
      byChannel: [
        { label: 'In-Store', amount: 512, color: '#0ea5e9' },
        { label: 'Online Store', amount: 218, color: '#38bdf8' },
        { label: 'Etsy', amount: 84, color: '#7dd3fc' },
        { label: 'Amazon', amount: 33, color: '#bae6fd' },
      ],
    },
    actions: [
      { id: 'a1', type: 'order', urgency: 'critical', title: '2 orders pending fulfillment', subtitle: 'Oldest: 26 hours ago · Etsy order', age: '26h', actionLabel: 'View orders', channel: 'Etsy', flow: 'order-detail' },
      { id: 'a2', type: 'alert', urgency: 'high', title: 'Brass Door Hook — 0 units, still live on Amazon', subtitle: 'Remove listing to prevent oversell', age: '2h', actionLabel: 'Delist now', channel: 'Amazon', flow: 'stock-alert' },
      { id: 'a3', type: 'sync_error', urgency: 'normal', title: 'Etsy sync delayed — 3h since last update', subtitle: 'Inventory counts may be stale', age: '3h', actionLabel: 'Fix sync', channel: 'Etsy', flow: 'channel-fix' },
      // Inventory Agent — listing pause + reorder for Brass Door Hook
      { id: 'a-inv-1', type: 'alert', urgency: 'critical', agentId: 'inventory', agentName: 'Low-stock reorder', title: 'Brass Door Hook at 0 · Amazon + Online Store pauses drafted', subtitle: '24-unit reorder also staged · approve both', age: '6 min ago', actionLabel: 'Review →', channel: 'Amazon', flow: 'stock-alert' },
      // Fulfillment Agent — Etsy refresh ticket (order-flow concern, not stock)
      { id: 'a-agent-1', type: 'fulfillment', urgency: 'normal', agentId: 'fulfillment', agentName: 'Order fulfillment', title: 'Etsy refresh ticket drafted', subtitle: 'Sync 3h stale · ticket staged for submission', age: '22 min ago', actionLabel: 'Review →' },
    ],
    stock: [
      { id: 's1', name: 'Brass Door Hook', sku: 'HDW-BRH-M', unitsLeft: 0, daysOfStock: 0, dailyVelocity: 4.2, listedOnline: true, channels: ['Amazon', 'Online Store'], status: 'critical' },
      { id: 's2', name: 'Leather Key Tray', sku: 'ACC-KTR-S', unitsLeft: 3, daysOfStock: 2, dailyVelocity: 1.5, listedOnline: true, channels: ['Etsy', 'Online Store'], status: 'warning' },
      { id: 's3', name: 'Woven Basket Set', sku: 'HOM-WBS-L', unitsLeft: 6, daysOfStock: 4, dailyVelocity: 1.4, listedOnline: true, channels: ['Online Store'], status: 'warning' },
    ],
    topMovers: [
      { rank: 1, name: 'Brass Door Hook', unitsSold: 12, revenue: 324, trend: 'up', inPersonUnits: 7, onlineUnits: 5 },
      { rank: 2, name: 'Marble Coaster Set', unitsSold: 8, revenue: 216, trend: 'up', inPersonUnits: 5, onlineUnits: 3 },
      { rank: 3, name: 'Leather Key Tray', unitsSold: 5, revenue: 175, trend: 'flat', inPersonUnits: 2, onlineUnits: 3 },
    ],
    channels: [
      { id: 'in_person', name: 'In-Store', status: 'active', ordersToday: 14, revenue: 512, lastSync: 'Live' },
      { id: 'online', name: 'Online Store', status: 'active', ordersToday: 6, revenue: 218, lastSync: '4 min ago' },
      { id: 'etsy', name: 'Etsy', status: 'error', ordersToday: 3, revenue: 84, lastSync: '3h ago', errorMessage: 'Sync timeout — inventory counts may be stale' },
      { id: 'amazon', name: 'Amazon', status: 'active', ordersToday: 1, revenue: 33, lastSync: '12 min ago' },
    ],
    fulfillment: [
      { id: 'f1', orderId: '#ETY-2281', customerName: 'Jordan L.', items: 'Brass Door Hook ×2', mode: 'shipping', deadline: 'Ship today', status: 'overdue', channel: 'Etsy' },
      { id: 'f2', orderId: '#ETY-2274', customerName: 'Casey M.', items: 'Leather Key Tray', mode: 'shipping', deadline: 'Ship by tomorrow', status: 'new', channel: 'Etsy' },
      { id: 'f3', orderId: '#WEB-0819', customerName: 'Sam R.', items: 'Woven Basket Set', mode: 'pickup', deadline: 'Pickup today 5pm', status: 'ready', channel: 'Online Store' },
    ],
    eod: { yesterdayTotal: 902, weekTotal: 4820, weekVsLastWeek: -3, topProductYesterday: 'Brass Door Hook', ordersProcessed: 23, avgOrderValue: 36 },
    payout: {
      nextPayoutAmount: 878,
      nextPayoutGross: 902,
      nextPayoutFees: 24,
      nextPayoutDate: 'Tomorrow, Apr 12',
      nextPayoutDaysAway: 1,
      pendingBalance: 847,
      availableBalance: 0,
      lastPayoutAmount: 861,
      lastPayoutDate: 'Apr 10',
      payoutFrequency: 'daily',
      instantPayoutAvailable: false,
      instantPayoutFeeRate: 0.015,
      settlement: {
        period: 'Last 2 days',
        startingBalance: 0,
        cardPayments: 1755,
        cashPayments: 96,
        refunds: 0,
        feeRateLabel: '2.7%',
        processingFees: 47,
        deposited: 861,
        pending: 847,
      },
    },
    disputes: {
      openCount: 1,
      totalAtRisk: 54,
      items: [
        { id: 'd1', orderId: '#WEB-0601', amount: 54, reason: 'Item not as described', network: 'visa', respondByDate: 'Apr 22', daysToRespond: 11, status: 'action_needed' },
      ],
    },
    inStore: {
      avgTicket: 37.20,
      avgTicketVsBaseline: -4,
      transactionsLastHour: 5,
      peakWindow: '12pm – 2pm',
      peakWindowLabel: "Today's busy window",
      topItem: 'Brass Door Hook',
      topItemUnits: 7,
    },
  },

  'operator-fb': {
    sales: {
      todayTotal: 2340,
      runRate: 2100,
      pctOfRunRate: 111,
      trend: 'up',
      trendPct: 18,
      transactionCount: 67,
      byChannel: [
        { label: 'In-Store', amount: 1540, color: '#f59e0b' },
        { label: 'Online Orders', amount: 620, color: '#fbbf24' },
        { label: 'Phone', amount: 180, color: '#fde68a' },
      ],
    },
    actions: [
      { id: 'a1', type: 'order', urgency: 'high', title: '4 orders in queue · 2 due in 30 min', subtitle: 'Online pickup orders — customers waiting', age: '22 min', actionLabel: 'View queue', channel: 'Online', flow: 'order-detail' },
      { id: 'a2', type: 'alert', urgency: 'critical', title: "Pulled Pork — 86'd · still on online menu", subtitle: 'Remove to stop new orders coming in', age: '14 min', actionLabel: 'Remove item', flow: 'stock-alert' },
    ],
    stock: [
      { id: 's1', name: 'Pulled Pork', sku: 'ENT-PPK', unitsLeft: 0, daysOfStock: 0, dailyVelocity: 8.0, listedOnline: true, channels: ['Online Ordering'], status: 'critical' },
      { id: 's2', name: 'Brisket Plate', sku: 'ENT-BRS', unitsLeft: 4, daysOfStock: 0, dailyVelocity: 6.2, listedOnline: true, channels: ['Online Ordering', 'In-Store'], status: 'warning' },
    ],
    topMovers: [
      { rank: 1, name: 'Brisket Plate', unitsSold: 24, revenue: 576, trend: 'up', inPersonUnits: 18, onlineUnits: 6 },
      { rank: 2, name: 'Family Pack', unitsSold: 12, revenue: 540, trend: 'up', inPersonUnits: 7, onlineUnits: 5 },
      { rank: 3, name: 'Sides Combo', unitsSold: 31, revenue: 310, trend: 'flat', inPersonUnits: 25, onlineUnits: 6 },
    ],
    channels: [
      { id: 'in_person', name: 'In-Store', status: 'active', ordersToday: 48, revenue: 1540, lastSync: 'Live' },
      { id: 'online', name: 'Online Ordering', status: 'active', ordersToday: 16, revenue: 620, lastSync: '1 min ago' },
      { id: 'phone', name: 'Phone Orders', status: 'active', ordersToday: 3, revenue: 180, lastSync: 'Manual' },
    ],
    fulfillment: [
      { id: 'f1', orderId: '#ONL-0441', customerName: 'David K.', items: 'Brisket Plate, Sides Combo', mode: 'pickup', deadline: 'Pickup 12:30pm', status: 'overdue', channel: 'Online' },
      { id: 'f2', orderId: '#ONL-0442', customerName: 'Priya S.', items: 'Family Pack', mode: 'pickup', deadline: 'Pickup 12:45pm', status: 'preparing', channel: 'Online' },
      { id: 'f3', orderId: '#ONL-0443', customerName: 'Tom H.', items: '2× Brisket Plate', mode: 'delivery', deadline: 'Deliver by 1:15pm', status: 'new', channel: 'Online' },
    ],
    eod: { yesterdayTotal: 1980, weekTotal: 11200, weekVsLastWeek: 14, topProductYesterday: 'Brisket Plate', ordersProcessed: 67, avgOrderValue: 34 },
    payout: {
      nextPayoutAmount: 1929,
      nextPayoutGross: 1980,
      nextPayoutFees: 51,
      nextPayoutDate: 'Tomorrow, Apr 12',
      nextPayoutDaysAway: 1,
      pendingBalance: 2340,
      availableBalance: 0,
      lastPayoutAmount: 1842,
      lastPayoutDate: 'Apr 10',
      payoutFrequency: 'daily',
      instantPayoutAvailable: true,
      instantPayoutFeeRate: 0.015,
      settlement: {
        period: 'Last 2 days',
        startingBalance: 0,
        cardPayments: 3872,
        cashPayments: 480,
        refunds: 0,
        feeRateLabel: '2.6%',
        processingFees: 101,
        deposited: 1842,
        pending: 1929,
      },
    },
    disputes: {
      openCount: 1,
      totalAtRisk: 89,
      items: [
        { id: 'd1', orderId: '#ONL-0388', amount: 89, reason: 'Did not receive order', network: 'mastercard', respondByDate: 'Apr 18', daysToRespond: 7, status: 'action_needed' },
      ],
    },
    inStore: {
      avgTicket: 23.40,
      avgTicketVsBaseline: 12,
      transactionsLastHour: 9,
      peakWindow: '12pm – 1:30pm',
      peakWindowLabel: "Lunch rush window",
      topItem: 'Brisket Plate',
      topItemUnits: 18,
    },
  },

  'power-retail': {
    sales: {
      todayTotal: 5820,
      runRate: 5400,
      pctOfRunRate: 107,
      trend: 'up',
      trendPct: 9,
      transactionCount: 118,
      byChannel: [
        { label: 'In-Store', amount: 2840, color: '#10b981' },
        { label: 'Online', amount: 1620, color: '#34d399' },
        { label: 'Amazon', amount: 840, color: '#6ee7b7' },
        { label: 'Etsy', amount: 380, color: '#a7f3d0' },
        { label: 'Other', amount: 140, color: '#d1fae5' },
      ],
    },
    actions: [
      { id: 'a1', type: 'order', urgency: 'critical', title: '7 orders pending · 3 past SLA', subtitle: 'Oldest Walmart order: 31 hours ago', age: '31h', actionLabel: 'View all orders', channel: 'Walmart', flow: 'order-detail' },
      { id: 'a2', type: 'alert', urgency: 'critical', title: '5 SKUs at 0 stock with active listings', subtitle: 'Oversell risk across 3 channels', age: 'Now', actionLabel: 'Review SKUs', flow: 'stock-alert' },
      { id: 'a3', type: 'payment', urgency: 'high', title: 'Dispute opened — $127.50', subtitle: 'Amazon order #AMZ-8812 · 6 days to respond', age: '4h', actionLabel: 'Respond', channel: 'Amazon' },
      // Agent-prepared: labels ready, 2 margin decisions needed
      { id: 'a-agent-1', type: 'fulfillment', urgency: 'high', agentId: 'fulfillment', agentName: 'Order fulfillment', title: 'Labels ready for 11 orders · 2 decisions needed', subtitle: '#4822 margin trade-off · #4827 no profitable route', age: '2 min ago', actionLabel: 'Review →' },
    ],
    stock: [
      { id: 's1', name: 'Walnut Cutting Board L', sku: 'KIT-WCB-L', unitsLeft: 0, daysOfStock: 0, dailyVelocity: 5.4, listedOnline: true, channels: ['Amazon', 'Online', 'Etsy'], status: 'critical' },
      { id: 's2', name: 'Ceramic Mug Set', sku: 'HOM-CMS-4', unitsLeft: 2, daysOfStock: 1, dailyVelocity: 2.1, listedOnline: true, channels: ['Amazon', 'Online'], status: 'critical' },
      { id: 's3', name: 'Linen Napkin Set', sku: 'TBL-LNS-6', unitsLeft: 5, daysOfStock: 3, dailyVelocity: 1.8, listedOnline: true, channels: ['Online', 'Etsy'], status: 'warning' },
      { id: 's4', name: 'Bamboo Utensil Set', sku: 'KIT-BUS-M', unitsLeft: 8, daysOfStock: 4, dailyVelocity: 2.0, listedOnline: true, channels: ['Amazon'], status: 'warning' },
    ],
    topMovers: [
      { rank: 1, name: 'Walnut Cutting Board L', unitsSold: 28, revenue: 1260, trend: 'up', inPersonUnits: 12, onlineUnits: 16 },
      { rank: 2, name: 'Cast Iron Skillet', unitsSold: 22, revenue: 990, trend: 'up', inPersonUnits: 14, onlineUnits: 8 },
      { rank: 3, name: 'Spice Rack Bundle', unitsSold: 19, revenue: 760, trend: 'flat', inPersonUnits: 8, onlineUnits: 11 },
      { rank: 4, name: 'Linen Apron', unitsSold: 17, revenue: 595, trend: 'down', inPersonUnits: 10, onlineUnits: 7 },
      { rank: 5, name: 'Ceramic Mug Set', unitsSold: 14, revenue: 490, trend: 'up', inPersonUnits: 5, onlineUnits: 9 },
    ],
    channels: [
      { id: 'in_person', name: 'In-Store', status: 'active', ordersToday: 62, revenue: 2840, lastSync: 'Live' },
      { id: 'online', name: 'Online Store', status: 'active', ordersToday: 32, revenue: 1620, lastSync: '2 min ago' },
      { id: 'amazon', name: 'Amazon', status: 'active', ordersToday: 18, revenue: 840, lastSync: '8 min ago' },
      { id: 'etsy', name: 'Etsy', status: 'active', ordersToday: 11, revenue: 380, lastSync: '6 min ago' },
      { id: 'walmart', name: 'Walmart', status: 'error', ordersToday: 3, revenue: 140, lastSync: '2h ago', errorMessage: 'API rate limit — orders may be delayed' },
    ],
    fulfillment: [
      { id: 'f1', orderId: '#WMT-5501', customerName: 'Rachel B.', items: 'Cast Iron Skillet', mode: 'shipping', deadline: 'Ship today — OVERDUE', status: 'overdue', channel: 'Walmart' },
      { id: 'f2', orderId: '#WMT-5498', customerName: 'Mike J.', items: 'Walnut Cutting Board L', mode: 'shipping', deadline: 'Ship today — OVERDUE', status: 'overdue', channel: 'Walmart' },
      { id: 'f3', orderId: '#AMZ-9104', customerName: 'Lisa T.', items: 'Ceramic Mug Set ×2', mode: 'shipping', deadline: 'Ship by 3pm', status: 'preparing', channel: 'Amazon' },
    ],
    eod: { yesterdayTotal: 5340, weekTotal: 29800, weekVsLastWeek: 11, topProductYesterday: 'Walnut Cutting Board L', ordersProcessed: 118, avgOrderValue: 49 },
    payout: {
      nextPayoutAmount: 5212,
      nextPayoutGross: 5340,
      nextPayoutFees: 128,
      nextPayoutDate: 'Today',
      nextPayoutDaysAway: 0,
      pendingBalance: 5820,
      availableBalance: 5212,
      lastPayoutAmount: 4985,
      lastPayoutDate: 'Apr 10',
      payoutFrequency: 'daily',
      instantPayoutAvailable: true,
      instantPayoutFeeRate: 0.01,
      settlement: {
        period: 'Last 2 days',
        startingBalance: 0,
        cardPayments: 10448,
        cashPayments: 0,
        refunds: 0,
        feeRateLabel: '2.4%',
        processingFees: 251,
        deposited: 4985,
        pending: 5212,
      },
    },
    disputes: {
      openCount: 2,
      totalAtRisk: 253,
      items: [
        { id: 'd1', orderId: '#AMZ-8812', amount: 127.50, reason: 'Item not received', network: 'visa', respondByDate: 'Apr 15', daysToRespond: 4, status: 'action_needed' },
        { id: 'd2', orderId: '#ETY-2180', amount: 125.50, reason: 'Significantly not as described', network: 'mastercard', respondByDate: 'Apr 28', daysToRespond: 17, status: 'under_review' },
      ],
    },
    inStore: {
      avgTicket: 45.10,
      avgTicketVsBaseline: 6,
      transactionsLastHour: 12,
      peakWindow: '11am – 2pm',
      peakWindowLabel: "Today's busy window",
      topItem: 'Walnut Cutting Board L',
      topItemUnits: 12,
    },
  },
}

export function getMockData(merchantId: string): MockData {
  return MOCK_BY_MERCHANT[merchantId] ?? MOCK_BY_MERCHANT['grower-retail']
}

// ── Agent activity data — per merchant ───────────────────────────────────
// Used by the AgentActivity card in the card dashboard.
// 'done' = agent acted autonomously (show undo window)
// 'needs-review' = agent prepared something, merchant decides

// AgentActivity shows ONLY completed autonomous actions (done + undo available).
// "needs-review" items belong in ActionRequired as agent-attributed rows — not here.
// This avoids duplication: ActionRequired = pending decisions, AgentActivity = logged completions.
const AGENT_ACTIVITY: Record<string, AgentActivityItem[]> = {
  'power-retail': [
    { id: 'aa1', agentId: 'fulfillment',        agentName: 'Order fulfillment',        action: 'Shipped 11 orders',                                          detail: '#4821 #4823 #4826 and 8 more · all labels submitted',                                 status: 'done', undoMinutesLeft: 47,        age: '12 min ago' },
    { id: 'aa2', agentId: 'inventory',          agentName: 'Low-stock reorder',        action: 'Paused 3 zero-stock listings',                               detail: 'Walnut Cutting Board, Ceramic Mug Set, Leather Weekender Bag · all channels',        status: 'done', undoMinutesLeft: 52,        age: '8 min ago'  },
    { id: 'aa3', agentId: 'availability-sync',  agentName: 'Channel availability sync', action: 'Paused Leather Weekender Bag on Etsy and Amazon',            detail: 'Stock at 0 · both listings paused to prevent oversell',                              status: 'done', undoMinutesLeft: 45,        age: '6 min ago'  },
    { id: 'aa4', agentId: 'eod-recap',          agentName: 'End-of-day recap',          action: 'Today closed at $5,340 — down 8% vs last Tuesday',           detail: '114 orders · Etsy lagged · 3 items still need attention',                            status: 'done', undoMinutesLeft: undefined, age: '2 hr ago'   },
    { id: 'aa5', agentId: 'chargeback',         agentName: 'Chargeback alert',          action: 'Flagged Visa dispute — $420 · 3 days to respond',            detail: 'INV-4821 · item not received · Visa rules require response by Thursday',              status: 'needs-review', undoMinutesLeft: undefined, age: '1 hr ago'   },
    { id: 'aa6', agentId: 'thank-you',          agentName: 'Personalized thank-you',    action: 'Sent thank-you to 4 customers',                              detail: 'Referenced specific items · all delivered · avg open rate 68%',                      status: 'done', undoMinutesLeft: undefined, age: '3 hr ago'   },
  ],
  'grower-retail': [
    { id: 'aa1', agentId: 'fulfillment', agentName: 'Order fulfillment', action: 'Paused Brass Door Hook on Amazon', detail: 'Stock at 0 · listing paused to prevent oversell', status: 'done', undoMinutesLeft: 38, age: '22 min ago' },
    { id: 'aa2', agentId: 'inventory',   agentName: 'Low-stock reorder',   action: 'Paused Brass Door Hook on Online Store', detail: 'Stock at 0 · second channel listing paused', status: 'done', undoMinutesLeft: 38, age: '22 min ago' },
  ],
  'services-grower': [
    { id: 'aa1', agentId: 'ar', agentName: 'Invoice follow-up', action: 'Drafted follow-up for Maple & Stone Media', detail: '$1,200 · 8 days overdue · follow-up message staged', status: 'done', undoMinutesLeft: 55, age: '5 min ago' },
  ],
  // operator-fb, remote-maker, starter-retail: no autonomous completions yet (all in ask-me-first mode)
}

export function getAgentActivity(merchantId: string): AgentActivityItem[] {
  return AGENT_ACTIVITY[merchantId] ?? []
}
