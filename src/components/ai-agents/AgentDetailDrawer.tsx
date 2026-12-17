import { useState } from 'react'
import type { AgentType } from './AgentCard'

interface AgentDetailDrawerProps {
  agentId: string
  agentName: string
  agentType: AgentType
  autonomy: 'ask' | 'notify' | 'auto'
  onClose: () => void
  onUpdateAutonomy: (level: string) => void
}

type DetailTab = 'performance' | 'expand' | 'instructions' | 'runs'

// ── Run history types and data ───────────────────────────────────────────────

interface RunRecord {
  id: string
  runNumber: number
  timestamp: string
  trigger: string
  summary: string
  detail: string
  valueInvolved?: string
  status: 'completed' | 'pending' | 'overridden' | 'skipped'
  undoWindowMinutes?: number   // minutes remaining in undo window; undefined = closed
  undoScope?: string
}

const RUN_HISTORY: Record<string, RunRecord[]> = {
  fulfillment: [
    { id: 'r1', runNumber: 47, timestamp: 'Today at 2:14 PM', trigger: 'New order placed', summary: 'Shipped order #4821 via USPS Priority', detail: '#4821 · Jordan L. · Brass Door Hook ×2 · $12.40 label', valueInvolved: '$12.40', status: 'completed', undoWindowMinutes: 43, undoScope: 'Cancels the USPS label. Order #4821 returns to Pending.' },
    { id: 'r2', runNumber: 46, timestamp: 'Today at 11:05 AM', trigger: 'New order placed', summary: 'Flagged order #4819 — no profitable carrier option', detail: '#4819 · Casey M. · Woven Basket Set · express shipping loses $8.40', status: 'pending' },
    { id: 'r3', runNumber: 45, timestamp: 'Yesterday at 3:44 PM', trigger: 'New order placed', summary: 'Shipped 6 orders via USPS Ground Advantage', detail: 'Orders #4810–4815 · avg label $8.20 · all tracking active', valueInvolved: '$49.20', status: 'completed' },
    { id: 'r4', runNumber: 44, timestamp: 'Yesterday at 10:12 AM', trigger: 'New order placed', summary: 'Switched order #4808 to UPS Ground — saved $5.50', detail: '#4808 · Sam R. · Leather Key Tray · you approved the switch', valueInvolved: '-$5.50', status: 'overridden' },
  ],
  inventory: [
    { id: 'r1', runNumber: 23, timestamp: 'Today at 1:00 PM', trigger: 'Stock below threshold', summary: 'Flagged Lavender Candle at 1 unit — out by tonight', detail: 'Selling 3/day · reorder draft ready for your approval', status: 'pending' },
    { id: 'r2', runNumber: 22, timestamp: 'Yesterday at 9:00 AM', trigger: 'Scheduled weekly batch', summary: 'Reorder review: 4 SKUs below 7-day threshold', detail: 'Cedar Soy (2 units), Eucalyptus Set (3), Rose Melt (4), Vanilla Wax (5)', status: 'completed' },
    { id: 'r3', runNumber: 21, timestamp: 'Apr 23 at 2:15 PM', trigger: 'Stock below threshold', summary: 'Drafted reorder — 24 units Cedar Soy Candle', detail: 'Bloom Supply · $180 PO · approved by you same day', valueInvolved: '$180.00', status: 'overridden' },
  ],
  content: [
    { id: 'r1', runNumber: 12, timestamp: 'Today at 10:30 AM', trigger: 'On request', summary: 'Drafted Instagram post for Summer Sale', detail: 'Caption + 3 image suggestions · approved and copied', status: 'completed', undoWindowMinutes: 0 },
    { id: 'r2', runNumber: 11, timestamp: 'Yesterday at 2:00 PM', trigger: 'On request', summary: 'Wrote 3 product descriptions for new arrivals', detail: 'Marble Coaster Set · Walnut Tray · Brass Hook · all approved', status: 'completed' },
  ],
  ar: [
    { id: 'r1', runNumber: 8, timestamp: 'Today at 9:15 AM', trigger: 'Invoice overdue 3+ days', summary: 'Drafted follow-up for Riverside Café — INV-041 $240', detail: '6 days overdue · draft in your approval queue', valueInvolved: '$240.00', status: 'pending' },
    { id: 'r2', runNumber: 7, timestamp: 'Yesterday at 9:00 AM', trigger: 'Invoice overdue 3+ days', summary: 'Sent reminder to Blue Bottle Coffee — INV-038 $280', detail: 'Approved and sent by you · payment received same day', valueInvolved: '$280.00', status: 'overridden' },
  ],
  support: [
    { id: 'r1', runNumber: 31, timestamp: 'Today at 11:20 AM', trigger: 'New support message', summary: 'Drafted reply to order status question from Alex P.', detail: 'Order #4811 · tracking link included · pending your approval', status: 'pending' },
    { id: 'r2', runNumber: 30, timestamp: 'Today at 9:05 AM', trigger: 'New support message', summary: 'Replied to 3 "where is my order" questions', detail: 'Orders #4805, #4806, #4809 · all approved · tracking active', status: 'completed' },
  ],
}

