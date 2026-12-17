import { useState } from 'react'
import { TextField, Checkbox, Button } from '../../design-system'

type AgentId =
  | 'fulfillment'
  | 'inventory'
  | 'content'
  | 'ar'
  | 'support'
  | 'availability-sync'
  | 'eod-recap'
  | 'payment-link-followup'
  | 'chargeback'
  | 'review-monitoring'
  | 'thank-you'
  | 'win-back'

interface HireFlowDrawerProps {
  agentId: AgentId
  onClose: () => void
  onHire: (agentId: string, instructions: string, autonomy: string) => void
}

const AGENT_META: Record<AgentId, { name: string; role: string; icon: string; iconBg: string; desc: string; capabilities: string[]; perms: string[] }> = {
  fulfillment: {
    name: 'Order fulfillment',
    role: 'Order management',
    icon: '🚚',
    iconBg: 'bg-amber-100',
    desc: 'Monitors new orders and orders approaching SLA deadlines. Checks margins, fetches carrier rates, prepares shipping labels, and flags anything that needs a decision before your marketplace standing is affected.',
    capabilities: ['Generate labels', 'Mark shipped', 'Flag refund candidates', 'Reconcile order status', 'Compare carrier rates'],
    perms: ['Orders', 'Shipping', 'Customer addresses', 'Catalog (weight/dimensions)'],
  },
  inventory: {
    name: 'Low-stock reorder',
    role: 'Inventory',
    icon: '📦',
    iconBg: 'bg-indigo-100',
    desc: 'Monitors stock levels, flags low inventory, and drafts reorder suggestions before you run out.',
    capabilities: ['Low stock alerts', 'Reorder drafts', 'Supplier comparison', 'Stockout prediction'],
    perms: ['Inventory', 'Suppliers', 'Purchase orders'],
  },
  content: {
    name: 'Content drafts',
    role: 'Marketing & copy',
    icon: '✏️',
    iconBg: 'bg-teal-100',
    desc: 'Writes social posts, product descriptions, and promotional copy in your brand voice. Always shows you a draft before posting.',
    capabilities: ['Social posts', 'Product descriptions', 'Promo copy', 'Email drafts'],
    perms: ['Catalog', 'Brand settings', 'Social channels'],
  },
  ar: {
    name: 'Invoice follow-up',
    role: 'Invoice collections',
    icon: '📋',
    iconBg: 'bg-blue-100',
    desc: 'Watches open invoices and drafts follow-up reminders. Every draft surfaces for your approval before anything is sent — nothing goes to a client without your sign-off.',
    capabilities: ['Invoice follow-ups', 'Aging alerts', 'Batch reminders', 'Draft messages'],
    perms: ['Invoices', 'Customer contacts'],
  },
  support: {
    name: 'Customer follow-up',
    role: 'Customer communications',
    icon: '💬',
    iconBg: 'bg-green-100',
    desc: 'Handles common customer questions about orders, shipping, and returns using your store data.',
    capabilities: ['Order status replies', 'Return initiation', 'FAQ responses', 'Escalation routing'],
    perms: ['Orders', 'Customers', 'Return policy'],
  },
  'availability-sync': {
    name: 'Channel availability sync',
    role: 'Cross-channel sync',
    icon: '🔄',
    iconBg: 'bg-cyan-100',
    desc: 'When an item hits 0 or is marked unavailable, immediately pushes that status to all connected channels. Flags any channel where the update failed.',
    capabilities: ['Sync availability status', 'Pause channel listings', 'Flag failed updates', "Alert on 86'd items"],
    perms: ['Inventory', 'Channel connections', 'Listings'],
  },
  'eod-recap': {
    name: 'End-of-day recap',
    role: 'Daily summary',
    icon: '📊',
    iconBg: 'bg-violet-100',
    desc: 'Runs at store close each day. Summarizes final revenue vs. goal, top-performing SKUs, any channel that over- or under-indexed, and unresolved items still needing attention.',
    capabilities: ['Daily revenue summary', 'Goal pacing', 'Top SKU digest', 'Unresolved item rollup'],
    perms: ['Orders', 'Inventory', 'Channels'],
  },
  'payment-link-followup': {
    name: 'Payment link follow-up',
    role: 'Sales conversion',
    icon: '💳',
    iconBg: 'bg-emerald-100',
    desc: 'When a payment link is opened but not completed after a set time, drafts a follow-up message to the prospect. Surfaces the draft for your approval before anything is sent.',
    capabilities: ['Detect opened-not-paid links', 'Draft follow-up message', 'Track link status', 'Schedule reminders'],
    perms: ['Payment links', 'Customer contacts'],
  },
  chargeback: {
    name: 'Chargeback alert',
    role: 'Dispute management',
    icon: '🛡️',
    iconBg: 'bg-rose-100',
    desc: 'Surfaces open disputes with response deadlines before they expire. Drafts evidence and response notes for your review — never submits without your sign-off.',
    capabilities: ['Deadline countdown', 'Draft dispute response', 'Flag overdue disputes', 'Network badge display'],
    perms: ['Payments', 'Orders', 'Dispute data'],
  },
  'review-monitoring': {
    name: 'Review monitoring',
    role: 'Reputation management',
    icon: '⭐',
    iconBg: 'bg-yellow-100',
    desc: 'Watches for new customer reviews across your connected channels. Drafts a response in your voice for each review and surfaces it for your approval before posting.',
    capabilities: ['Monitor review channels', 'Draft responses', 'Flag negative reviews', 'Track response rate'],
    perms: ['Channel connections', 'Brand settings', 'Customer data'],
  },
  'thank-you': {
    name: 'Personalized thank-you',
    role: 'Customer retention',
    icon: '💌',
    iconBg: 'bg-pink-100',
    desc: 'After an order is fulfilled, drafts a personalized thank-you message that references what the customer bought. Always shows you the draft before sending.',
    capabilities: ['Draft thank-you messages', 'Reference purchase details', 'Schedule send timing', 'Track open rates'],
    perms: ['Orders', 'Customers', 'Email / SMS'],
  },
  'win-back': {
    name: 'Lapsed customer win-back',
    role: 'Re-engagement',
    icon: '🎯',
    iconBg: 'bg-orange-100',
    desc: 'Identifies customers who have not purchased in a configurable number of days and drafts a personalized re-engagement message. Surfaces drafts for your review before anything is sent.',
    capabilities: ['Identify lapsed customers', 'Draft win-back messages', 'Configurable lapse window', 'Exclude recent contacts'],
    perms: ['Customers', 'Order history', 'Email / SMS'],
  },
}

