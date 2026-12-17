// Agent overrides — augment existing FeedItems rather than duplicating them.
//
// Instead of adding new feed items, getAgentOverrides() returns a map of
// existing item IDs → partial FeedItem patches. The briefing feed merges
// these onto the original items. One item, one row, agent attribution shown inline.
//
// Only items that don't have a natural existing counterpart get added as new items.

import type { FeedItem } from './briefing-fixtures'

export type PersonaId = 'devon' | 'rosa' | 'marcus' | 'taylor' | 'jamie' | 'jordan'
export type TimeState = 'am' | 'pm' | 'eve'

// Patch type — fields to merge onto an existing FeedItem
type FeedItemPatch = Partial<FeedItem>

// ── DEVON ─────────────────────────────────────────────────────────────────

const DEVON_OVERRIDES: Record<TimeState, Map<string, FeedItemPatch>> = {
  am: new Map([
    ['devon-am-overnight', {
      agentId: 'fulfillment', agentName: 'Order fulfillment',
      alerts: [
        { icon: '✓', text: '11 labels prepared · Rec: USPS Priority ($12.40)', variant: 'green' },
        { icon: '⚠️', text: '#4822 James Park — customer chose Priority Express, loses $5.50. Switch to Ground Advantage → $7.20 margin', variant: 'yellow' },
        { icon: '🔴', text: '#4827 Ana Reyes — no profitable option. Rec: offer store pickup (4 mi away)', variant: 'red' },
        { icon: '💡', text: '4/5 batches approved · 1 more to unlock Notify mode', variant: 'dim' },
      ],
      action: { label: 'Review labels →', variant: 'green' },
    }],
  ]),
  pm: new Map([
    ['devon-pm-today', {
      agentId: 'fulfillment', agentName: 'Order fulfillment',
      // Keep existing metric/detail, just add agent context
      alerts: [
        { icon: '✓', text: '7 labels submitted since this morning', variant: 'green' },
        { icon: '⚠️', text: '1 order still needs a margin decision', variant: 'yellow' },
      ],
      action: { label: 'Review pending →', variant: 'green' },
    }],
  ]),
  eve: new Map([
    ['devon-eve-total', {
      agentId: 'fulfillment', agentName: 'Order fulfillment',
      alerts: [
        { icon: '✓', text: '17 orders shipped today by agent', variant: 'green' },
        { icon: '📋', text: '2 flagged for tomorrow · labels staged', variant: 'dim' },
        { icon: '🧠', text: 'Learned: hold orders over $500 for manual review', variant: 'dim' },
      ],
    }],
  ]),
}

// ── ROSA ──────────────────────────────────────────────────────────────────

const ROSA_OVERRIDES: Record<TimeState, Map<string, FeedItemPatch>> = {
  am: new Map([
    ['rosa-am-menu', {
      agentId: 'fulfillment', agentName: 'Order fulfillment',
      alerts: [
        { icon: '🔴', text: "Pulled Pork still live on UberEats — 86'd yesterday", variant: 'red' },
        { icon: '📋', text: 'Removal draft queued · approve to submit', variant: 'dim' },
        { icon: '🧠', text: "Learned: check 86'd items every morning", variant: 'dim' },
      ],
      action: { label: 'Approve removal →', variant: 'red' },
    }],
  ]),
  pm: new Map([
    ['rosa-pm-queue', {
      agentId: 'fulfillment', agentName: 'Order fulfillment',
      alerts: [
        { icon: '✓', text: '6 orders processed · no anomalies', variant: 'green' },
      ],
    }],
  ]),
  eve: new Map([
    ['rosa-eve-prep', {
      agentId: 'fulfillment', agentName: 'Order fulfillment',
      alerts: [
        { icon: '📋', text: "Tomorrow's prep checklist drafted · update specials + restock", variant: 'dim' },
      ],
      action: { label: 'Review draft →', variant: 'blue' },
    }],
  ]),
}

// ── MARCUS ────────────────────────────────────────────────────────────────
// Multi-agent collision resolution:
// Inventory Agent owns marcus-am-issues (stock/listing risk)
// Fulfillment Agent owns marcus-pm-fulfillment (order processing) + marcus-eve-open (ticket)

