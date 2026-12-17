import { useState } from 'react'
import AgentCard from '../components/ai-agents/AgentCard'
import AgentMarketplaceCard from '../components/ai-agents/AgentMarketplaceCard'
import HireFlowDrawer from '../components/ai-agents/HireFlowDrawer'
import AgentDetailDrawer from '../components/ai-agents/AgentDetailDrawer'
import AgentActivityFeed from '../components/ai-agents/AgentActivityFeed'
import { MERCHANTS } from '../data/merchants'
import type { AgentType, HiredAgent } from '../components/ai-agents/AgentCard'

// ── Types ────────────────────────────────────────────────────────────────────

type AgentTab = 'my-team' | 'activity' | 'discover'

interface AgentPageProps {
  merchantId: string
  hiredAgents: string[]
  onHireAgent: (agentId: string) => void
}

// ── Static data ──────────────────────────────────────────────────────────────

const RECOMMENDATIONS: Record<string, { agentId: AgentType; headline: string; subCopy: string }> = {
  'starter-retail':  { agentId: 'inventory',   headline: 'Your top seller runs out today',                          subCopy: 'Lavender Candle has 1 unit left and sells 3 a day. Low-stock reorder flags it before you lose the sale.' },
  'remote-maker':    { agentId: 'ar',           headline: 'You have $680 waiting to be collected',                   subCopy: '3 invoices unpaid, oldest 4 days. Invoice follow-up drafts polite reminders and knows when to escalate.' },
  'grower-retail':   { agentId: 'fulfillment',  headline: 'Brass Door Hook is at 0 and still live on Amazon',        subCopy: 'With orders across Etsy, Amazon, and your store, one missed sync can cost a customer.' },
  'operator-fb':     { agentId: 'inventory',    headline: "Pulled Pork is 86'd but still on your online menu",       subCopy: "When you run out, the task flags it and removes the listing before a customer orders something you can't make." },
  'power-retail':    { agentId: 'fulfillment',  headline: '7 orders waiting. 3 past SLA. Task is working.',          subCopy: "At 800+ SKUs across 5 channels, your team can't check every order manually." },
  'services-grower': { agentId: 'ar',           headline: 'Invoice follow-up is built for invoice-first businesses', subCopy: 'Draft follow-ups, flag aging receivables, protect cash flow — all without the awkward ask.' },
}

const TASK_TRIGGER: Record<string, string> = {
  fulfillment:             'New order placed',
  inventory:               'Stock below threshold',
  content:                 'On request',
  ar:                      'Invoice overdue 3+ days',
  support:                 'New support message',
  'availability-sync':     'Item hits 0 or marked unavailable',
  'eod-recap':             'Scheduled daily at close',
  'payment-link-followup': 'Link opened, not completed after 4h',
  'chargeback':            'Dispute received or deadline within 72h',
  'review-monitoring':     'New review posted on any channel',
  'thank-you':             'Order marked fulfilled',
  'win-back':              'No purchase in N days',
}