const TRIGGERS: Record<AgentId, string[]> = {
  fulfillment: [
    'New order placed and in stock',
    'Order stuck in processing 24h+',
    'Order approaching SLA deadline (marketplace rating at risk)',
  ],
  inventory: ['Stock drops below threshold', 'Item goes to 0 on a channel'],
  content: ['On request only'],
  ar: ['Invoice overdue 3+ days', 'New invoice created'],
  support: ['New support message', 'Order delivery exception'],
  'availability-sync': ['Item hits 0 on any connected channel', 'Item manually marked unavailable'],
  'eod-recap': ['Scheduled daily at close (you set the time)'],
  'payment-link-followup': [
    'Payment link opened but not completed after 4 hours',
    'Payment link expires without payment',
  ],
  chargeback: ['Dispute received from card network', 'Dispute deadline within 72 hours'],
  'review-monitoring': ['New review posted on any connected channel'],
  'thank-you': ['Order marked fulfilled'],
  'win-back': ['Customer has not purchased in N days (you set the window)'],
}

const INSTRUCTION_DIMENSIONS: Record<AgentId, { label: string; placeholder: string; default: string; hint: string }[]> = {
  fulfillment: [
    {
      label: 'Carrier routing',
      placeholder: 'e.g. USPS for under $75...',
      default: 'Use the lowest-cost carrier for all orders.',
      hint: 'Strong: "USPS for orders under $75. UPS Ground for packages over 2 lbs. FedEx only for express requests."',
    },
    {
      label: 'Ship days',
      placeholder: 'e.g. Never ship on weekends...',
      default: 'Process and ship Monday–Friday during business hours.',
      hint: 'Strong: "Never ship on weekends. Flag Saturday orders for Monday processing."',
    },
    {
      label: 'High-value orders',
      placeholder: 'e.g. Hold orders over $500...',
      default: 'Fulfill all orders automatically regardless of size.',
      hint: 'Strong: "Hold any order over $500 for my review. Alert me if express shipping loses margin."',
    },
    {
      label: 'When something is unclear',
      placeholder: 'e.g. Alert me and pause...',
      default: 'Alert me if the task cannot fulfill an order automatically.',
      hint: 'Strong: "If customer address looks wrong, hold the order and send me an alert — do not attempt to correct it."',
    },
  ],
  inventory: [
    {
      label: 'Alert threshold',
      placeholder: 'e.g. Alert at 5 units...',
      default: 'Alert me when any item drops below 10 units.',
      hint: 'Strong: "Alert at 5 units for most items. Lavender Candle: alert at 8 units — it moves faster."',
    },
    {
      label: 'Lead time',
      placeholder: 'e.g. My supplier takes 5 days...',
      default: 'Send alerts with at least 3 days of stock remaining.',
      hint: 'Strong: "My main supplier takes 5 days. I need to reorder before I hit 8 days of stock."',
    },
    {
      label: 'Supplier routing',
      placeholder: 'e.g. For candles: Bloom Supply...',
      default: 'I will handle all supplier contact manually after receiving the alert.',
      hint: 'Strong: "For candles: Bloom Supply. For packaging: Uline. Never use substitute suppliers without asking me."',
    },
    {
      label: 'Auto-order authorization',
      placeholder: 'e.g. Auto-reorder under $200...',
      default: 'Alert only — do not place orders automatically.',
      hint: 'Strong: "Auto-reorder from Bloom Supply for orders under $200. Anything above that, alert me first."',
    },
  ],
  content: [
    {
      label: 'Brand voice',
      placeholder: 'e.g. Warm and conversational...',
      default: 'Professional and friendly. Clear, concise product descriptions.',
      hint: "Strong: \"Warm, slightly witty. We're a small business — write like a person, not a retailer. No corporate language.\"",
    },
    {
      label: 'Always include',
      placeholder: 'e.g. Always include care instructions...',
      default: 'Include key product features and dimensions when available.',
      hint: "Strong: \"Always include care instructions for candles. Include 'handmade in Portland' for our originals.\"",
    },
    {
      label: 'Always avoid',
      placeholder: 'e.g. Never say "luxury"...',
      default: 'Avoid exaggerated claims. Do not use competitor names.',
      hint: "Strong: \"Never say 'luxury.' Don't mention shipping times — they vary. Avoid the word 'simply.'\"",
    },
  ],
  ar: [
    {
      label: 'Follow-up timing',
      placeholder: 'e.g. First reminder at 3 days...',
      default: 'Send a reminder 3 business days after the invoice due date.',
      hint: 'Strong: "First reminder at 3 days overdue. Second at 10 days. Escalate to me at 14 days — I will call directly."',
    },
    {
      label: 'Tone',
      placeholder: 'e.g. Friendly first, firm second...',
      default: 'Use a polite, professional tone for all reminders.',
      hint: 'Strong: "First message: friendly. Second: firm but respectful. Never threaten late fees unless I have approved it."',
    },
    {
      label: 'Relationship exceptions',
      placeholder: 'e.g. Never auto-follow-up with Acme...',
      default: 'Apply the same follow-up schedule to all customers.',
      hint: 'Strong: "Never auto-follow-up with Whole Foods or Erewhon — I manage those relationships manually. Flag them to me instead."',
    },
  ],
  support: [
    {
      label: 'Message types to handle',
      placeholder: 'e.g. Order status and tracking...',
      default: 'Handle questions about order status, tracking updates, and returns.',
      hint: 'Strong: "Handle: order status, tracking, return initiation, FAQ. Escalate to me: complaints, refund requests, anything about product quality."',
    },
    {
      label: 'Tone',
      placeholder: 'e.g. Empathetic and helpful...',
      default: 'Friendly and helpful. Always confirm the order status from live data.',
      hint: 'Strong: "Empathetic first, then practical. Never make shipping time promises. Always offer a return option for damaged items."',
    },
    {
      label: 'Escalation rule',
      placeholder: 'e.g. Escalate if contacted 3+ times...',
      default: 'Alert me when a customer replies to any automated message.',
      hint: "Strong: \"Escalate if: customer has contacted us 3+ times this month, or the message contains the words 'lawyer', 'fraud', or 'chargeback'.\"",
    },
  ],
  'availability-sync': [
    {
      label: 'Which channels to sync',
      placeholder: 'e.g. Sync all channels immediately...',
      default: 'Push availability updates to all connected channels immediately when an item hits 0.',
      hint: 'Strong: "Sync Etsy and Amazon immediately. For UberEats and DoorDash, push within 5 minutes. Always keep in-store unaffected."',
    },
    {
      label: 'F&B 86 items',
      placeholder: 'e.g. When I 86 an item...',
      default: 'When an item is marked unavailable, remove it from all active delivery channels.',
      hint: 'Strong: "When I 86 an item at the counter, pull it from UberEats and DoorDash immediately. Queue it to come back at next open unless I say otherwise."',
    },
    {
      label: 'Failed sync behavior',
      placeholder: 'e.g. Alert me if a channel fails...',
      default: 'Alert me immediately if any channel update fails.',
      hint: 'Strong: "If Etsy or Amazon sync fails, alert me with the specific channel and error. Retry once automatically, then wait for my instruction."',
    },
  ],
  'eod-recap': [
    {
      label: 'Recap time',
      placeholder: 'e.g. Send at 7pm...',
      default: 'Send my recap at 6:00 PM each day.',
      hint: "Strong: \"Send at 7pm Monday–Friday. On weekends, send at 5pm. Skip if I haven't had any orders that day.\"",
    },
    {
      label: 'What to include',
      placeholder: 'e.g. Always include goal progress...',
      default: 'Include: total revenue vs. goal, top 3 SKUs, any unresolved items from today.',
      hint: "Strong: \"Always include: revenue vs. weekly goal, top 3 sellers, anything still pending approval. Flag if I'm below pace for the week.\"",
    },
    {
      label: 'Goal reference',
      placeholder: 'e.g. My weekly goal is $5,000...',
      default: 'Compare against my 7-day rolling average.',
      hint: "Strong: \"My weekly revenue goal is $5,000. Flag if I'm tracking below 80% by Wednesday. My best day historically is Saturday.\"",
    },
  ],
  'payment-link-followup': [
    {
      label: 'Follow-up timing',
      placeholder: 'e.g. Follow up after 4 hours...',
      default: 'Draft a follow-up if a payment link is opened but not completed after 4 hours.',
      hint: 'Strong: "Follow up after 4 hours on weekdays. Wait until next morning for links opened after 5pm. Only one follow-up per link."',
    },
    {
      label: 'Message tone',
      placeholder: 'e.g. Helpful, not pushy...',
      default: 'Friendly and helpful. Acknowledge their interest without being pushy.',
      hint: "Strong: \"Warm and helpful — 'Just checking in to see if you had any questions about the invoice.' Never mention that we noticed they opened the link.\"",
    },
    {
      label: 'Who not to follow up with',
      placeholder: 'e.g. Skip links over $10,000...',
      default: 'Follow up with everyone who opens a payment link.',
      hint: 'Strong: "Skip follow-up on links over $10,000 — I handle those personally. Skip existing monthly retainer clients."',
    },
  ],
  chargeback: [
    {
      label: 'Response urgency',
      placeholder: 'e.g. Flag anything within 72 hours...',
      default: 'Alert me immediately for disputes with deadlines within 72 hours.',
      hint: 'Strong: "Flag within 48 hours. For Visa disputes, I need at least 2 days to gather evidence — surface them early."',
    },
    {
      label: 'Evidence to gather',
      placeholder: 'e.g. Always include tracking and order confirmation...',
      default: 'Draft a response with order details, tracking, and customer communications.',
      hint: 'Strong: "Always include: order confirmation, shipping tracking, and any email thread with the customer. For digital goods, include access logs."',
    },
    {
      label: 'When to escalate to me',
      placeholder: 'e.g. Always escalate disputes over $500...',
      default: 'Never submit a response without my explicit approval.',
      hint: 'Strong: "Always escalate disputes over $200. For disputes with \'item not as described\' reason, flag with high priority — those are harder to win."',
    },
  ],
  'review-monitoring': [
    {
      label: 'Response urgency',
      placeholder: 'e.g. Respond to negative reviews within 2 hours...',
      default: 'Draft a response to all new reviews within 4 hours.',
      hint: 'Strong: "1-star and 2-star reviews: draft within 1 hour. 5-star reviews: draft within 4 hours. Never auto-post — always show me first."',
    },
    {
      label: 'Tone by star rating',
      placeholder: 'e.g. Apologetic for negative, warm for positive...',
      default: 'Warm and grateful for positive reviews. Empathetic and solution-focused for negative ones.',
      hint: 'Strong: "5-star: short and genuine, 2 sentences max. 1-star: acknowledge the issue first, offer to make it right, never be defensive."',
    },
    {
      label: 'What never to say',
      placeholder: 'e.g. Never offer refunds in public replies...',
      default: 'Never mention specific order details or pricing in public responses.',
      hint: 'Strong: "Never offer a refund or discount in a public reply — take it to DMs instead. Never argue about facts. Never use the word \'unfortunately\'."',
    },
  ],
  'thank-you': [
    {
      label: 'Send timing',
      placeholder: 'e.g. Send within 24 hours of fulfillment...',
      default: 'Send thank-you within 24 hours of order fulfillment confirmation.',
      hint: 'Strong: "Send within 4 hours of fulfillment during business hours. For orders fulfilled after 5pm, send the next morning at 9am."',
    },
    {
      label: 'Message personalization',
      placeholder: 'e.g. Always mention what they bought...',
      default: 'Reference the specific item the customer bought and wish them well with it.',
      hint: 'Strong: "Mention the exact product by name. For candles, mention scent. For repeat customers (3+ orders), add a note acknowledging their loyalty."',
    },
    {
      label: 'Who not to send to',
      placeholder: 'e.g. Skip wholesale accounts...',
      default: 'Send to all customers who complete a purchase.',
      hint: 'Strong: "Skip wholesale accounts — I follow up personally. Skip anyone who has filed a dispute in the last 90 days."',
    },
  ],
  'win-back': [
    {
      label: 'Lapse window',
      placeholder: 'e.g. Target customers inactive for 60 days...',
      default: 'Target customers with no purchase in the last 60 days.',
      hint: 'Strong: "60 days for my core customer base. For customers who bought seasonal items, wait 45 days before re-engaging."',
    },
    {
      label: 'Message angle',
      placeholder: 'e.g. Lead with what\'s new...',
      default: 'Mention new arrivals or a seasonal promotion that matches what they bought before.',
      hint: 'Strong: "Reference their last purchase if possible. Lead with what\'s new since they were last here. Never lead with a discount — offer it only if they don\'t respond."',
    },
    {
      label: 'Who to exclude',
      placeholder: 'e.g. Skip anyone who unsubscribed...',
      default: 'Exclude customers who unsubscribed from marketing or filed a dispute.',
      hint: 'Strong: "Exclude: unsubscribers, dispute filers in last 6 months, customers marked as wholesale, one-time buyers under $25 lifetime value."',
    },
  ],
}

