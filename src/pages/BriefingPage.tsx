import { useState, useEffect } from 'react'
import { MERCHANTS } from '../data/merchants'
import { getFixture, type PersonaId, type TimeState } from '../fixtures/briefing-fixtures'
import { getAgentOverrides, getAgentTrustState, AGENT_ICON, AGENT_LABEL_COLOR } from '../fixtures/agentic-fixtures'
import BriefingFeed from '../components/briefing/BriefingFeed'
import FeedInput from '../components/briefing/FeedInput'
import { useMockAI } from '../mock/useMockAI'
import ChatThread from '../components/briefing/ChatThread'

export const PERSONA_MERCHANT_ID: Record<PersonaId, string> = {
  devon:  'power-retail',
  rosa:   'operator-fb',
  marcus: 'grower-retail',
  taylor: 'remote-maker',
  jamie:  'starter-retail',
  jordan: 'services-grower',
}

export const PERSONA_ORDER: PersonaId[] = ['jamie', 'taylor', 'jordan', 'marcus', 'rosa', 'devon']

const TIME_STATES: { id: TimeState; badgeIcon: string; badgeClass: string }[] = [
  { id: 'am',  badgeIcon: '☀',  badgeClass: 'bg-gray-100 border border-gray-300 text-gray-500' },
  { id: 'pm',  badgeIcon: '🌤', badgeClass: 'bg-gray-100 border border-gray-300 text-gray-500' },
  { id: 'eve', badgeIcon: '🌙', badgeClass: 'bg-gray-100 border border-gray-300 text-gray-500' },
]

type ViewMode = 'mobile' | 'web'
type MobileTab = 'updates' | 'home' | 'orders' | 'more'

// ── Web right-panel rich module data ──────────────────────────────────────
const WEB_REVENUE: Record<PersonaId, { total: string; trend: string; dir: 'up'|'down'|'flat'; count: string; avg: string; channels: { label: string; pct: number; color: string }[] }> = {
  devon:  { total: '$5,340', trend: '−8% vs yesterday', dir: 'down',  count: '114 orders', avg: '$46.84 avg', channels: [{ label: 'In-store', pct: 41, color: '#09757a' }, { label: 'Online', pct: 34, color: '#1bdbdb' }, { label: 'Amazon', pct: 18, color: '#4095e8' }, { label: 'Other', pct: 7, color: '#d4dbe0' }] },
  rosa:   { total: '$2,340', trend: '+18% vs Friday',  dir: 'up',    count: '67 transactions', avg: '$34.93 avg', channels: [{ label: 'In-store', pct: 63, color: '#09757a' }, { label: 'UberEats', pct: 24, color: '#1bdbdb' }, { label: 'DoorDash', pct: 13, color: '#4095e8' }] },
  marcus: { total: '$912',   trend: '+8% vs run rate',  dir: 'up',    count: '25 orders', avg: '$36.48 avg', channels: [{ label: 'Etsy', pct: 34, color: '#09757a' }, { label: 'In-store', pct: 40, color: '#1bdbdb' }, { label: 'Amazon', pct: 20, color: '#4095e8' }, { label: 'Online', pct: 6, color: '#d4dbe0' }] },
  taylor: { total: '$420',   trend: '$680 outstanding', dir: 'flat',  count: '4 transactions', avg: '$105 avg', channels: [{ label: 'Collected', pct: 38, color: '#09757a' }, { label: 'Outstanding', pct: 62, color: '#d4dbe0' }] },
  jamie:  { total: '$312',   trend: 'Best day this week', dir: 'up',  count: '11 transactions', avg: '$28.36 avg', channels: [{ label: 'In-store', pct: 100, color: '#09757a' }] },
  jordan: { total: '$420', trend: '$4,800 outstanding', dir: 'flat', count: '2 transactions', avg: '$210 avg', channels: [{ label: 'Invoicing', pct: 67, color: '#09757a' }, { label: 'Payment Links', pct: 33, color: '#8b5cf6' }] },
}

