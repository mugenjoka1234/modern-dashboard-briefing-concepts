export type PersonaId = 'devon' | 'rosa' | 'marcus' | 'taylor' | 'jamie' | 'jordan'
export type TimeState = 'am' | 'pm' | 'eve'
export type AccentVariant = 'am' | 'pm' | 'eve' | 'alert' | 'warn' | 'ok' | 'dim'
export type MetricColor = 'white' | 'green' | 'red' | 'yellow' | 'purple' | 'muted'
export type MetricSize = 'lg' | 'md' | 'sm'
export type AlertVariant = 'red' | 'yellow' | 'green' | 'dim'
export type ActionVariant = 'red' | 'blue' | 'green'

export interface StatItem { value: string; label: string }
export interface AlertRow { icon: string; text: string; variant: AlertVariant }
export interface FeedAction { label: string; variant: ActionVariant }

export interface FeedItem {
  id: string
  accent: AccentVariant
  category: string
  metric?: string
  metricSize?: MetricSize
  metricColor?: MetricColor
  detail?: string
  stats?: StatItem[]
  alerts?: AlertRow[]
  action?: FeedAction
  pinnable: boolean
  // Optional agent attribution — renders a subtle badge on the category line
  agentId?: string
  agentName?: string
}

export interface BriefingFixture {
  personaId: PersonaId
  timeState: TimeState
  time: string
  storeName: string
  syncLine: string
  homeCount: number
  items: FeedItem[]
}

// ── DEVON ──────────────────────────────────────────────────────────────────
const devonAm: BriefingFixture = {
  personaId: 'devon', timeState: 'am', time: '6:30 AM',
  storeName: 'Devon · Park Street Goods', syncLine: '812 SKUs · 5 channels · last synced 6:30 AM',
  homeCount: 3,
  items: [
    { id: 'devon-am-overnight', accent: 'am', category: 'Overnight', metric: '14 orders', metricSize: 'lg', metricColor: 'white', detail: '$1,240 revenue', stats: [{ value: '2', label: 'Amazon' }, { value: '1', label: 'eBay' }, { value: '11', label: 'Web' }], pinnable: true },
    { id: 'devon-am-issues', accent: 'alert', category: 'Issues', alerts: [{ icon: '🔴', text: '3 orders past SLA from yesterday', variant: 'red' }, { icon: '⚠️', text: 'Walmart API down since 11 PM', variant: 'yellow' }], action: { label: 'Resolve before opening →', variant: 'red' }, pinnable: true },
    { id: 'devon-am-stock', accent: 'warn', category: 'Stock', metric: '5 SKUs at 0 · live on channels', metricSize: 'sm', metricColor: 'yellow', detail: 'Leather Weekender Bag on 3 channels', action: { label: 'Fix listings →', variant: 'red' }, pinnable: true },
  ],
}

const devonPm: BriefingFixture = {
  personaId: 'devon', timeState: 'pm', time: '1:15 PM',
  storeName: 'Devon · Park Street Goods', syncLine: '118 transactions today · last synced 1:15 PM',
  homeCount: 3,
  items: [
    { id: 'devon-pm-today', accent: 'ok', category: 'Today', metric: '$2,840', metricSize: 'lg', metricColor: 'green', detail: 'Pacing ~$5,200 · on track', stats: [{ value: '67', label: 'Orders' }, { value: '$42', label: 'Avg' }, { value: '+6%', label: 'vs avg' }], pinnable: true },
    { id: 'devon-pm-issues', accent: 'warn', category: 'Issues', alerts: [{ icon: '✅', text: 'Walmart API restored 9:14 AM', variant: 'green' }, { icon: '🔴', text: 'New oversell — Weekender Bag on Etsy', variant: 'red' }], action: { label: 'Fix now →', variant: 'red' }, pinnable: false },
    { id: 'devon-pm-channels', accent: 'pm', category: 'Channels', alerts: [{ icon: '📈', text: 'Online store +32% · peak window', variant: 'green' }, { icon: '📦', text: 'Amazon normal · Etsy slow', variant: 'dim' }], pinnable: true },
  ],
}