const AGENTS_CATALOG = [
  { id: 'fulfillment' as AgentType, name: 'Order fulfillment',   role: 'Order management',        desc: 'Runs when a new order comes in — fetches live rates, prepares labels, flags margin issues.',  capabilities: ['Generate labels', 'Flag margin issues', 'Mark shipped', 'Reconcile status'], perms: ['Orders', 'Shipping', 'Customer addresses'] },
  { id: 'inventory'   as AgentType, name: 'Low-stock reorder',   role: 'Inventory',               desc: 'Watches stock levels and drafts reorder suggestions before you run out.',                    capabilities: ['Low stock alerts', 'Pause listings', 'Draft reorders', 'Velocity tracking'], perms: ['Inventory', 'Channels', 'Listings'] },
  { id: 'content'     as AgentType, name: 'Content drafts',      role: 'Marketing & copy',        desc: 'Drafts social posts, product descriptions, and promo copy in your brand voice.',            capabilities: ['Social posts', 'Product descriptions', 'Promo copy', 'Email drafts'],        perms: ['Catalog', 'Brand settings', 'Social channels'] },
  { id: 'ar'          as AgentType, name: 'Invoice follow-up',   role: 'Invoice collections',     desc: 'Watches open invoices, drafts follow-up reminders, flags aging receivables.',               capabilities: ['Invoice follow-ups', 'Aging alerts', 'Batch reminders', 'Draft messages'],   perms: ['Invoices', 'Customer contacts'] },
  { id: 'support'     as AgentType, name: 'Customer follow-up',  role: 'Customer communications', desc: 'Handles common customer questions about orders, shipping, and returns.',                     capabilities: ['Order status', 'Return initiation', 'FAQ responses'],                        perms: ['Orders', 'Customers', 'Return policy'] },
  { id: 'availability-sync'     as AgentType, name: 'Channel availability sync', role: 'Cross-channel sync',    desc: 'When an item hits 0 or is marked unavailable, immediately pushes that status to all connected channels. Flags any channel where the update failed before a customer can place an unfulfillable order.', capabilities: ['Sync availability status', 'Pause channel listings', 'Flag failed updates', "Alert on 86'd items"], perms: ['Inventory', 'Channel connections', 'Listings'] },
  { id: 'eod-recap'             as AgentType, name: 'End-of-day recap',          role: 'Daily summary',         desc: 'Runs at store close each day. Summarizes final revenue vs. goal, top-performing SKUs, any channel that over- or under-indexed, and any unresolved items still needing attention.',               capabilities: ['Daily revenue summary', 'Goal pacing', 'Top SKU digest', 'Unresolved item rollup'],             perms: ['Orders', 'Inventory', 'Channels'] },
  { id: 'payment-link-followup' as AgentType, name: 'Payment link follow-up',    role: 'Sales conversion',      desc: 'When a payment link is opened but not completed after a set time, drafts a follow-up message to the prospect. Surfaces the draft for your approval before anything is sent.',                       capabilities: ['Detect opened-not-paid links', 'Draft follow-up message', 'Track link status', 'Schedule reminders'], perms: ['Payment links', 'Customer contacts'] },
  { id: 'chargeback'            as AgentType, name: 'Chargeback alert',           role: 'Dispute management',    desc: 'Surfaces open disputes with response deadlines before they expire. Drafts evidence and response notes for your review — never submits without your sign-off.',                                  capabilities: ['Deadline countdown', 'Draft dispute response', 'Flag overdue disputes', 'Network badge display'],       perms: ['Payments', 'Orders', 'Dispute data'] },
  { id: 'review-monitoring'     as AgentType, name: 'Review monitoring',          role: 'Reputation management', desc: 'Watches for new customer reviews across your connected channels. Drafts a response in your voice for each review — positive or negative — and surfaces it for your approval before posting.',  capabilities: ['Monitor review channels', 'Draft responses', 'Flag negative reviews', 'Track response rate'],          perms: ['Channel connections', 'Brand settings', 'Customer data'] },
  { id: 'thank-you'             as AgentType, name: 'Personalized thank-you',     role: 'Customer retention',    desc: 'After an order is fulfilled, drafts a personalized thank-you message that references what the customer bought. Always shows you the draft before sending.',                                       capabilities: ['Draft thank-you messages', 'Reference purchase details', 'Schedule send timing', 'Track open rates'],  perms: ['Orders', 'Customers', 'Email / SMS'] },
  { id: 'win-back'              as AgentType, name: 'Lapsed customer win-back',   role: 'Re-engagement',         desc: 'Identifies customers who have not purchased in a configurable number of days and drafts a personalized re-engagement message. Surfaces drafts for your review before anything is sent.',       capabilities: ['Identify lapsed customers', 'Draft win-back messages', 'Configurable lapse window', 'Exclude recent contacts'], perms: ['Customers', 'Order history', 'Email / SMS'] },
]