const MARCUS_OVERRIDES: Record<TimeState, Map<string, FeedItemPatch>> = {
  am: new Map([
    ['marcus-am-issues', {
      agentId: 'inventory', agentName: 'Low-stock reorder',
      alerts: [
        { icon: '🔴', text: 'Brass Door Hook at 0 · live on Amazon + Online Store — 2 listing pauses drafted', variant: 'red' },
        { icon: '⚠️', text: 'Etsy sync stale — 6 hours behind · channel pause may be needed', variant: 'yellow' },
        { icon: '📦', text: 'Reorder 24 units (box qty) staged · Leather Key Tray (3 units) also flagged', variant: 'dim' },
        { icon: '🧠', text: 'Learned: always reorder Brass Door Hook in 24-unit box quantities', variant: 'dim' },
      ],
      action: { label: 'Review pauses + reorder →', variant: 'red' },
    }],
  ]),
  pm: new Map([
    ['marcus-pm-fulfillment', {
      agentId: 'fulfillment', agentName: 'Order fulfillment',
      alerts: [
        { icon: '✓', text: '7 orders shipped · SLA warning cleared · Rec: USPS Ground $8.45', variant: 'green' },
      ],
    }],
  ]),
  eve: new Map([
    ['marcus-eve-open', {
      agentId: 'fulfillment', agentName: 'Order fulfillment',
      alerts: [
        { icon: '🔄', text: 'Etsy sync ticket drafted · ready to submit', variant: 'yellow' },
        { icon: '📦', text: '3 reorder drafts staged — Brass Door Hook, Key Tray, Basket Set', variant: 'dim' },
      ],
      action: { label: 'Review drafts →', variant: 'blue' },
    }],
  ]),
}

// ── TAYLOR ────────────────────────────────────────────────────────────────

const TAYLOR_OVERRIDES: Record<TimeState, Map<string, FeedItemPatch>> = {
  am: new Map([
    ['taylor-am-invoices', {
      agentId: 'ar', agentName: 'Invoice follow-up',
      alerts: [
        { icon: '🔴', text: 'Riverside Café · $240 · 5 days overdue · follow-up draft ready', variant: 'red' },
        { icon: '💡', text: "After 3 approved actions, I'll draft follow-ups automatically", variant: 'dim' },
      ],
      action: { label: 'Send draft →', variant: 'red' },
    }],
  ]),
  pm: new Map([
    ['taylor-pm-jobs', {
      agentId: 'ar', agentName: 'Invoice follow-up',
      alerts: [
        { icon: '⚠️', text: 'Blue Bottle Coffee due today · $280 · reminder draft ready', variant: 'yellow' },
      ],
      action: { label: 'Send reminder →', variant: 'red' },
    }],
  ]),
  eve: new Map([
    ['taylor-eve-cash', {
      agentId: 'ar', agentName: 'Invoice follow-up',
      alerts: [
        { icon: '📋', text: '$680 open · Monday batch reminder drafted', variant: 'dim' },
      ],
      action: { label: 'Review batch →', variant: 'blue' },
    }],
  ]),
}

// ── JAMIE ─────────────────────────────────────────────────────────────────

const JAMIE_OVERRIDES: Record<TimeState, Map<string, FeedItemPatch>> = {
  am: new Map([
    ['jamie-am-stock', {
      agentId: 'inventory', agentName: 'Low-stock reorder',
      alerts: [
        { icon: '🔴', text: 'Lavender Candle — 1 unit · selling 3/day · out by noon', variant: 'red' },
        { icon: '📋', text: 'Reorder draft ready · approve to submit', variant: 'dim' },
        { icon: '💡', text: "After 3 approved actions, I'll learn your reorder preferences", variant: 'dim' },
      ],
      action: { label: 'Approve reorder →', variant: 'red' },
    }],
  ]),
  pm: new Map([
    ['jamie-pm-today', {
      agentId: 'inventory', agentName: 'Low-stock reorder',
      alerts: [
        { icon: '🔴', text: 'Lavender sold out 1 PM · Cedar Soy at 2 units', variant: 'red' },
        { icon: '📋', text: 'Reorder drafts ready for both', variant: 'dim' },
      ],
      action: { label: 'Review reorders →', variant: 'red' },
    }],
  ]),
  eve: new Map([
    ['jamie-eve-before', {
      agentId: 'inventory', agentName: 'Low-stock reorder',
      alerts: [
        { icon: '📋', text: '2 reorder drafts staged for tomorrow', variant: 'dim' },
      ],
      action: { label: 'Review →', variant: 'blue' },
    }],
  ]),
}

// ── JORDAN ────────────────────────────────────────────────────────────────