// ── Static agent-type rules ─────────────────────────────────────────────────

const AGENT_RULES: Record<AgentType, string[]> = {
  fulfillment: [
    'Use USPS Priority for orders under $75',
    'Flag any order where margin drops below 15%',
    'Hold orders over $500 for manual review',
  ],
  inventory: [
    'Alert when stock drops below 3 units',
    'Pause online listings when stock hits 0',
    'Draft reorder when 5 days of stock remain',
  ],
  content: [
    'Always show draft before posting',
    'Use brand voice: friendly, concise',
    'Never post promotional copy on Sundays',
  ],
  ar: [
    'Send first follow-up at 3 days overdue',
    'Escalate to phone reminder at 7 days',
    'Batch Monday morning reminders together',
  ],
  support: [
    'Always confirm order status from source',
    'Escalate refund requests over $200',
    'Use polite, empathetic tone in replies',
  ],
  'availability-sync': [
    'Sync all channels within 5 minutes of an availability change',
    'Flag any channel where the sync update failed',
    'Never modify in-store availability — only online channels',
  ],
  'eod-recap': [
    'Send recap at configured close time each day',
    'Compare revenue against 7-day rolling average',
    'Always include unresolved action items in the summary',
  ],
  'payment-link-followup': [
    'Follow up after 4 hours if link opened but not completed',
    'Only send one follow-up per link',
    'Never follow up on links over $10,000 — flag to me instead',
  ],
  'chargeback': [
    'Surface all disputes within 2 hours of notification',
    'Flag any dispute with deadline within 48 hours',
    'Never submit a response without my approval',
  ],
  'review-monitoring': [
    'Draft responses within 4 hours of a new review',
    'Flag 1-star and 2-star reviews as high priority',
    'Keep responses under 150 words',
  ],
  'thank-you': [
    'Send thank-you within 24 hours of fulfillment',
    'Reference the specific item the customer bought',
    'Never send a second thank-you to the same customer',
  ],
  'win-back': [
    'Target customers with no purchase in 60 days',
    'Exclude customers who unsubscribed from marketing',
    'Maximum one win-back message per customer per quarter',
  ],
}

const AGENT_LEARNED: Record<AgentType, string> = {
  fulfillment:             'Learned: switch to UPS Ground when USPS is over $14 for heavy items',
  inventory:               'Learned: Lavender Candle sells 3/day on weekends — adjust threshold',
  content:                 'Learned: posts with product photos get 2× engagement',
  ar:                      'Learned: Blue Bottle Coffee always pays on Fridays — skip Monday reminder',
  support:                 'Learned: most returns are size issues — proactively mention exchange option',
  'availability-sync':     'Learned: DoorDash requires a 5-minute delay before listing changes take effect',
  'eod-recap':             'Learned: Saturdays consistently run 20% above weekday average — flag earlier',
  'payment-link-followup': 'Learned: links sent on Fridays have higher completion rate when followed up Monday morning',
  'chargeback':            'Learned: Visa disputes arrive in batches on Tuesdays — check early in the week',
  'review-monitoring':     'Learned: 5-star reviews with photos get better engagement when responded to within 2 hours',
  'thank-you':             'Learned: thank-you messages sent within 4 hours of fulfillment have 2× open rate',
  'win-back':              'Learned: 45-day lapsed customers respond better than 90-day — adjust window for this store',
}