function buildHiredAgent(agentId: AgentType): HiredAgent {
  const meta = AGENTS_CATALOG.find(a => a.id === agentId)!
  const STATUS: Record<AgentType, { statusText: string; isAlert: boolean }> = {
    fulfillment:             { statusText: '3 orders ready · 1 needs approval', isAlert: true  },
    inventory:               { statusText: 'Lavender Candle flagged at 1 unit',  isAlert: true  },
    content:                 { statusText: 'Instagram draft ready to review',     isAlert: true  },
    ar:                      { statusText: '$680 in reminders drafted',           isAlert: false },
    support:                 { statusText: 'Watching for triggers',               isAlert: false },
    'availability-sync':     { statusText: 'Watching all channels',               isAlert: false },
    'eod-recap':             { statusText: 'Runs at store close',                 isAlert: false },
    'payment-link-followup': { statusText: 'Watching for unopened links',         isAlert: false },
    'chargeback':            { statusText: 'Watching for open disputes',          isAlert: false },
    'review-monitoring':     { statusText: 'Watching for new reviews',            isAlert: false },
    'thank-you':             { statusText: 'Watching for fulfilled orders',       isAlert: false },
    'win-back':              { statusText: 'Watching for lapsed customers',       isAlert: false },
  }
  return {
    id: agentId, name: meta.name, type: agentId, role: meta.role,
    statusText: STATUS[agentId].statusText, autonomy: 'ask',
    isAlert: STATUS[agentId].isAlert,
  }
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function AgentPage({ merchantId, hiredAgents, onHireAgent }: AgentPageProps) {
  const merchant = MERCHANTS.find(m => m.id === merchantId)

  const [activeTab, setActiveTab] = useState<AgentTab>(
    hiredAgents.length === 0 ? 'discover' : 'my-team'
  )
  const [selectedDrawerAgent, setSelectedDrawerAgent] = useState<AgentType | null>(null)
  const [hiringAgent, setHiringAgent] = useState<AgentType | null>(null)
  const [discoverDismissed, setDiscoverDismissed] = useState(false)
  const [promptText, setPromptText] = useState('')
  const [responseState, setResponseState] = useState<'idle' | 'thinking' | 'done'>('idle')
  const [responseDraft, setResponseDraft] = useState('')
  const [submittedPrompt, setSubmittedPrompt] = useState('')

  const recommendation = RECOMMENDATIONS[merchantId]
  const hasAgents = hiredAgents.length > 0

  const sortedCatalog = recommendation
    ? [...AGENTS_CATALOG].sort((a, b) =>
        a.id === recommendation.agentId ? -1 : b.id === recommendation.agentId ? 1 : 0)
    : AGENTS_CATALOG

  function handlePrompt(p: string) {
    if (!p.trim()) return
    setSubmittedPrompt(p.trim())
    setPromptText('')
    setResponseState('thinking')
    setResponseDraft('')
    setTimeout(() => {
      setResponseDraft(
        p.toLowerCase().includes('summer') || p.toLowerCase().includes('sale')
          ? '☀️ Summer Sale is HERE — and we\'re making it worth your while.\n\nFor this weekend only, everything in the store is 20% off. New arrivals, bestsellers, all of it.\n\nShop the link in bio before Sunday midnight. Don\'t sleep on this one. 🛍️\n\n#SummerSale #ShopSmall #WeekendDeal #NewArrivals'
          : `Here's a draft based on your request:\n\n"${p.slice(0, 40)}…"\n\nWe're ready when you are — shop now and save big this weekend! 🛍️\n\n#SmallBusiness #ShopLocal #Weekend`
      )
      setResponseState('done')
    }, 1400)
  }

  const TABS: { id: AgentTab; label: string; hideWhenEmpty: boolean }[] = [
    { id: 'my-team',  label: 'Running',  hideWhenEmpty: true  },
    { id: 'activity', label: 'Activity', hideWhenEmpty: true  },
    { id: 'discover', label: 'Browse',   hideWhenEmpty: false },
  ]

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-5">

        {/* ── Merchant context header ── */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-none"
              style={{ backgroundColor: merchant?.color ?? '#09757a' }}
            >
              {merchant?.avatarInitials}
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-tight">{merchant?.businessName}</h1>
              <p className="text-xs text-gray-400 mt-0.5">{merchant?.tagline}</p>
            </div>
          </div>
          {hasAgents && (
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs text-gray-500">
                {hiredAgents.length} task{hiredAgents.length !== 1 ? 's' : ''} running
              </span>
            </div>
          )}
        </div>

        {/* ── Sub-tabs ── */}
        <div className="flex border-b border-gray-200 mb-5 -mt-1">
          {TABS.filter(t => !t.hideWhenEmpty || hasAgents).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px mr-1 transition-colors ${
                activeTab === tab.id
                  ? 'border-[#09757a] text-[#09757a]'
                  : 'border-transparent text-gray-400 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
              {tab.id === 'my-team' && hasAgents && (
                <span className="ml-1.5 text-[10px] font-bold bg-teal-50 text-[#09757a] border border-teal-100 px-1.5 py-0.5 rounded-full">
                  {hiredAgents.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ────────────────────────────────────────────────────────────────── */}
        {/* ── ZERO STATE ── */}
        {!hasAgents && activeTab !== 'discover' && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm px-8 py-14 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-2xl mx-auto mb-4">⚙️</div>
            <h2 className="text-base font-bold text-gray-900 mb-2">No tasks running yet</h2>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Enable background tasks that keep working while you're at the counter, on the floor, or off the clock.
            </p>
            <div className="grid grid-cols-2 gap-2 mb-6 text-left">
              {AGENTS_CATALOG.slice(0, 4).map(a => (
                <div key={a.id} className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl">
                  <span className="text-base">{a.id === 'fulfillment' ? '🚚' : a.id === 'inventory' ? '📦' : a.id === 'content' ? '✏️' : '📋'}</span>
                  <div>
                    <p className="text-xs font-semibold text-gray-700">{a.name}</p>
                    <p className="text-[10px] text-gray-400">{a.role}</p>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => setActiveTab('discover')}
              className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#09757a] text-white hover:opacity-90 transition-opacity"
            >
              Browse tasks →
            </button>
          </div>
        )}

        {/* ────────────────────────────────────────────────────────────────── */}
        {/* ── RUNNING (My Team) ── */}
        {activeTab === 'my-team' && hasAgents && (
          <div className="space-y-4">
            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Tasks running',  value: hiredAgents.length.toString(), color: 'text-[#09757a]' },
                { label: 'Runs today',     value: '14',                          color: 'text-gray-900' },
                { label: 'Needs approval', value: '2',                           color: 'text-amber-600' },
                { label: 'Approved',       value: '11',                          color: 'text-green-700' },
              ].map(s => (
                <div key={s.label} className="bg-white border border-gray-200 rounded-xl px-4 py-3">
                  <p className={`text-2xl font-bold leading-none ${s.color}`}>{s.value}</p>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Task roster */}
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Running now</p>
                <button
                  onClick={() => setActiveTab('discover')}
                  className="text-xs font-medium text-[#09757a] hover:underline"
                >
                  + Add task
                </button>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {hiredAgents.map(agentId => (
                  <AgentCard
                    key={agentId}
                    agent={buildHiredAgent(agentId as AgentType)}
                    onClick={() => setSelectedDrawerAgent(agentId as AgentType)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ────────────────────────────────────────────────────────────────── */}
        {/* ── ACTIVITY ── */}
        {activeTab === 'activity' && (
          <div className="space-y-4">
            {/* Prompt bar */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Run a task on demand</p>
              </div>
              <div className="px-5 py-4 flex gap-3 items-center">
                <input
                  type="text"
                  value={promptText}
                  onChange={e => setPromptText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handlePrompt(promptText)}
                  placeholder="Run a task or ask a question..."
                  className="flex-1 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400 placeholder-gray-400"
                />
                <button
                  onClick={() => handlePrompt(promptText)}
                  className="w-10 h-10 rounded-lg bg-[#09757a] text-white flex items-center justify-center hover:opacity-90 transition-opacity flex-none text-lg"
                >
                  ↑
                </button>
              </div>
              <p className="text-[10px] text-gray-400 px-5 pb-3">
                Content drafts will handle this · Approve each run mode
              </p>
            </div>

            {/* Reactive response card */}
            {responseState !== 'idle' && (
              <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">✏️</span>
                    <span className="text-xs font-semibold text-teal-700">Content drafts</span>
                    <span className="text-xs text-gray-400">responding to: "{submittedPrompt.slice(0, 40)}{submittedPrompt.length > 40 ? '…' : ''}"</span>
                  </div>
                  <button onClick={() => setResponseState('idle')} className="text-gray-400 hover:text-gray-600 text-xs">✕</button>
                </div>
                <div className="px-5 py-4">
                  {responseState === 'thinking' && (
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <div className="flex gap-1">
                        {[0, 150, 300].map(d => (
                          <div key={d} className="w-2 h-2 rounded-full bg-teal-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                        ))}
                      </div>
                      <span>Drafting…</span>
                    </div>
                  )}
                  {responseState === 'done' && (
                    <>
                      <div className="bg-gray-50 border border-teal-100 rounded-xl px-4 py-3 mb-4">
                        <div className="text-[10px] font-semibold text-teal-700 uppercase tracking-wider mb-2">Draft</div>
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{responseDraft}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => { navigator.clipboard.writeText(responseDraft).catch(() => {}); setResponseState('idle') }}
                          className="flex-1 py-2 rounded-lg text-sm font-semibold bg-[#09757a] text-white hover:opacity-90 transition-opacity"
                        >
                          ✓ Approve & Copy
                        </button>
                        <button
                          onClick={() => setResponseState('idle')}
                          className="px-4 py-2 rounded-lg text-sm font-semibold border border-gray-200 text-gray-500 hover:bg-gray-50"
                        >
                          Dismiss
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Activity feed */}
            <AgentActivityFeed merchantId={merchantId} />
          </div>
        )}

        {/* ────────────────────────────────────────────────────────────────── */}
        {/* ── BROWSE (Discover) ── */}
        {activeTab === 'discover' && (
          <div className="space-y-4">
            {/* Recommendation callout */}
            {recommendation && !discoverDismissed && (
              <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden border-l-4 border-l-[#09757a]">
                <div className="px-5 py-4 flex items-start justify-between gap-4">
                  <div className="flex gap-4 items-start">
                    <div className="w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center text-base flex-none">
                      {recommendation.agentId === 'fulfillment' ? '🚚' : recommendation.agentId === 'inventory' ? '📦' : '📋'}
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-[#09757a] uppercase tracking-wider mb-0.5">Recommended for you</p>
                      <p className="text-sm font-semibold text-gray-900 mb-0.5">{recommendation.headline}</p>
                      <p className="text-xs text-gray-500 leading-relaxed max-w-lg">{recommendation.subCopy}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setDiscoverDismissed(true)}
                    className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 hover:bg-gray-200 text-xs flex-none mt-0.5"
                    aria-label="Dismiss"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {/* Task library */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Task library</p>
                <span className="text-xs text-gray-400">Tasks most merchants like you enable first</span>
              </div>
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                {sortedCatalog.map(agent => {
                  const isHired = hiredAgents.includes(agent.id)
                  const isRecommended = recommendation?.agentId === agent.id
                  return (
                    <AgentMarketplaceCard
                      key={agent.id}
                      agentId={agent.id}
                      name={agent.name}
                      role={agent.role}
                      desc={agent.desc}
                      capabilities={agent.capabilities}
                      perms={agent.perms}
                      trigger={TASK_TRIGGER[agent.id]}
                      isHired={isHired}
                      isRecommended={isRecommended}
                      recommendedHeadline={isRecommended ? recommendation?.headline : undefined}
                      onHire={() => setHiringAgent(agent.id)}
                    />
                  )
                })}
              </div>
              {hiredAgents.length > 0 && (
                <div className="px-5 py-4 border-t border-gray-100 bg-gray-50 text-center">
                  <button
                    onClick={() => setActiveTab('my-team')}
                    className="text-sm font-semibold text-[#09757a] hover:underline"
                  >
                    View running tasks →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Hire flow drawer ── */}
      {hiringAgent && (
        <>
          <div className="fixed inset-0 bg-black/20 z-[90]" onClick={() => setHiringAgent(null)} aria-hidden="true" />
          <HireFlowDrawer
            agentId={hiringAgent}
            onClose={() => setHiringAgent(null)}
            onHire={(agentId) => {
              onHireAgent(agentId)
              setHiringAgent(null)
              setActiveTab('my-team')
            }}
          />
        </>
      )}

      {/* ── Task detail drawer ── */}
      {selectedDrawerAgent && (
        <>
          <div className="fixed inset-0 bg-black/20 z-[90]" onClick={() => setSelectedDrawerAgent(null)} aria-hidden="true" />
          <AgentDetailDrawer
            agentId={selectedDrawerAgent}
            agentName={AGENTS_CATALOG.find(a => a.id === selectedDrawerAgent)?.name ?? selectedDrawerAgent}
            agentType={selectedDrawerAgent}
            autonomy="ask"
            onClose={() => setSelectedDrawerAgent(null)}
            onUpdateAutonomy={() => {}}
          />
        </>
      )}
    </div>
  )
}