const DRY_RUN_PREVIEW: Partial<Record<AgentId, { scenario: string; outcome: string; gap?: string }>> = {
  fulfillment: {
    scenario: 'Order #4821 — Jordan L. · Brass Door Hook ×2 · customer selected USPS Priority',
    outcome: 'Would have prepared a USPS Priority label at $12.40 and marked order ready to ship.',
    gap: "Your instructions don't specify what to do when express shipping loses margin. I would have fulfilled it automatically.",
  },
  inventory: {
    scenario: 'Lavender Candle dropped to 1 unit at 1:00 PM',
    outcome: 'Would have sent you a low-stock alert and drafted a reorder for 30 units from your default supplier.',
    gap: undefined,
  },
  ar: {
    scenario: 'INV-041 Riverside Café — $240 · 3 days overdue',
    outcome: 'Would have drafted a polite follow-up email referencing the invoice number and amount.',
    gap: 'Nothing goes to the client until you approve the draft.',
  },
  'availability-sync': {
    scenario: 'Brass Door Hook hit 0 units at 10:22 AM',
    outcome: 'Would have paused the listing on Amazon and Etsy within 5 minutes. Online store not affected.',
    gap: undefined,
  },
  'eod-recap': {
    scenario: 'Yesterday at 6:00 PM (store close)',
    outcome: 'Would have sent: "$5,340 final · down 8% vs last Tuesday · top seller: Brass Door Hook · 3 items still pending."',
    gap: undefined,
  },
  'payment-link-followup': {
    scenario: 'Payment link opened by Martinez Consulting at 2:14 PM — not completed after 4 hours',
    outcome: 'Would have drafted: "Just checking in — let us know if you have any questions about the invoice."',
    gap: 'Nothing is sent until you approve the draft.',
  },
}