const devonEve: BriefingFixture = {
  personaId: 'devon', timeState: 'eve', time: '7:15 PM',
  storeName: 'Devon · Park Street Goods', syncLine: 'Day complete · 114 orders · 5 channels',
  homeCount: 3,
  items: [
    { id: 'devon-eve-total', accent: 'eve', category: "Today's Total", metric: '$5,340', metricSize: 'lg', metricColor: 'purple', detail: 'vs $5,820 yesterday · −8%', stats: [{ value: '114', label: 'Orders' }, { value: '$47', label: 'Avg' }, { value: '$2,847', label: 'Payout' }], pinnable: true },
    { id: 'devon-eve-open', accent: 'alert', category: 'Still Open', alerts: [{ icon: '📦', text: '3 orders pending fulfillment', variant: 'red' }, { icon: '⚠️', text: 'Weekender Bag oversold · 2 channels', variant: 'yellow' }], action: { label: 'Review before tomorrow →', variant: 'blue' }, pinnable: true },
    { id: 'devon-eve-reorder', accent: 'dim', category: 'Reorder', metric: '7 SKUs below threshold', metricSize: 'sm', metricColor: 'muted', detail: 'Denim Jacket: 2 left · selling 8/day', action: { label: 'Review list →', variant: 'green' }, pinnable: false },
  ],
}

// ── ROSA ───────────────────────────────────────────────────────────────────
const rosaAm: BriefingFixture = {
  personaId: 'rosa', timeState: 'am', time: '8:45 AM',
  storeName: "Rosa · Rosa's Kitchen", syncLine: '64 menu items · 3 channels · last synced 8:45 AM',
  homeCount: 2,
  items: [
    { id: 'rosa-am-preorders', accent: 'ok', category: 'Pre-orders', metric: '4 queued', metricSize: 'lg', metricColor: 'green', detail: '2 pickup · 2 delivery · first due 11:30 AM', pinnable: true },
    { id: 'rosa-am-menu', accent: 'alert', category: 'Menu', alerts: [{ icon: '🔴', text: "Pulled Pork still live — 86'd yesterday", variant: 'red' }], action: { label: 'Remove from online menu →', variant: 'red' }, pinnable: false },
    { id: 'rosa-am-readiness', accent: 'dim', category: 'Readiness', detail: '$340 in drawer · 3 of 4 staff in', pinnable: false },
  ],
}

const rosaPm: BriefingFixture = {
  personaId: 'rosa', timeState: 'pm', time: '12:30 PM',
  storeName: "Rosa · Rosa's Kitchen", syncLine: 'Lunch rush active · 67 transactions',
  homeCount: 2,
  items: [
    { id: 'rosa-pm-queue', accent: 'alert', category: 'Queue', metric: '6 orders', metricSize: 'lg', metricColor: 'red', detail: '2 due in under 10 min', action: { label: 'View queue →', variant: 'red' }, pinnable: true },
    { id: 'rosa-pm-revenue', accent: 'ok', category: 'Lunch Revenue', metric: '$1,240', metricSize: 'lg', metricColor: 'green', detail: '↑ 18% vs last Friday · 67 transactions', pinnable: true },
  ],
}

const rosaEve: BriefingFixture = {
  personaId: 'rosa', timeState: 'eve', time: '8:30 PM',
  storeName: "Rosa · Rosa's Kitchen", syncLine: 'Service closed · 67 transactions',
  homeCount: 2,
  items: [
    { id: 'rosa-eve-total', accent: 'eve', category: "Today's Total", metric: '$2,340', metricSize: 'lg', metricColor: 'purple', detail: '↑ 18% vs last Friday · avg ticket $23.40', stats: [{ value: '67', label: 'Transactions' }, { value: '+12%', label: 'vs avg' }], pinnable: true },
    { id: 'rosa-eve-prep', accent: 'warn', category: "Tomorrow's Prep", alerts: [{ icon: '📋', text: 'Update specials on online menu', variant: 'yellow' }, { icon: '🥩', text: 'Restock pulled pork — sold out 1 PM', variant: 'yellow' }], pinnable: false },
  ],
}

// ── MARCUS ─────────────────────────────────────────────────────────────────
const marcusAm: BriefingFixture = {
  personaId: 'marcus', timeState: 'am', time: '7:00 AM',
  storeName: 'Marcus · Webb Supply Co.', syncLine: '142 SKUs · 4 channels · last synced 7:00 AM',
  homeCount: 2,
  items: [
    { id: 'marcus-am-issues', accent: 'alert', category: 'Channel Issues', alerts: [{ icon: '⚠️', text: 'Etsy sync stale — 6 hours behind', variant: 'yellow' }, { icon: '🔴', text: 'Brass Door Hook at 0 · live on Amazon', variant: 'red' }], action: { label: 'Fix before orders come in →', variant: 'red' }, pinnable: true },
    { id: 'marcus-am-yesterday', accent: 'dim', category: 'Yesterday', metric: '$847', metricSize: 'lg', metricColor: 'muted', detail: '23 orders · ↓6% vs run rate', pinnable: false },
  ],
}