const JORDAN_OVERRIDES: Record<TimeState, Map<string, FeedItemPatch>> = {
  am: new Map([
    ['jordan-am-invoices', {
      agentId: 'ar', agentName: 'Invoice follow-up',
      alerts: [
        { icon: '🔴', text: 'Maple & Stone Media · $1,200 · 8 days overdue · follow-up drafted', variant: 'red' },
        { icon: '⚠️', text: 'Thornfield Events · $840 · due tomorrow · reminder drafted', variant: 'yellow' },
        { icon: '💡', text: 'After 3 approved actions, I\'ll draft follow-ups automatically', variant: 'dim' },
      ],
      action: { label: 'Send drafts →', variant: 'red' },
    }],
  ]),
  pm: new Map([
    ['jordan-pm-active', {
      agentId: 'ar', agentName: 'Invoice follow-up',
      alerts: [
        { icon: '📋', text: '$4,800 in open invoices · batch Monday reminder staged', variant: 'dim' },
      ],
      action: { label: 'Review batch →', variant: 'blue' },
    }],
  ]),
  eve: new Map([
    ['jordan-eve-cash', {
      agentId: 'ar', agentName: 'Invoice follow-up',
      alerts: [
        { icon: '📋', text: 'Week summary: $1,200 collected · $4,800 still outstanding', variant: 'dim' },
        { icon: '💡', text: 'Maple & Stone now 8 days overdue · escalation draft ready', variant: 'yellow' },
      ],
      action: { label: 'Review escalation →', variant: 'red' },
    }],
  ]),
}

// ── Lookup ────────────────────────────────────────────────────────────────

const ALL_OVERRIDES: Record<PersonaId, Record<TimeState, Map<string, FeedItemPatch>>> = {
  devon:  DEVON_OVERRIDES,
  rosa:   ROSA_OVERRIDES,
  marcus: MARCUS_OVERRIDES,
  taylor: TAYLOR_OVERRIDES,
  jamie:  JAMIE_OVERRIDES,
  jordan: JORDAN_OVERRIDES,
}

/** Returns a map of itemId → patch to merge onto existing FeedItems */
export function getAgentOverrides(personaId: PersonaId, timeState: TimeState): Map<string, FeedItemPatch> {
  return ALL_OVERRIDES[personaId]?.[timeState] ?? new Map()
}

// Agent icon/color helpers for right panel trust status module
export const AGENT_ICON: Record<string, string> = {
  fulfillment:             '🚚', inventory: '📦', content: '✏️', ar: '📋', support: '💬',
  'availability-sync':     '🔄',
  'eod-recap':             '📊',
  'payment-link-followup': '💳',
  'chargeback':            '🛡️',
  'review-monitoring':     '⭐',
  'thank-you':             '💌',
  'win-back':              '🎯',
}
export const AGENT_LABEL_COLOR: Record<string, string> = {
  fulfillment:             'text-amber-700',
  inventory:               'text-indigo-700',
  content:                 'text-teal-700',
  ar:                      'text-blue-700',
  support:                 'text-green-700',
  'availability-sync':     'text-cyan-700',
  'eod-recap':             'text-violet-700',
  'payment-link-followup': 'text-emerald-700',
  'chargeback':            'text-rose-700',
  'review-monitoring':     'text-yellow-700',
  'thank-you':             'text-pink-700',
  'win-back':              'text-orange-700',
}

// Trust state per persona — what trust level each agent is at
export interface AgentTrustState {
  agentId: string
  agentName: string
  batches: number   // out of 5 to unlock Notify
  level: 'ask' | 'notify' | 'auto'
}

const TRUST_STATE: Record<PersonaId, AgentTrustState[]> = {
  devon:  [
    { agentId: 'fulfillment',       agentName: 'Order fulfillment',        batches: 4, level: 'ask' },
    { agentId: 'inventory',         agentName: 'Low-stock reorder',        batches: 2, level: 'ask' },
    { agentId: 'availability-sync', agentName: 'Channel availability sync', batches: 0, level: 'ask' },
  ],
  rosa:   [
    { agentId: 'inventory', agentName: 'Low-stock reorder', batches: 1, level: 'ask' },
  ],
  marcus: [
    { agentId: 'fulfillment', agentName: 'Order fulfillment', batches: 2, level: 'ask' },
    { agentId: 'inventory',   agentName: 'Low-stock reorder',   batches: 2, level: 'ask' },
  ],
  taylor: [{ agentId: 'ar', agentName: 'Invoice follow-up', batches: 0, level: 'ask' }],
  jamie:  [{ agentId: 'inventory', agentName: 'Low-stock reorder', batches: 0, level: 'ask' }],
  jordan: [{ agentId: 'ar', agentName: 'Invoice follow-up', batches: 0, level: 'ask' }],
}

export function getAgentTrustState(personaId: PersonaId): AgentTrustState[] {
  return TRUST_STATE[personaId] ?? []
}