const AUTONOMY_OPTIONS = [
  {
    id: 'ask',
    label: 'Approve each run',
    desc: 'Task drafts every action and waits for your approval before doing anything.',
    locked: false,
    lockMsg: null,
    color: 'border-amber-400 bg-amber-50',
    selectedColor: 'border-amber-500 bg-amber-50 ring-2 ring-amber-300',
    labelColor: 'text-amber-700',
  },
  {
    id: 'notify',
    label: 'Run & notify me',
    desc: 'Task acts and tells you what it did. You can undo within 15 minutes.',
    locked: true,
    lockMsg: 'Unlock after 5 approved actions',
    color: 'border-gray-200 bg-gray-50',
    selectedColor: 'border-teal-500 bg-teal-50 ring-2 ring-teal-300',
    labelColor: 'text-teal-700',
  },
  {
    id: 'auto',
    label: 'Run automatically',
    desc: 'Task handles everything end-to-end without interrupting you.',
    locked: true,
    lockMsg: '🔒 10 more batches needed',
    color: 'border-gray-200 bg-gray-50',
    selectedColor: 'border-green-500 bg-green-50 ring-2 ring-green-300',
    labelColor: 'text-green-700',
  },
]

// Step indicator dot
function StepDot({ active, completed }: { active: boolean; completed: boolean }) {
  if (completed) return <div className="w-2.5 h-2.5 rounded-full bg-[#09757a]" />
  if (active) return <div className="w-2.5 h-2.5 rounded-full bg-[#09757a] ring-2 ring-teal-200" />
  return <div className="w-2.5 h-2.5 rounded-full bg-gray-200" />
}