const WEB_ACTIONS: Record<PersonaId, { urgency: 'critical'|'high'|'normal'; text: string; cta: string }[]> = {
  devon:  [{ urgency: 'critical', text: '3 orders pending fulfillment — must ship by 9 AM', cta: 'Fulfill' }, { urgency: 'high', text: 'Weekender Bag oversold · 2 channels', cta: 'Pause' }, { urgency: 'normal', text: 'Etsy sync restored — inventory resynced', cta: 'Verify' }],
  rosa:   [{ urgency: 'critical', text: 'Pulled Pork still live on menu — 86\'d yesterday', cta: 'Remove' }, { urgency: 'high', text: '6 orders in queue · 2 due in 10 min', cta: 'View queue' }, { urgency: 'normal', text: 'Update tomorrow\'s specials on online menu', cta: 'Edit menu' }],
  marcus: [{ urgency: 'critical', text: 'Brass Door Hook at 0 — still live on Amazon', cta: 'Pause' }, { urgency: 'high', text: 'Etsy sync stale for 14 hours', cta: 'Refresh' }, { urgency: 'normal', text: '1 order approaching SLA cutoff', cta: 'Ship' }],
  taylor: [{ urgency: 'critical', text: 'Riverside Café · INV-041 · $240 · 6 days overdue', cta: 'Call' }, { urgency: 'high', text: 'Blue Bottle Coffee · $280 · due today', cta: 'Remind' }, { urgency: 'normal', text: 'Stonewall Interiors banner due Thursday', cta: 'Schedule' }],
  jamie:  [{ urgency: 'critical', text: 'Lavender Candle sold out — reorder tonight', cta: 'Reorder' }, { urgency: 'normal', text: 'Cedar Soy Candle: 2 left at current velocity', cta: 'Monitor' }],
  jordan: [{ urgency: 'critical', text: 'Maple & Stone Media · $1,200 · 8 days overdue', cta: 'Call' }, { urgency: 'high', text: 'Thornfield Events · $840 · due tomorrow', cta: 'Remind' }, { urgency: 'normal', text: '$420 depositing Monday · weekly schedule', cta: 'View' }],
}

const WEB_STOCK: Record<PersonaId, { name: string; left: number; daily: number; maxDays: number }[]> = {
  devon:  [{ name: 'Leather Weekender Bag', left: 0, daily: 6, maxDays: 5 }, { name: 'Denim Jacket · Indigo', left: 2, daily: 8, maxDays: 5 }, { name: 'Canvas Duffle · Tan', left: 4, daily: 6, maxDays: 5 }],
  rosa:   [{ name: 'Pulled Pork (86\'d)', left: 0, daily: 18, maxDays: 5 }, { name: 'Grilled Chicken Bowl', left: 12, daily: 18, maxDays: 5 }],
  marcus: [{ name: 'Brass Door Hook', left: 0, daily: 8, maxDays: 5 }, { name: 'Cabinet Knob Set', left: 4, daily: 3, maxDays: 5 }, { name: 'Drawer Pull · Antique', left: 3, daily: 2, maxDays: 5 }],
  taylor: [],
  jamie:  [{ name: 'Lavender Candle · 8oz', left: 0, daily: 3, maxDays: 5 }, { name: 'Cedar Soy Candle · 6oz', left: 2, daily: 2, maxDays: 5 }],
  jordan: [],
}

const WEB_PAYOUT: Record<PersonaId, { amount: string; date: string; pending: string; schedule: string }> = {
  devon:  { amount: '$2,847', date: 'Monday, Apr 14', pending: '$420 pending (after cutoff)', schedule: 'Daily payouts' },
  rosa:   { amount: '$1,404', date: 'Monday, Apr 14', pending: '$936 from today pending', schedule: 'Weekly payouts' },
  marcus: { amount: '$547', date: 'Monday, Apr 14', pending: '$365 today pending', schedule: 'Weekly payouts' },
  taylor: { amount: '$420', date: 'Monday, Apr 14', pending: '$0 in transit', schedule: 'Weekly payouts' },
  jamie:  { amount: '$284', date: 'Monday, Apr 14', pending: '$312 today pending', schedule: 'Weekly payouts' },
  jordan: { amount: '$420', date: 'Monday, Apr 28', pending: '$4,800 outstanding in unpaid invoices', schedule: 'Weekly payouts' },
}