const AGENT_SUGGESTED: Record<AgentType, string> = {
  fulfillment:             'Suggestion: flag orders with 2-day shipping selected but 3-day processing time',
  inventory:               'Suggestion: watch Eucalyptus Set — trending up 40% this week',
  content:                 'Suggestion: draft Mother\'s Day campaign 10 days before the date',
  ar:                      'Suggestion: send batch reminder every Monday at 8 AM to all open invoices',
  support:                 'Suggestion: auto-reply to "where is my order" with live tracking link',
  'availability-sync':     'Suggestion: add Walmart to your sync channels — currently not covered',
  'eod-recap':             'Suggestion: include weekly goal pacing in Friday recaps',
  'payment-link-followup': 'Suggestion: shorten follow-up window to 2 hours for links over $500',
  'chargeback':            'Suggestion: Mastercard dispute window closes in 3 days — INV-4821 needs a response',
  'review-monitoring':     'Suggestion: you have 4 unanswered 4-star reviews on Etsy from last week',
  'thank-you':             'Suggestion: add a discount code to thank-you messages for orders over $100',
  'win-back':              'Suggestion: 23 customers crossed the 60-day lapse threshold this week',
}

const AGENT_ACTIONS: Record<AgentType, { summary: string; status: 'approved' | 'modified' | 'flagged'; age: string }[]> = {
  fulfillment: [
    { summary: 'Prepared 6 USPS labels for Tuesday batch', status: 'approved', age: 'Today' },
    { summary: 'Flagged order #4827 — no profitable carrier option', status: 'flagged', age: 'Today' },
    { summary: 'Switched #4822 to Ground Advantage — saved $5.50', status: 'modified', age: 'Tue' },
    { summary: 'Shipped 11 orders overnight batch', status: 'approved', age: 'Mon' },
  ],
  inventory: [
    { summary: 'Flagged Lavender Candle at 1 unit — out by noon', status: 'flagged', age: 'Today' },
    { summary: 'Drafted reorder: 24 units Cedar Soy Candle', status: 'approved', age: 'Today' },
    { summary: 'Paused Eucalyptus Set listing on Etsy — 0 stock', status: 'approved', age: 'Tue' },
    { summary: 'Updated threshold for Vanilla Wax Melt to 5 units', status: 'modified', age: 'Mon' },
  ],
  content: [
    { summary: 'Drafted Instagram post for Summer Sale', status: 'approved', age: 'Today' },
    { summary: 'Wrote 3 product descriptions for new arrivals', status: 'approved', age: 'Tue' },
    { summary: 'Revised promo copy — changed CTA to "Shop Now"', status: 'modified', age: 'Mon' },
    { summary: 'Drafted email for abandoned cart recovery', status: 'approved', age: 'Mon' },
  ],
  ar: [
    { summary: 'Sent follow-up to Riverside Café — INV-041 $240', status: 'approved', age: 'Today' },
    { summary: 'Flagged Blue Bottle Coffee — due today, $280', status: 'flagged', age: 'Today' },
    { summary: 'Drafted batch Monday reminder — 3 open invoices', status: 'approved', age: 'Tue' },
    { summary: 'Sent polite escalation to Stonewall — 8 days overdue', status: 'modified', age: 'Mon' },
  ],
  support: [
    { summary: 'Replied to 4 "where is my order" questions', status: 'approved', age: 'Today' },
    { summary: 'Initiated return for order #3821 — approved', status: 'approved', age: 'Tue' },
    { summary: 'Escalated refund request #3790 — $340 over threshold', status: 'flagged', age: 'Mon' },
    { summary: 'Replied to 7 FAQ messages about shipping times', status: 'approved', age: 'Mon' },
  ],
  'availability-sync': [
    { summary: 'Paused Leather Weekender Bag on Etsy and Amazon', status: 'approved', age: 'Today' },
    { summary: 'Flagged UberEats sync failure — item still showing available', status: 'flagged', age: 'Today' },
    { summary: 'Synced 3 items marked unavailable across all channels', status: 'approved', age: 'Tue' },
  ],
  'eod-recap': [
    { summary: 'Today closed at $5,340 — down 8% vs last Tuesday', status: 'approved', age: 'Today' },
    { summary: 'Yesterday recap: $4,820 — above 7-day avg by 12%', status: 'approved', age: 'Yesterday' },
    { summary: 'Weekly recap: best Tuesday in 6 weeks · 3 items need reorder', status: 'approved', age: 'Mon' },
  ],
  'payment-link-followup': [
    { summary: 'Drafted follow-up for Martinez Consulting — $1,200 link unopened 4h', status: 'flagged', age: 'Today' },
    { summary: 'Sent follow-up to Blue Nile Events — link completed 2h later', status: 'approved', age: 'Tue' },
  ],
  'chargeback': [
    { summary: 'Flagged Visa dispute — INV-4821 · $420 · 3 days to respond', status: 'flagged', age: 'Today' },
    { summary: 'Drafted response for Mastercard dispute — INV-4803 · $180', status: 'approved', age: 'Tue' },
  ],
  'review-monitoring': [
    { summary: 'Drafted response to 5-star Etsy review from Jordan L.', status: 'approved', age: 'Today' },
    { summary: 'Flagged 1-star review on Google — needs personal response', status: 'flagged', age: 'Today' },
  ],
  'thank-you': [
    { summary: 'Sent thank-you to Casey M. — Marble Coaster Set order', status: 'approved', age: 'Today' },
    { summary: 'Drafted thank-you for Sam R. — Woven Basket Set · pending approval', status: 'flagged', age: 'Today' },
  ],
  'win-back': [
    { summary: 'Drafted win-back for 8 customers — 60+ days lapsed', status: 'approved', age: 'Today' },
    { summary: 'Flagged Alex P. — 3 purchases, 75 days lapsed · high value', status: 'flagged', age: 'Tue' },
  ],
}