export default function HireFlowDrawer({ agentId, onClose, onHire }: HireFlowDrawerProps) {
  const [step, setStep] = useState(1)
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([])
  const [autonomy, setAutonomy] = useState('ask')
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [thresholdEnabled, setThresholdEnabled] = useState(false)
  const [thresholdAmount, setThresholdAmount] = useState(500)
  const [timeWindowEnabled, setTimeWindowEnabled] = useState(false)
  const [windowStart, setWindowStart] = useState('09:00')
  const [windowEnd, setWindowEnd] = useState('18:00')

  const dims = INSTRUCTION_DIMENSIONS[agentId] ?? []
  const [dimensionValues, setDimensionValues] = useState<Record<string, string>>(
    () => Object.fromEntries(dims.map(d => [d.label, d.default]))
  )

  const meta = AGENT_META[agentId]
  const triggers = TRIGGERS[agentId]

  function handleHire() {
    const combinedInstructions = Object.entries(dimensionValues)
      .map(([label, value]) => `${label}: ${value}`)
      .join('\n')
    onHire(agentId, combinedInstructions, autonomy)
  }

  return (
    <div
      className="fixed inset-y-0 right-0 w-[480px] bg-white border-l border-gray-200 flex flex-col shadow-xl z-[100]"
      role="dialog"
      aria-modal="true"
      aria-label={`Hire ${meta.name}`}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-none">
        <div className="flex items-center gap-3">
          {/* Step dots */}
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map(s => (
              <StepDot key={s} active={s === step} completed={s < step} />
            ))}
          </div>
          <span className="text-sm font-semibold text-gray-600">
            {step === 1 ? 'About this task' : step === 2 ? 'Instructions' : 'Approval settings'}
          </span>
        </div>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto">

        {/* ── STEP 1: About ── */}
        {step === 1 && (
          <div className="px-6 py-6">
            {/* Agent icon + name */}
            <div className="flex items-center gap-4 mb-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-none ${meta.iconBg}`}>
                {meta.icon}
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">{meta.name}</h2>
                <p className="text-sm text-gray-400">{meta.role}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 leading-relaxed mb-6">{meta.desc}</p>

            {/* What it can do */}
            <div className="mb-6">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                What it does
              </p>
              <ul className="flex flex-col gap-2">
                {meta.capabilities.map(cap => (
                  <li key={cap} className="flex items-center gap-2.5 text-sm text-gray-700">
                    <span className="w-4 h-4 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-[10px] flex-none">✓</span>
                    {cap}
                  </li>
                ))}
              </ul>
            </div>

            {/* Permissions */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Store access needed
              </p>
              <ul className="flex flex-col gap-1.5">
                {meta.perms.map(perm => (
                  <li key={perm} className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300 flex-none" />
                    {perm}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ── STEP 2: Instructions ── */}
        {step === 2 && (
          <div>
            {/* Section header */}
            <div className="px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900 mb-1">Set the rules it runs by</h2>
              <p className="text-sm text-gray-400">This task will act on real data in your store. The more specific you are, the better it performs.</p>
            </div>

            {/* Structured dimensions */}
            <div>
              {dims.map(dim => (
                <div key={dim.label} className="border-b border-gray-100 last:border-0 px-6 py-4">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">{dim.label}</p>
                  <TextField
                    isMultiLine
                    rows={2}
                    defaultValue={dim.default}
                    placeholder={dim.placeholder}
                    onChange={(v: string) => setDimensionValues(prev => ({...prev, [dim.label]: v}))}
                  />
                  <p className="text-[11px] text-gray-400 italic mt-1.5 leading-snug">{dim.hint}</p>
                </div>
              ))}
            </div>

            {/* Trigger selection — compact, below dimensions, hidden when only 1 trigger */}
            {triggers.length > 1 && (
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">When should this task run?</p>
                <div className="flex flex-col gap-2">
                  {triggers.map(trigger => (
                    <Checkbox
                      key={trigger}
                      checked={selectedTriggers.includes(trigger)}
                      onChange={(checked: boolean) => {
                        if (checked) setSelectedTriggers(prev => [...prev, trigger])
                        else setSelectedTriggers(prev => prev.filter(t => t !== trigger))
                      }}
                    >{trigger}</Checkbox>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── STEP 3: Autonomy ── */}
        {step === 3 && (
          <div className="px-6 py-6">
            <h2 className="text-base font-bold text-gray-900 mb-1">Approval settings</h2>
            <p className="text-sm text-gray-400 mb-6">You can always change this later.</p>

            <div className="flex flex-col gap-3">
              {AUTONOMY_OPTIONS.map(opt => {
                const isSelected = autonomy === opt.id
                const canSelect = !opt.locked

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => { if (canSelect) setAutonomy(opt.id) }}
                    disabled={opt.locked}
                    className={`text-left w-full border-2 rounded-xl px-4 py-4 transition-all ${
                      opt.locked
                        ? 'border-gray-200 bg-gray-50 opacity-60 cursor-not-allowed'
                        : isSelected
                        ? opt.selectedColor
                        : `${opt.color} hover:border-gray-300 cursor-pointer`
                    }`}
                    aria-pressed={isSelected && !opt.locked}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={`text-sm font-semibold ${opt.locked ? 'text-gray-400' : opt.labelColor}`}>
                          {opt.label}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{opt.desc}</p>
                      </div>
                      {isSelected && !opt.locked && (
                        <div className="w-5 h-5 rounded-full bg-[#09757a] flex items-center justify-center text-white text-[10px] flex-none mt-0.5">
                          ✓
                        </div>
                      )}
                    </div>
                    {opt.locked && opt.lockMsg && (
                      <p className="text-[11px] text-gray-400 mt-2 font-medium">{opt.lockMsg}</p>
                    )}
                  </button>
                )
              })}
            </div>

            {/* Disclosure toggle */}
            <button
              type="button"
              onClick={() => setAdvancedOpen(v => !v)}
              className="w-full flex items-center justify-between py-2 mt-4 text-sm font-medium text-[#09757a] hover:opacity-80 transition-opacity"
            >
              <span>{advancedOpen ? 'Hide advanced settings' : 'Customize further →'}</span>
              <span className="text-xs text-gray-400">{advancedOpen ? '▲' : '▼'}</span>
            </button>

            {advancedOpen && (
              <div className="flex flex-col gap-3 mt-1">
                {/* Threshold control — only for fulfillment, ar, inventory, payment-link-followup */}
                {(['fulfillment', 'ar', 'inventory', 'payment-link-followup'] as AgentId[]).includes(agentId) && (
                  <div className="border border-gray-200 rounded-xl p-4 bg-white">
                    <div className="flex items-center justify-between mb-1">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Require approval above a value</p>
                        <p className="text-xs text-gray-400 mt-0.5">Always ask you before acting on high-value items</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setThresholdEnabled(v => !v)}
                        className={`w-10 h-6 rounded-full transition-colors flex-none ${thresholdEnabled ? 'bg-[#09757a]' : 'bg-gray-200'}`}
                      >
                        <span className={`block w-4 h-4 bg-white rounded-full shadow transition-transform mx-1 ${thresholdEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                      </button>
                    </div>
                    {thresholdEnabled && (
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-sm text-gray-500">Always ask me for items over</span>
                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                          <span className="px-2.5 py-1.5 bg-gray-50 text-sm text-gray-500 border-r border-gray-200">$</span>
                          <input
                            type="number"
                            value={thresholdAmount}
                            onChange={e => setThresholdAmount(Number(e.target.value))}
                            className="w-20 px-2.5 py-1.5 text-sm text-gray-900 focus:outline-none"
                            min={0}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Time window control — always shown */}
                <div className="border border-gray-200 rounded-xl p-4 bg-white">
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Only run during business hours</p>
                      <p className="text-xs text-gray-400 mt-0.5">Queues work outside these hours and runs at open</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTimeWindowEnabled(v => !v)}
                      className={`w-10 h-6 rounded-full transition-colors flex-none ${timeWindowEnabled ? 'bg-[#09757a]' : 'bg-gray-200'}`}
                    >
                      <span className={`block w-4 h-4 bg-white rounded-full shadow transition-transform mx-1 ${timeWindowEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  {timeWindowEnabled && (
                    <div className="mt-3 flex items-center gap-2">
                      <input
                        type="time"
                        value={windowStart}
                        onChange={e => setWindowStart(e.target.value)}
                        className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-300"
                      />
                      <span className="text-sm text-gray-400">to</span>
                      <input
                        type="time"
                        value={windowEnd}
                        onChange={e => setWindowEnd(e.target.value)}
                        className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-300"
                      />
                      <span className="text-sm text-gray-400">Mon – Fri</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <p className="text-xs text-gray-400 mt-4 text-center leading-relaxed">
              You can change any of these settings at any time.
            </p>
          </div>
        )}

        {/* ── STEP 3: Dry-run preview (outside padded div so it bleeds to the scrollable edge) ── */}
        {step === 3 && DRY_RUN_PREVIEW[agentId] && (
          <div className="mx-6 mb-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Preview — what this task would have done</p>
            <p className="text-xs text-gray-500 mb-1.5">
              <span className="font-semibold text-gray-700">Scenario: </span>
              {DRY_RUN_PREVIEW[agentId]!.scenario}
            </p>
            <p className="text-xs text-gray-700 leading-relaxed mb-1.5">
              {DRY_RUN_PREVIEW[agentId]!.outcome}
            </p>
            {DRY_RUN_PREVIEW[agentId]!.gap && (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mt-2 leading-snug">
                ⚠️ {DRY_RUN_PREVIEW[agentId]!.gap}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex-none">
        <div className="flex gap-3">
          {step > 1 && (
            <Button variant="secondary" onClick={() => setStep(s => s - 1)}>Back</Button>
          )}

          {step < 3 ? (
            <Button variant="primary" onClick={() => setStep(s => s + 1)} className="flex-1">Continue →</Button>
          ) : (
            <Button variant="primary" onClick={handleHire} className="flex-1">Enable task →</Button>
          )}
        </div>
      </div>
    </div>
  )
}