const WEB_CHART: Record<PersonaId, { label: string; pct: number; val: string; today?: boolean }[]> = {
  devon:  [{ label: 'Fri', pct: 93, val: '$7.8K' }, { label: 'Sat', pct: 100, val: '$8.4K' }, { label: 'Sun', pct: 62, val: '$5.2K' }, { label: 'Mon', pct: 50, val: '$4.2K' }, { label: 'Tue', pct: 69, val: '$5.8K' }, { label: 'Wed', pct: 58, val: '$4.9K' }, { label: 'Today', pct: 64, val: '$5.3K', today: true }],
  rosa:   [{ label: 'Fri', pct: 79, val: '$2.45K' }, { label: 'Sat', pct: 100, val: '$3.10K' }, { label: 'Sun', pct: 90, val: '$2.80K' }, { label: 'Mon', pct: 58, val: '$1.80K' }, { label: 'Tue', pct: 68, val: '$2.10K' }, { label: 'Wed', pct: 63, val: '$1.95K' }, { label: 'Today', pct: 75, val: '$2.34K', today: true }],
  marcus: [{ label: 'Fri', pct: 88, val: '$1.05K' }, { label: 'Sat', pct: 100, val: '$1.20K' }, { label: 'Sun', pct: 70, val: '$840' }, { label: 'Mon', pct: 52, val: '$620' }, { label: 'Tue', pct: 73, val: '$870' }, { label: 'Wed', pct: 43, val: '$520' }, { label: 'Today', pct: 76, val: '$912', today: true }],
  taylor: [{ label: 'Fri', pct: 100, val: '$680' }, { label: 'Sat', pct: 0, val: '$0' }, { label: 'Sun', pct: 0, val: '$0' }, { label: 'Mon', pct: 0, val: '$0' }, { label: 'Tue', pct: 21, val: '$140' }, { label: 'Wed', pct: 41, val: '$280' }, { label: 'Today', pct: 62, val: '$420', today: true }],
  jamie:  [{ label: 'Fri', pct: 91, val: '$284' }, { label: 'Sat', pct: 85, val: '$265' }, { label: 'Sun', pct: 58, val: '$180' }, { label: 'Mon', pct: 71, val: '$220' }, { label: 'Tue', pct: 77, val: '$240' }, { label: 'Wed', pct: 63, val: '$195' }, { label: 'Today', pct: 100, val: '$312', today: true }],
  jordan: [{ label: 'Fri', pct: 100, val: '$680' }, { label: 'Sat', pct: 0, val: '$0' }, { label: 'Sun', pct: 0, val: '$0' }, { label: 'Mon', pct: 0, val: '$0' }, { label: 'Tue', pct: 29, val: '$200' }, { label: 'Wed', pct: 44, val: '$300' }, { label: 'Today', pct: 62, val: '$420', today: true }],
}

const URGENCY_DOT: Record<'critical'|'high'|'normal', string> = {
  critical: 'bg-red-500',
  high:     'bg-amber-400',
  normal:   'bg-gray-300',
}

const URGENCY_BTN: Record<'critical'|'high'|'normal', string> = {
  critical: 'border-red-200 text-red-600 hover:bg-red-50',
  high:     'border-amber-200 text-amber-700 hover:bg-amber-50',
  normal:   'border-gray-200 text-gray-500 hover:bg-gray-50',
}

interface BriefingPageProps {
  personaId: PersonaId
  onPersonaChange: (id: PersonaId) => void
  onNavigateToAgents?: () => void
}