const marcusPm: BriefingFixture = {
  personaId: 'marcus', timeState: 'pm', time: '2:00 PM',
  storeName: 'Marcus · Webb Supply Co.', syncLine: '14 orders today · last synced 2:00 PM',
  homeCount: 2,
  items: [
    { id: 'marcus-pm-today', accent: 'ok', category: 'Today', metric: '$530', metricSize: 'lg', metricColor: 'green', detail: 'On pace for ~$900 · 14 orders', pinnable: true },
    { id: 'marcus-pm-fulfillment', accent: 'warn', category: 'Fulfillment', alerts: [{ icon: '⏱', text: '1 order approaching SLA cutoff', variant: 'yellow' }], action: { label: 'Ship now →', variant: 'red' }, pinnable: false },
  ],
}

const marcusEve: BriefingFixture = {
  personaId: 'marcus', timeState: 'eve', time: '6:00 PM',
  storeName: 'Marcus · Webb Supply Co.', syncLine: 'Day complete · 25 orders',
  homeCount: 2,
  items: [
    { id: 'marcus-eve-total', accent: 'eve', category: "Today's Total", metric: '$912', metricSize: 'lg', metricColor: 'purple', detail: '↑ 8% vs run rate · 25 orders', pinnable: true },
    { id: 'marcus-eve-open', accent: 'warn', category: 'Still Open', alerts: [{ icon: '🔄', text: 'Etsy sync still needs manual refresh', variant: 'yellow' }, { icon: '📦', text: '3 low-stock items to reorder', variant: 'dim' }], pinnable: true },
  ],
}

// ── TAYLOR ─────────────────────────────────────────────────────────────────
const taylorAm: BriefingFixture = {
  personaId: 'taylor', timeState: 'am', time: '9:00 AM',
  storeName: 'Taylor · Kim Custom Prints', syncLine: '18 SKUs · invoicing + payment links',
  homeCount: 2,
  items: [
    { id: 'taylor-am-invoices', accent: 'alert', category: 'Invoices', metric: '3 unpaid · $680', metricSize: 'md', metricColor: 'red', detail: 'Riverside Café overdue 5 days', action: { label: 'Send reminder →', variant: 'red' }, pinnable: true },
    { id: 'taylor-am-inquiries', accent: 'ok', category: 'Inquiries', metric: '2 new Instagram DMs', metricSize: 'sm', metricColor: 'green', detail: 'Potential $340 order · respond to convert', pinnable: false },
  ],
}

const taylorPm: BriefingFixture = {
  personaId: 'taylor', timeState: 'pm', time: '1:00 PM',
  storeName: 'Taylor · Kim Custom Prints', syncLine: '4 transactions today',
  homeCount: 2,
  items: [
    { id: 'taylor-pm-jobs', accent: 'warn', category: 'In Progress', alerts: [{ icon: '🎨', text: '2 custom jobs due this week', variant: 'yellow' }], action: { label: 'View jobs →', variant: 'blue' }, pinnable: true },
    { id: 'taylor-pm-today', accent: 'ok', category: 'Today', metric: '$420', metricSize: 'lg', metricColor: 'green', detail: '4 transactions · avg $105', pinnable: false },
  ],
}

const taylorEve: BriefingFixture = {
  personaId: 'taylor', timeState: 'eve', time: '6:30 PM',
  storeName: 'Taylor · Kim Custom Prints', syncLine: 'Day complete · 4 transactions',
  homeCount: 2,
  items: [
    { id: 'taylor-eve-cash', accent: 'eve', category: 'Cash Position', metric: '$420 in · $680 out', metricSize: 'md', metricColor: 'purple', detail: 'Riverside Café — 6 days overdue', action: { label: 'Final reminder →', variant: 'red' }, pinnable: true },
    { id: 'taylor-eve-payout', accent: 'dim', category: 'Payout', detail: '$420 depositing Monday · weekly schedule', pinnable: false },
  ],
}

// ── JAMIE ──────────────────────────────────────────────────────────────────
const jamieAm: BriefingFixture = {
  personaId: 'jamie', timeState: 'am', time: '9:30 AM',
  storeName: "Jamie · Jamie's Candle Co.", syncLine: '28 SKUs · in-store only · last synced 9:30 AM',
  homeCount: 1,
  items: [
    { id: 'jamie-am-stock', accent: 'alert', category: 'Stock Risk', metric: 'Lavender Candle — 1 left', metricSize: 'sm', metricColor: 'red', detail: 'Selling 3/day · sell out before noon', action: { label: 'Reorder now →', variant: 'red' }, pinnable: true },
    { id: 'jamie-am-runrate', accent: 'ok', category: 'Run Rate', metric: '$284', metricSize: 'lg', metricColor: 'green', detail: 'Yesterday · on pace for $1,400/wk', pinnable: false },
  ],
}