const EXPAND_OPTIONS: Record<AgentType, { label: string; desc: string; locked: boolean }[]> = {
  fulfillment: [
    { label: 'Auto-submit labels without review', desc: 'Labels submit directly when under threshold.', locked: false },
    { label: 'Run & notify — carrier selection', desc: 'Task picks carrier and tells you after.', locked: false },
    { label: 'Run automatically — ship without approval', desc: 'Requires 10 approved runs.', locked: true },
  ],
  inventory: [
    { label: 'Auto-submit reorder drafts', desc: 'Reorders submit when stock hits threshold.', locked: false },
    { label: 'Automatically pause out-of-stock listings', desc: 'No approval needed for pausing.', locked: false },
    { label: 'Auto-submit purchase orders', desc: 'Requires 10 approved batches.', locked: true },
  ],
  content: [
    { label: 'Post approved drafts automatically', desc: 'Posts go live after a 1-hour review window.', locked: false },
    { label: 'Schedule posts without review', desc: 'Agent schedules using your brand calendar.', locked: false },
    { label: 'Run automatically — post without approval', desc: 'Requires 10 approved runs.', locked: true },
  ],
  ar: [
    { label: 'Auto-send first follow-up at 3 days', desc: 'Reminder sends without approval.', locked: false },
    { label: 'Batch Monday morning reminders', desc: 'Agent batches and sends each Monday.', locked: false },
    { label: 'Run automatically — all collections', desc: 'Requires 10 approved runs.', locked: true },
  ],
  support: [
    { label: 'Auto-reply to "where is my order"', desc: 'Sends live tracking link automatically.', locked: false },
    { label: 'Initiate returns under $50 without review', desc: 'Small returns process automatically.', locked: false },
    { label: 'Run automatically — all support tickets', desc: 'Requires 10 approved runs.', locked: true },
  ],
  'availability-sync': [
    { label: 'Auto-sync without review', desc: 'Pushes availability changes to all channels immediately.', locked: false },
    { label: 'Auto-retry failed syncs once', desc: 'Retries a failed channel update automatically.', locked: false },
    { label: 'Run automatically — all channels', desc: 'Requires 10 approved runs.', locked: true },
  ],
  'eod-recap': [
    { label: 'Include week-over-week comparison', desc: 'Adds prior week same-day comparison to every recap.', locked: false },
    { label: 'Flag days below 80% of weekly goal pace', desc: 'Highlights underperforming days in recap.', locked: false },
    { label: 'Auto-send to team email', desc: 'Requires 10 approved runs.', locked: true },
  ],
  'payment-link-followup': [
    { label: 'Shorten follow-up window to 2 hours', desc: 'Follow up sooner for higher-intent links.', locked: false },
    { label: 'Auto-send follow-up without review', desc: 'Sends without your approval for links under $500.', locked: false },
    { label: 'Run automatically — all links', desc: 'Requires 10 approved runs.', locked: true },
  ],
  'chargeback': [
    { label: 'Auto-flag disputes within 24h of notification', desc: 'Surfaces disputes faster for time-sensitive cases.', locked: false },
    { label: 'Draft evidence package automatically', desc: 'Prepares order details, tracking, and comms for your review.', locked: false },
    { label: 'Run automatically — all disputes', desc: 'Requires 10 approved runs.', locked: true },
  ],
  'review-monitoring': [
    { label: 'Auto-respond to 5-star reviews', desc: 'Sends approved response template without review.', locked: false },
    { label: 'Flag reviews with specific keywords', desc: 'Surfaces reviews mentioning shipping, quality, or returns.', locked: false },
    { label: 'Run automatically — all reviews', desc: 'Requires 10 approved runs.', locked: true },
  ],
  'thank-you': [
    { label: 'Auto-send for orders under $50', desc: 'Thank-you sends automatically for small orders.', locked: false },
    { label: 'Include discount code for repeat customers', desc: 'Adds a 10% code for customers on their 3rd+ order.', locked: false },
    { label: 'Run automatically — all orders', desc: 'Requires 10 approved runs.', locked: true },
  ],
  'win-back': [
    { label: 'Adjust lapse window to 45 days', desc: 'Target customers who lapsed more recently.', locked: false },
    { label: 'Auto-send to low-value customers under $100 lifetime', desc: 'Sends without review for smaller-value customers.', locked: false },
    { label: 'Run automatically — all lapsed customers', desc: 'Requires 10 approved runs.', locked: true },
  ],
}