export default function BriefingPage({ personaId, onPersonaChange: _onPersonaChange, onNavigateToAgents }: BriefingPageProps) {
  const [timeState, setTimeState]   = useState<TimeState>('am')
  const [mobileTab, setMobileTab]   = useState<MobileTab>('updates')
  const [pinnedIds, setPinnedIds]   = useState<Set<string>>(new Set())
  const [viewMode, setViewMode]     = useState<ViewMode>('mobile')

  const { messages, isStreaming, send, reset } = useMockAI(personaId)

  const merchant = MERCHANTS.find(m => m.id === PERSONA_MERCHANT_ID[personaId])!

  // Reset chat and pins when persona changes via the header
  useEffect(() => {
    setPinnedIds(new Set())
    reset()
  }, [personaId])

  function togglePin(id: string) {
    setPinnedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const webFx      = getFixture(personaId, timeState)
  const overrides  = getAgentOverrides(personaId, timeState)
  const trustState = getAgentTrustState(personaId)
  // Apply agent patches onto existing items — no new items added, no duplication
  const patchedItems = webFx.items.map(item =>
    overrides.has(item.id) ? { ...item, ...overrides.get(item.id) } : item
  )
  const rev   = WEB_REVENUE[personaId]
  const pay   = WEB_PAYOUT[personaId]
  const stock = WEB_STOCK[personaId]

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-5">

      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-400">{merchant.tagline}</p>
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1">
          {(['mobile', 'web'] as ViewMode[]).map(v => (
            <button
              key={v}
              onClick={() => setViewMode(v)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                viewMode === v ? 'bg-brand-primary text-white' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {v === 'mobile' ? '📱 Mobile' : '🖥 Web'}
            </button>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════════
          MOBILE VIEW
      ══════════════════════════════════════════ */}
      {viewMode === 'mobile' && (
        <div className="flex gap-6 justify-center flex-wrap">
          {TIME_STATES.map(ts => {
            const fx = getFixture(personaId, ts.id)
            const isSelected = timeState === ts.id
            const feedPinnedIds = isSelected ? pinnedIds : new Set<string>()
            const pinnedItems = fx.items.filter(item => pinnedIds.has(item.id))

            return (
              <div key={ts.id} className="flex flex-col items-center gap-3 flex-none">
                {/* Time badge */}
                <div className={`text-[11px] font-medium px-3 py-1 rounded-full ${ts.badgeClass}`}>
                  {ts.badgeIcon} {fx.time}
                </div>

                {/* Phone shell */}
                <div
                  className={`w-[260px] h-[580px] bg-[#1c1c1e] rounded-[40px] p-[13px] cursor-pointer ring-2 transition-all shadow-[0_8px_32px_rgba(0,0,0,0.18),inset_0_0_0_1px_rgba(255,255,255,0.08)] ${
                    isSelected ? 'ring-brand-primary/50' : 'ring-transparent hover:ring-gray-300'
                  }`}
                  onClick={() => { setTimeState(ts.id) }}
                >
                  <div className="w-full h-full rounded-[30px] overflow-hidden bg-white flex flex-col">

                    {/* Notch */}
                    <div className="w-[64px] h-[8px] bg-[#1c1c1e] rounded-b-[6px] mx-auto mb-[2px]" />

                    {/* Status bar */}
                    <div className="flex justify-between px-4 pb-[3px] text-[9px] font-semibold text-gray-400">
                      <span>{fx.time}</span>
                      <span>●●● WiFi</span>
                    </div>

                    {/* App header */}
                    <div className="px-4 pt-1.5 pb-2 flex items-center gap-2 border-b border-gray-100">
                      <div className="w-[22px] h-[22px] rounded-full flex-none text-[10px] flex items-center justify-center text-white font-bold" style={{ backgroundColor: merchant.color }}>
                        {merchant.avatarInitials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[9px] font-bold text-gray-800 leading-[1.2] truncate">{merchant.businessName}</div>
                        <div className="text-[7px] text-gray-400">Updated · {fx.time}</div>
                      </div>
                      {/* Hamburger menu */}
                      <div className="flex flex-col gap-[3px] flex-none cursor-pointer px-1">
                        <div className="w-[12px] h-[1.5px] bg-gray-400 rounded" />
                        <div className="w-[9px] h-[1.5px] bg-gray-400 rounded" />
                        <div className="w-[12px] h-[1.5px] bg-gray-400 rounded" />
                      </div>
                    </div>

                    {/* Scrollable content area */}
                    <div className="flex-1 overflow-y-auto">
                      {isSelected && mobileTab === 'home' && (
                        <div className="p-3">
                          {pinnedItems.length === 0 ? (
                            <div className="text-center mt-8">
                              <div className="text-2xl mb-2">★</div>
                              <p className="text-[8px] text-gray-400 leading-relaxed">Pin items from Updates<br/>to build your home view.</p>
                            </div>
                          ) : (
                            <div className="flex flex-col gap-2">
                              {pinnedItems.map(item => (
                                <div key={item.id} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                                  <div className="text-[6px] text-gray-400 uppercase tracking-wider mb-1">{item.category}</div>
                                  {item.metric && <div className="text-[16px] font-bold text-gray-900 leading-tight">{item.metric}</div>}
                                  {item.detail && <div className="text-[8px] text-gray-400 mt-1">{item.detail}</div>}
                                  {item.stats && (
                                    <div className="flex gap-3 mt-2">
                                      {item.stats.map(s => (
                                        <div key={s.label}>
                                          <div className="text-[11px] font-bold text-gray-700">{s.value}</div>
                                          <div className="text-[6px] text-gray-400 uppercase tracking-wide">{s.label}</div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {isSelected && mobileTab === 'orders' && (
                        <div className="p-4 text-center mt-8">
                          <div className="text-2xl mb-2">📦</div>
                          <p className="text-[8px] text-gray-400">Orders view</p>
                        </div>
                      )}

                      {isSelected && mobileTab === 'more' && (
                        <div className="p-4 text-center mt-8">
                          <div className="text-2xl mb-2">⋯</div>
                          <p className="text-[8px] text-gray-400">Settings & more</p>
                        </div>
                      )}

                      {/* Updates feed — shown for selected phone OR always for unselected phones */}
                      {(!isSelected || mobileTab === 'updates') && (
                        <>
                          <BriefingFeed
                            fixture={isSelected ? {
                              ...fx,
                              items: fx.items.map(item => {
                                const patch = overrides.get(item.id)
                                return patch ? { ...item, ...patch } : item
                              }),
                            } : fx}
                            pinnedIds={feedPinnedIds}
                            onPin={id => { setTimeState(ts.id); togglePin(id) }}
                          />
                          {isSelected && (
                            <ChatThread messages={messages} isStreaming={isStreaming} />
                          )}
                        </>
                      )}
                    </div>

                    {/* Chat input — shown on all phones in the updates view */}
                    {(!isSelected || mobileTab === 'updates') && (
                      <FeedInput
                        isStreaming={isSelected ? isStreaming : false}
                        onSubmit={isSelected ? send : () => {}}
                      />
                    )}

                    {/* Bottom navigation bar */}
                    <div className="bg-white border-t border-gray-100 flex flex-none">
                      {[
                        { id: 'updates' as MobileTab, icon: '📡', label: 'Updates' },
                        { id: 'home'    as MobileTab, icon: '★',  label: `Home${pinnedIds.size > 0 ? ` ${pinnedIds.size}` : ''}` },
                        { id: 'orders'  as MobileTab, icon: '📦', label: 'Orders' },
                        { id: 'more'    as MobileTab, icon: '⋯',  label: 'More' },
                      ].map(item => {
                        const active = isSelected && mobileTab === item.id
                        return (
                          <button
                            key={item.id}
                            onClick={e => { e.stopPropagation(); setTimeState(ts.id); setMobileTab(item.id) }}
                            className={`flex-1 flex flex-col items-center py-[6px] transition-colors ${active ? 'text-brand-primary' : 'text-gray-300'}`}
                          >
                            <span className="text-[13px] leading-none">{item.icon}</span>
                            <span className="text-[6px] font-medium mt-[2px]">{item.label}</span>
                          </button>
                        )
                      })}
                    </div>

                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ══════════════════════════════════════════
          WEB VIEW — light theme, rich panels
      ══════════════════════════════════════════ */}
      {viewMode === 'web' && (
        <div className="max-w-[1100px] mx-auto">
          {/* Time selector */}
          <div className="flex gap-2 mb-4">
            {TIME_STATES.map(ts => (
              <button
                key={ts.id}
                onClick={() => setTimeState(ts.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  timeState === ts.id ? 'border-brand-primary bg-brand-primary text-white' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                }`}
              >
                {ts.badgeIcon} {getFixture(personaId, ts.id).time}
              </button>
            ))}
          </div>

          {/* Browser frame — light theme */}
          <div className="bg-white rounded-xl overflow-hidden shadow-[0_2px_16px_rgba(0,0,0,0.1)] border border-gray-200">

            {/* Browser chrome */}
            <div className="bg-gray-100 px-4 py-2 flex items-center gap-3 border-b border-gray-200">
              <div className="flex gap-1.5 flex-none">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="flex-1 bg-white border border-gray-200 rounded px-3 py-1 text-[11px] text-gray-400 font-mono">
                dashboard.example.com · {merchant.businessName}
              </div>
            </div>

            <div className="flex" style={{ minHeight: '600px' }}>

              {/* Left sidebar */}
              <div className="w-[160px] flex-none bg-gray-50 border-r border-gray-100 py-4 flex-shrink-0">
                <div className="px-4 pb-4 border-b border-gray-100 mb-2">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-white mb-2" style={{ backgroundColor: merchant.color }}>
                    {merchant.avatarInitials}
                  </div>
                  <div className="text-[11px] font-bold text-gray-800 leading-tight">{merchant.businessName}</div>
                  <div className="text-[9px] text-gray-400 mt-0.5">{merchant.name}</div>
                </div>
                {[
                  { icon: '📡', label: 'Updates', active: true },
                  { icon: '★', label: 'Home' },
                  { icon: '📦', label: 'Orders' },
                  { icon: '🗂', label: 'Catalog' },
                  { icon: '📊', label: 'Analytics' },
                  { icon: '👥', label: 'Customers' },
                  { icon: '⚙', label: 'Settings' },
                ].map(item => (
                  <div key={item.label} className={`flex items-center gap-2.5 px-4 py-2 text-xs cursor-pointer rounded-none transition-colors ${item.active ? 'text-brand-primary bg-white border-r-2 border-brand-primary font-medium' : 'text-gray-500 hover:bg-white hover:text-gray-800'}`}>
                    <span className="text-sm">{item.icon}</span>
                    {item.label}
                  </div>
                ))}
              </div>

              {/* Center — AI Briefing feed */}
              <div className="flex-1 flex flex-col min-w-0 border-r border-gray-100">
                <div className="px-6 py-4 border-b border-gray-100 bg-white">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <h3 className="text-base font-bold text-gray-900">Updates</h3>
                      <p className="text-xs text-gray-400 mt-0.5">{webFx.syncLine}</p>
                    </div>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{patchedItems.length} items</span>
                  </div>
                </div>


                <div className="flex-1 overflow-y-auto">
                  {patchedItems.map(item => {
                    const accentColor: Record<string, string> = {
                      am: 'bg-slate-300', pm: 'bg-slate-300', eve: 'bg-violet-300',
                      alert: 'bg-red-400', warn: 'bg-amber-300', ok: 'bg-emerald-400', dim: 'bg-gray-200'
                    }
                    return (
                      <div key={item.id} className="flex items-stretch px-6 border-b border-gray-50 hover:bg-gray-50/60 transition-colors last:border-0">
                        <div className={`w-[3px] rounded-sm flex-none my-3 mr-4 ${accentColor[item.accent]}`} />
                        <div className="flex-1 py-3.5 min-w-0">
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className="text-[9px] font-semibold tracking-widest uppercase text-gray-400">{item.category}</span>
                            {item.agentId && (
                              <span className="text-[9px] text-gray-500 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded leading-none">
                                {AGENT_ICON[item.agentId]} {item.agentName}
                              </span>
                            )}
                          </div>
                          {item.metric && (
                            <div className={`font-bold text-gray-900 leading-tight ${
                              { lg: 'text-2xl tracking-tight', md: 'text-lg', sm: 'text-sm' }[item.metricSize ?? 'lg']
                            }`}>{item.metric}</div>
                          )}
                          {item.detail && <div className="text-xs text-gray-500 mt-1 leading-relaxed">{item.detail}</div>}
                          {item.stats && item.stats.length > 0 && (
                            <div className="flex gap-5 mt-2">
                              {item.stats.map(s => (
                                <div key={s.label}>
                                  <div className="text-sm font-bold text-gray-700 leading-none">{s.value}</div>
                                  <div className="text-[8px] text-gray-400 uppercase tracking-wider mt-0.5">{s.label}</div>
                                </div>
                              ))}
                            </div>
                          )}
                          {item.alerts && item.alerts.map(a => (
                            <div key={a.text} className="flex items-start gap-2 mt-1.5">
                              <span className="text-[11px] flex-none mt-0.5">{a.icon}</span>
                              <span className="text-xs text-gray-600 leading-snug">{a.text}</span>
                            </div>
                          ))}
                          {item.action && (
                            <button
                              onClick={item.agentId && onNavigateToAgents ? onNavigateToAgents : undefined}
                              className="mt-2 text-xs font-semibold text-brand-primary hover:underline"
                            >
                              {item.action.label}
                            </button>
                          )}
                        </div>
                        {item.pinnable && (
                          <div className="flex items-start pt-3.5 pl-3">
                            <button
                              onClick={() => togglePin(item.id)}
                              className={`text-sm transition-colors ${pinnedIds.has(item.id) ? 'text-brand-primary' : 'text-gray-200 hover:text-brand-primary'}`}
                              aria-label={pinnedIds.has(item.id) ? 'Unpin item' : 'Pin item'}
                            >
                              {pinnedIds.has(item.id) ? '★' : '☆'}
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>


                {/* Chat input */}
                <div className="border-t border-gray-100 px-6 py-3 flex gap-3 items-center bg-white">
                  <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg h-9 px-4 flex items-center">
                    <span className="text-xs text-gray-400">Ask anything about your store…</span>
                  </div>
                  <button className="bg-brand-primary text-white rounded-lg px-4 py-2 text-xs font-semibold hover:opacity-90 transition-opacity">Send ↑</button>
                </div>
              </div>

              {/* Right panel — rich dashboard modules */}
              <div className="w-[280px] flex-none bg-white overflow-y-auto border-l border-gray-100">

                {/* AI Team — right panel shows trust progression only (not order details — those are in the feed) */}
                {trustState.length > 0 && (
                  <div className="p-4 border-b border-gray-100">
                    <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">AI Team</div>
                    <div className="flex flex-col gap-3">
                      {trustState.map(ts => (
                        <div key={ts.agentId}>
                          <div className="flex items-center gap-1.5 mb-1.5">
                            <span className="text-sm">{AGENT_ICON[ts.agentId]}</span>
                            <span className={`text-[10px] font-semibold ${AGENT_LABEL_COLOR[ts.agentId]}`}>{ts.agentName}</span>
                            <span className="text-[9px] text-gray-400 ml-auto">Ask me first</span>
                          </div>
                          {/* Trust dial — 5 small segments */}
                          <div className="flex gap-0.5 h-1.5 mb-1">
                            {[0,1,2,3,4].map(i => (
                              <div key={i} className={`flex-1 rounded-sm ${i < ts.batches ? (ts.agentId === 'fulfillment' ? 'bg-amber-400' : ts.agentId === 'inventory' ? 'bg-indigo-400' : 'bg-blue-400') : 'bg-gray-200'}`} />
                            ))}
                          </div>
                          <p className="text-[9px] text-gray-400">{ts.batches}/5 batches · {5 - ts.batches} more to unlock Notify mode</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Today's Sales module */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Today's Sales</span>
                    <span className={`text-[10px] font-semibold ${rev.dir === 'up' ? 'text-green-600' : rev.dir === 'down' ? 'text-red-500' : 'text-gray-400'}`}>
                      {rev.dir === 'up' ? '↑' : rev.dir === 'down' ? '↓' : '—'} {rev.trend}
                    </span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 tracking-tight">{rev.total}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{rev.count} · {rev.avg}</div>
                  {/* Stacked channel bar */}
                  <div className="flex h-2 rounded-full overflow-hidden gap-px mt-3">
                    {rev.channels.map(c => (
                      <div key={c.label} style={{ width: `${c.pct}%`, backgroundColor: c.color }} />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                    {rev.channels.map(c => (
                      <div key={c.label} className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full flex-none" style={{ backgroundColor: c.color }} />
                        <span className="text-[9px] text-gray-500">{c.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 7-day trend */}
                <div className="p-4 border-b border-gray-100">
                  <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">7-Day Revenue</div>
                  <div className="flex flex-col gap-1.5">
                    {WEB_CHART[personaId].map(d => (
                      <div key={d.label} className="flex items-center gap-2">
                        <div className="text-[9px] text-gray-400 w-7 text-right flex-none">{d.label}</div>
                        <div className="flex-1 h-2 bg-gray-100 rounded-sm overflow-hidden">
                          <div className={`h-full rounded-sm ${d.today ? 'bg-brand-primary' : 'bg-gray-300'}`} style={{ width: `${d.pct}%` }} />
                        </div>
                        <div className="text-[9px] text-gray-500 w-10 text-right flex-none">{d.val}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Required module */}
                <div className="p-4 border-b border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Action Required</span>
                    <span className="text-[9px] font-semibold text-red-500 bg-red-50 px-1.5 py-0.5 rounded">
                      {WEB_ACTIONS[personaId].filter(a => a.urgency === 'critical').length} critical
                    </span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {WEB_ACTIONS[personaId].map((a, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <div className={`w-2 h-2 rounded-full flex-none mt-1 ${URGENCY_DOT[a.urgency]}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-gray-700 leading-snug">{a.text}</p>
                        </div>
                        <button className={`flex-none text-[9px] font-medium border rounded px-1.5 py-0.5 transition-colors ${URGENCY_BTN[a.urgency]}`}>
                          {a.cta}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stock Watch module — only if items exist */}
                {stock.length > 0 && (
                  <div className="p-4 border-b border-gray-100">
                    <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Stock Watch</div>
                    <div className="flex flex-col gap-2.5">
                      {stock.map(s => {
                        const daysLeft = s.daily > 0 ? s.left / s.daily : 99
                        const barPct = Math.min((daysLeft / s.maxDays) * 100, 100)
                        const barColor = daysLeft === 0 ? 'bg-red-400' : daysLeft < 1 ? 'bg-amber-400' : 'bg-emerald-400'
                        return (
                          <div key={s.name}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] text-gray-700 truncate mr-2">{s.name}</span>
                              <span className={`text-[9px] font-semibold flex-none ${daysLeft === 0 ? 'text-red-500' : 'text-gray-500'}`}>
                                {daysLeft === 0 ? 'Out of stock' : `${s.left} left`}
                              </span>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${barPct}%` }} />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Payout Status module */}
                <div className="p-4">
                  <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">Your Money</div>
                  <div className="text-2xl font-bold text-gray-900">{pay.amount}</div>
                  <div className="text-xs text-gray-500 mt-0.5">Deposits {pay.date}</div>
                  <div className="mt-2 text-[10px] text-gray-400">{pay.pending}</div>
                  <div className="mt-1 text-[10px] text-gray-400">{pay.schedule}</div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