const jamiePm: BriefingFixture = {
  personaId: 'jamie', timeState: 'pm', time: '2:00 PM',
  storeName: "Jamie · Jamie's Candle Co.", syncLine: '7 sales today',
  homeCount: 1,
  items: [
    { id: 'jamie-pm-today', accent: 'ok', category: 'Today', metric: '$196', metricSize: 'lg', metricColor: 'green', detail: '7 sales · best afternoon this month', pinnable: true },
    { id: 'jamie-pm-payout', accent: 'dim', category: 'Payout', detail: '$284 deposits Monday · on time', pinnable: false },
  ],
}

const jamieEve: BriefingFixture = {
  personaId: 'jamie', timeState: 'eve', time: '7:00 PM',
  storeName: "Jamie · Jamie's Candle Co.", syncLine: 'Day complete · 11 transactions',
  homeCount: 1,
  items: [
    { id: 'jamie-eve-total', accent: 'eve', category: "Today's Total", metric: '$312', metricSize: 'lg', metricColor: 'purple', detail: 'Best day this week · 11 transactions', pinnable: true },
    { id: 'jamie-eve-before', accent: 'warn', category: 'Before Tomorrow', alerts: [{ icon: '🕯️', text: 'Lavender sold out at 1 PM · ~$60 lost', variant: 'yellow' }], action: { label: 'Reorder tonight →', variant: 'red' }, pinnable: false },
  ],
}

// ── JORDAN ─────────────────────────────────────────────────────────────────
const jordanAm: BriefingFixture = {
  personaId: 'jordan', timeState: 'am', time: '9:00 AM',
  storeName: 'Jordan · Reyes Creative Studio', syncLine: 'Invoice-first · 6 open invoices · $4,800 outstanding',
  homeCount: 2,
  items: [
    { id: 'jordan-am-invoices', accent: 'alert', category: 'Invoices', metric: '$4,800 outstanding', metricSize: 'lg', metricColor: 'red', detail: '6 invoices open · oldest 8 days', alerts: [{ icon: '🔴', text: 'Maple & Stone Media · $1,200 · 8 days overdue', variant: 'red' }, { icon: '⚠️', text: 'Thornfield Events · $840 · due tomorrow', variant: 'yellow' }], action: { label: 'Send reminders →', variant: 'red' }, pinnable: true },
    { id: 'jordan-am-pipeline', accent: 'ok', category: 'Pipeline', metric: '2 new inquiries', metricSize: 'md', metricColor: 'green', detail: 'Brand video + event photography · potential $3,200', action: { label: 'Respond to convert →', variant: 'blue' }, pinnable: false },
  ],
}

const jordanPm: BriefingFixture = {
  personaId: 'jordan', timeState: 'pm', time: '1:00 PM',
  storeName: 'Jordan · Reyes Creative Studio', syncLine: '2 transactions today',
  homeCount: 2,
  items: [
    { id: 'jordan-pm-active', accent: 'ok', category: 'Today', metric: '$420', metricSize: 'lg', metricColor: 'green', detail: '2 transactions · Headshot Session + Payment Link', pinnable: true },
    { id: 'jordan-pm-jobs', accent: 'warn', category: 'In Progress', alerts: [{ icon: '🎬', text: 'Thornfield Events edit due Friday', variant: 'yellow' }, { icon: '📸', text: 'Aldercroft Studio shoot tomorrow 10 AM', variant: 'dim' }], pinnable: false },
  ],
}

const jordanEve: BriefingFixture = {
  personaId: 'jordan', timeState: 'eve', time: '6:00 PM',
  storeName: 'Jordan · Reyes Creative Studio', syncLine: 'Day complete · 2 transactions',
  homeCount: 2,
  items: [
    { id: 'jordan-eve-cash', accent: 'eve', category: 'Cash Position', metric: '$420 in · $4,800 out', metricSize: 'md', metricColor: 'purple', detail: 'Maple & Stone still 8 days outstanding', action: { label: 'Send final reminder →', variant: 'red' }, pinnable: true },
    { id: 'jordan-eve-payout', accent: 'dim', category: 'Payout', detail: '$420 depositing Monday · $4,800 pending collection', pinnable: false },
  ],
}

export const ALL_FIXTURES: BriefingFixture[] = [
  devonAm, devonPm, devonEve,
  rosaAm, rosaPm, rosaEve,
  marcusAm, marcusPm, marcusEve,
  taylorAm, taylorPm, taylorEve,
  jamieAm, jamiePm, jamieEve,
  jordanAm, jordanPm, jordanEve,
]

export function getFixture(personaId: PersonaId, timeState: TimeState): BriefingFixture {
  const fixture = ALL_FIXTURES.find(f => f.personaId === personaId && f.timeState === timeState)
  if (!fixture) throw new Error(`No fixture for ${personaId}/${timeState}`)
  return fixture
}