const AGENT_ICON: Record<AgentType, string> = {
  fulfillment:             '🚚',
  inventory:               '📦',
  content:                 '✏️',
  ar:                      '📋',
  support:                 '💬',
  'availability-sync':     '🔄',
  'eod-recap':             '📊',
  'payment-link-followup': '💳',
  'chargeback':            '🛡️',
  'review-monitoring':     '⭐',
  'thank-you':             '💌',
  'win-back':              '🎯',
}

const AGENT_COLORS: Record<AgentType, { text: string; bg: string }> = {
  fulfillment:             { text: 'text-amber-700',   bg: 'bg-amber-50'   },
  inventory:               { text: 'text-indigo-700',  bg: 'bg-indigo-50'  },
  content:                 { text: 'text-teal-700',    bg: 'bg-teal-50'    },
  ar:                      { text: 'text-blue-700',    bg: 'bg-blue-50'    },
  support:                 { text: 'text-green-700',   bg: 'bg-green-50'   },
  'availability-sync':     { text: 'text-cyan-700',    bg: 'bg-cyan-50'    },
  'eod-recap':             { text: 'text-violet-700',  bg: 'bg-violet-50'  },
  'payment-link-followup': { text: 'text-emerald-700', bg: 'bg-emerald-50' },
  'chargeback':            { text: 'text-rose-700',    bg: 'bg-rose-50'    },
  'review-monitoring':     { text: 'text-yellow-700',  bg: 'bg-yellow-50'  },
  'thank-you':             { text: 'text-pink-700',    bg: 'bg-pink-50'    },
  'win-back':              { text: 'text-orange-700',  bg: 'bg-orange-50'  },
}

const ACCENT_BAR: Record<AgentType, string> = {
  fulfillment:             'bg-amber-400',
  inventory:               'bg-indigo-400',
  content:                 'bg-teal-500',
  ar:                      'bg-blue-400',
  support:                 'bg-green-400',
  'availability-sync':     'bg-cyan-400',
  'eod-recap':             'bg-violet-400',
  'payment-link-followup': 'bg-emerald-400',
  'chargeback':            'bg-rose-400',
  'review-monitoring':     'bg-yellow-400',
  'thank-you':             'bg-pink-400',
  'win-back':              'bg-orange-400',
}

const AUTONOMY_FILL: Record<'ask' | 'notify' | 'auto', number> = { ask: 1, notify: 2, auto: 3 }
const AUTONOMY_ACTIVE: Record<'ask' | 'notify' | 'auto', string> = {
  ask: 'bg-amber-400',
  notify: 'bg-teal-500',
  auto: 'bg-green-500',
}

const STATUS_BORDER: Record<'approved' | 'modified' | 'flagged', string> = {
  approved: 'border-l-green-400',
  modified: 'border-l-amber-400',
  flagged:  'border-l-indigo-400',
}

const STATUS_BADGE: Record<'approved' | 'modified' | 'flagged', string> = {
  approved: 'bg-green-50 text-green-700 border-green-200',
  modified: 'bg-amber-50 text-amber-700 border-amber-200',
  flagged:  'bg-indigo-50 text-indigo-700 border-indigo-200',
}

// ── RunHistoryRow ────────────────────────────────────────────────────────────

function RunHistoryRow({ run }: { run: RunRecord }) {
  const statusConfig = {
    completed:  { bar: 'border-l-green-400',  badge: 'bg-green-50 text-green-700 border-green-200',    label: 'Completed'  },
    pending:    { bar: 'border-l-amber-400',   badge: 'bg-amber-50 text-amber-700 border-amber-200',    label: 'Needs approval' },
    overridden: { bar: 'border-l-blue-300',    badge: 'bg-blue-50 text-blue-700 border-blue-200',       label: 'You modified'   },
    skipped:    { bar: 'border-l-gray-300',    badge: 'bg-gray-50 text-gray-500 border-gray-200',       label: 'Skipped'    },
  }
  const cfg = statusConfig[run.status]
  const hasUndo = run.undoWindowMinutes && run.undoWindowMinutes > 0

  return (
    <div className={`pl-4 pr-4 py-3.5 border-l-4 ${cfg.bar} bg-white border border-gray-100 rounded-r-xl`}>
      {/* Top row: trigger chip + timestamp */}
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 uppercase tracking-wide">
          {run.trigger}
        </span>
        <span className="text-[10px] text-gray-400">{run.timestamp}</span>
        <span className="text-[10px] text-gray-300">· Run #{run.runNumber}</span>
      </div>

      {/* Summary + detail */}
      <p className="text-sm font-semibold text-gray-900 leading-snug mb-0.5">{run.summary}</p>
      <p className="text-xs text-gray-500 leading-snug mb-2">{run.detail}</p>

      {/* Footer: status badge + undo or value */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${cfg.badge}`}>
            {cfg.label}
          </span>
          {run.valueInvolved && (
            <span className="text-[10px] text-gray-400">{run.valueInvolved}</span>
          )}
        </div>

        {/* Undo or pending actions */}
        {run.status === 'pending' && (
          <button className="text-xs px-3 py-1.5 rounded-lg font-semibold bg-[#09757a] text-white hover:opacity-90 transition-all">
            Review →
          </button>
        )}
        {run.status === 'completed' && hasUndo && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full animate-pulse">
              Undo · {run.undoWindowMinutes}m left
            </span>
            <button
              className="text-xs px-2.5 py-1 rounded-lg border border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700 transition-all"
              title={run.undoScope}
            >
              Undo
            </button>
          </div>
        )}
        {run.status === 'completed' && !hasUndo && run.undoWindowMinutes === 0 && (
          <span className="text-[10px] text-gray-300">Window closed</span>
        )}
      </div>
    </div>
  )
}

// ── AgentDetailDrawer ────────────────────────────────────────────────────────

export default function AgentDetailDrawer({
  agentId: _agentId,
  agentName,
  agentType,
  autonomy,
  onClose,
  onUpdateAutonomy: _onUpdateAutonomy,
}: AgentDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('performance')
  const [newInstruction, setNewInstruction] = useState('')
  const [expandChecked, setExpandChecked] = useState<string[]>([])

  const colors = AGENT_COLORS[agentType]
  const fillCount = AUTONOMY_FILL[autonomy]
  const actions = AGENT_ACTIONS[agentType]
  const rules = AGENT_RULES[agentType]
  const expandOpts = EXPAND_OPTIONS[agentType]

  // Stat counts
  const approved = actions.filter(a => a.status === 'approved').length
  const modified = actions.filter(a => a.status === 'modified').length
  const flagged = actions.filter(a => a.status === 'flagged').length
  const total = actions.length

  const batchesApproved = approved + modified
  const toUnlock = Math.max(0, 5 - batchesApproved)

  function toggleExpand(label: string) {
    setExpandChecked(prev =>
      prev.includes(label) ? prev.filter(x => x !== label) : [...prev, label]
    )
  }

  const runs = RUN_HISTORY[agentType] ?? []

  const TABS: { id: DetailTab; label: string }[] = [
    { id: 'performance', label: 'Performance' },
    { id: 'expand',      label: 'Expand Scope' },
    { id: 'instructions', label: 'Instructions' },
    { id: 'runs',        label: 'Run history' },
  ]

  return (
    <div
      className="fixed inset-y-0 right-0 w-[480px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-\[100\]"
      role="dialog"
      aria-modal="true"
      aria-label={`${agentName} details`}
    >
      {/* Accent bar */}
      <div className={`h-1 w-full flex-none ${ACCENT_BAR[agentType]}`} />

      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex-none">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-none ${colors.bg}`}>
              {AGENT_ICON[agentType]}
            </div>
            <div>
              <h2 className={`text-base font-bold ${colors.text}`}>{agentName}</h2>
              <p className="text-xs text-gray-400">
                {{
                  fulfillment:             'Order management',
                  inventory:               'Inventory',
                  content:                 'Marketing & copy',
                  ar:                      'Invoice collections',
                  support:                 'Customer communications',
                  'availability-sync':     'Cross-channel sync',
                  'eod-recap':             'Daily summary',
                  'payment-link-followup': 'Sales conversion',
                  chargeback:              'Dispute management',
                  'review-monitoring':     'Reputation management',
                  'thank-you':             'Customer retention',
                  'win-back':              'Re-engagement',
                }[agentType] ?? 'Task settings'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Trust dial */}
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className={`w-6 h-2 rounded-sm transition-colors ${i < fillCount ? AUTONOMY_ACTIVE[autonomy] : 'bg-gray-200'}`}
                />
              ))}
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-gray-100 flex-none px-6">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`py-3 mr-6 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab.id
                ? 'text-[#09757a] border-[#09757a]'
                : 'text-gray-400 border-transparent hover:text-gray-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">

        {/* ── PERFORMANCE ── */}
        {activeTab === 'performance' && (
          <div className="px-6 py-5">
            {/* 2×2 stat grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { label: 'Actions This Week', value: total.toString(), sub: 'total' },
                { label: 'Approved',          value: approved.toString(), sub: 'no changes needed' },
                { label: 'Modified',          value: modified.toString(), sub: 'you adjusted' },
                { label: 'Flags Raised',      value: flagged.toString(), sub: 'needed attention' },
              ].map(stat => (
                <div key={stat.label} className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                  <p className="text-2xl font-bold text-gray-900 leading-none">{stat.value}</p>
                  <p className="text-xs font-semibold text-gray-600 mt-1">{stat.label}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{stat.sub}</p>
                </div>
              ))}
            </div>

            {/* Actions list */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                This Week's Actions
              </p>
              <div className="flex flex-col gap-2">
                {actions.map((action, i) => (
                  <div
                    key={i}
                    className={`pl-4 pr-4 py-3 border-l-4 ${STATUS_BORDER[action.status]} bg-white border border-gray-100 rounded-r-xl`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-gray-700 leading-snug flex-1">{action.summary}</p>
                      <div className="flex items-center gap-2 flex-none">
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border capitalize ${STATUS_BADGE[action.status]}`}>
                          {action.status}
                        </span>
                        <span className="text-[10px] text-gray-400">{action.age}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trust progression */}
            <div className="bg-teal-50 border border-teal-100 rounded-xl px-4 py-3">
              <p className="text-xs font-semibold text-teal-700">
                {batchesApproved}/5 runs approved
                {toUnlock > 0
                  ? ` · ${toUnlock} more to unlock Run & notify`
                  : ' · Run & notify unlocked!'}
              </p>
            </div>
          </div>
        )}

        {/* ── EXPAND SCOPE ── */}
        {activeTab === 'expand' && (
          <div className="px-6 py-5">
            <p className="text-sm text-gray-600 mb-5 leading-relaxed">
              Unlock additional behaviors for this task. Each expansion increases what it can do independently.
            </p>

            {/* Current autonomy display */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Approval settings
              </p>
              <div className="flex items-center gap-2">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className={`h-3 flex-1 rounded-md ${i < fillCount ? AUTONOMY_ACTIVE[autonomy] : 'bg-gray-200'}`}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-1.5">
                {['Approve', 'Run & notify', 'Auto'].map((label, i) => (
                  <span key={label} className={`text-[10px] font-medium ${i < fillCount ? 'text-gray-700' : 'text-gray-300'}`}>
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {/* Unlock options */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Unlock options
              </p>
              <div className="flex flex-col gap-3">
                {expandOpts.map(opt => (
                  <label
                    key={opt.label}
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                      opt.locked
                        ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                        : 'border-gray-200 bg-white cursor-pointer hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={expandChecked.includes(opt.label)}
                      onChange={() => { if (!opt.locked) toggleExpand(opt.label) }}
                      disabled={opt.locked}
                      className="w-4 h-4 rounded border-gray-300 accent-amber-500 flex-none mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${opt.locked ? 'text-gray-400' : 'text-gray-800'}`}>
                        {opt.label}
                        {opt.locked && <span className="ml-1.5 text-[10px]">🔒</span>}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {expandChecked.length > 0 && (
              <button className="w-full py-2.5 rounded-lg text-sm font-semibold bg-amber-500 text-white hover:bg-amber-600 transition-colors">
                Unlock selected →
              </button>
            )}
          </div>
        )}

        {/* ── RUN HISTORY ── */}
        {activeTab === 'runs' && (
          <div className="px-6 py-5">
            {/* Summary row */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {runs.length} run{runs.length !== 1 ? 's' : ''} recorded
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {runs.filter(r => r.undoWindowMinutes && r.undoWindowMinutes > 0).length > 0
                    ? `${runs.filter(r => r.undoWindowMinutes && r.undoWindowMinutes > 0).length} undo window${runs.filter(r => r.undoWindowMinutes && r.undoWindowMinutes > 0).length > 1 ? 's' : ''} still open`
                    : 'No active undo windows'}
                </p>
              </div>
              <div className="flex gap-1.5 text-[10px] font-semibold text-gray-400">
                <span className="px-2 py-1 bg-gray-100 rounded-lg">{runs.filter(r => r.status === 'completed').length} completed</span>
                <span className="px-2 py-1 bg-amber-50 text-amber-600 rounded-lg">{runs.filter(r => r.status === 'pending').length} pending</span>
              </div>
            </div>

            {/* Run records */}
            <div className="flex flex-col gap-2">
              {runs.map(run => (
                <RunHistoryRow key={run.id} run={run} />
              ))}
            </div>

            {runs.length === 0 && (
              <div className="text-center py-10 text-sm text-gray-400">
                No runs yet. This task will log every action here.
              </div>
            )}
          </div>
        )}

        {/* ── INSTRUCTIONS ── */}
        {activeTab === 'instructions' && (
          <div className="px-6 py-5">
            {/* Active rules */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Active rules
              </p>
              <ul className="flex flex-col gap-2">
                {rules.map(rule => (
                  <li key={rule} className="flex items-start gap-2.5 py-2.5 px-3 bg-gray-50 border border-gray-100 rounded-lg">
                    <span className="w-4 h-4 rounded-full bg-gray-200 flex items-center justify-center text-[10px] text-gray-500 flex-none mt-0.5">≡</span>
                    <span className="text-sm text-gray-700">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Learned rule */}
            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Learned rule
              </p>
              <div className="py-2.5 px-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800 flex items-start gap-1.5">
                  <span className="text-yellow-500 flex-none mt-0.5">🧠</span>
                  {AGENT_LEARNED[agentType]}
                </p>
              </div>
            </div>

            {/* Suggested rule */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Suggested rule
              </p>
              <div className="py-2.5 px-3 bg-indigo-50 border border-indigo-200 rounded-lg flex items-start justify-between gap-3">
                <p className="text-xs text-indigo-800 flex items-start gap-1.5 flex-1">
                  <span className="text-indigo-400 flex-none mt-0.5">💡</span>
                  {AGENT_SUGGESTED[agentType]}
                </p>
                <button className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap flex-none border border-indigo-200 px-2 py-1 rounded-md hover:bg-indigo-100 transition-colors">
                  Add →
                </button>
              </div>
            </div>

            {/* Add instruction */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Add instruction
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newInstruction}
                  onChange={(e) => setNewInstruction(e.target.value)}
                  placeholder="e.g. Never ship on Sundays"
                  className="flex-1 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400 placeholder-gray-300"
                />
                <button
                  onClick={() => setNewInstruction('')}
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#09757a] text-white hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
