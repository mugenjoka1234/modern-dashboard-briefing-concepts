import { useState } from 'react'
import { MERCHANTS, TIER_LABELS } from './data/merchants'
import { getMockData, getAgentActivity } from './data/mock-data'
import type { ActionItem } from './data/mock-data'
import AgentActivity from './components/modules/AgentActivity'
import AgentPage from './pages/AgentPage'
import { scoreModules } from './personalization/engine'
import TodaysPulse from './components/modules/TodaysPulse'
import ActionRequired from './components/modules/ActionRequired'
import PayoutStatus from './components/modules/PayoutStatus'
import ChargebackAlert from './components/modules/ChargebackAlert'
import StockWatch from './components/modules/StockWatch'
import ChannelStatus from './components/modules/ChannelStatus'
import TopMovers from './components/modules/TopMovers'
import FulfillmentQueue from './components/modules/FulfillmentQueue'
import EODSummary from './components/modules/EODSummary'
import InvoiceQueue from './components/modules/InvoiceQueue'
import FlowModal from './components/flows/FlowModal'
import InStoreSnapshot from './components/modules/InStoreSnapshot'
import BriefingPage, { PERSONA_MERCHANT_ID } from './pages/BriefingPage'
import type { PersonaId } from './fixtures/briefing-fixtures'
import ReportsPage from './pages/ReportsPage'
import DetailShell from './components/detail/DetailShell'
import type { DetailSheet } from './components/detail/DetailShell'
import SalesDetail from './components/detail/SalesDetail'
import MoneyJourneyDetail from './components/detail/MoneyJourneyDetail'
import StockDetail from './components/detail/StockDetail'
import FulfillmentDetail from './components/detail/FulfillmentDetail'
import ARAgingDetail from './components/detail/ARAgingDetail'

type View =
  | 'dashboard'
  | 'reports'
  | 'briefing'
  | 'ai-agents'

const NAV: { id: View; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'reports',   label: 'Reports' },
  { id: 'briefing',  label: 'AI Briefing' },
  { id: 'ai-agents', label: 'Tasks' },
]

export default function App() {
  const [view, setView] = useState<View>('dashboard')
  const [selectedId, setSelectedId] = useState('grower-retail')
  const [personaId, setPersonaId] = useState<PersonaId>('marcus')
  const [activeFlow, setActiveFlow] = useState<ActionItem | null>(null)
  const [hiredAgents, setHiredAgents] = useState<string[]>([])
  const [activeSheet, setActiveSheet] = useState<DetailSheet | null>(null)

  function handleHireAgent(agentId: string) {
    setHiredAgents(prev => prev.includes(agentId) ? prev : [...prev, agentId])
  }

  // Derive personaId from selectedId so the unified selector drives both views
  const merchantToPersona = Object.fromEntries(
    Object.entries(PERSONA_MERCHANT_ID).map(([pid, mid]) => [mid, pid as PersonaId])
  )

  function handleMerchantSelect(merchantId: string) {
    setSelectedId(merchantId)
    const pid = merchantToPersona[merchantId]
    if (pid) setPersonaId(pid)
  }

  const agentAttentionCount = getAgentActivity(selectedId).filter(i => i.status === 'needs-review').length

  const merchant = MERCHANTS.find(m => m.id === selectedId)!
  const data         = getMockData(selectedId)
  const agentActivity = getAgentActivity(selectedId)
  const modules      = scoreModules(merchant)

  const summaryModules = modules.filter(m => m.zone === 'summary')
  const streamModules = modules.filter(m => m.zone === 'stream')

  const renderModule = (moduleId: string) => {
    switch (moduleId) {
      case 'todays_pulse':
        return <TodaysPulse key="todays_pulse" sales={data.sales} merchant={merchant} onDetail={() => setActiveSheet('sales')} />
      case 'in_store_snapshot':
        return data.inStore
          ? <InStoreSnapshot key="in_store_snapshot" data={data.inStore} />
          : null
      case 'action_required':
        return <ActionRequired key="action_required" actions={data.actions} onFlow={setActiveFlow} />
      case 'agent_activity':
        return <AgentActivity key="agent_activity" items={agentActivity} />
      case 'payout_status':
        return <PayoutStatus key="payout_status" payout={data.payout} onDetail={() => setActiveSheet('money-journey')} />
      case 'chargeback_alert':
        return <ChargebackAlert key="chargeback_alert" disputes={data.disputes} onFlow={setActiveFlow} />
      case 'stock_watch':
        return <StockWatch key="stock_watch" items={data.stock} onFlow={setActiveFlow} onDetail={() => setActiveSheet('stock')} />
      case 'channel_status':
        return <ChannelStatus key="channel_status" channels={data.channels} onFlow={setActiveFlow} />
      case 'top_movers':
        return <TopMovers key="top_movers" movers={data.topMovers} />
      case 'fulfillment_queue':
        return <FulfillmentQueue key="fulfillment_queue" items={data.fulfillment} onFlow={setActiveFlow} onDetail={() => setActiveSheet('fulfillment')} />
      case 'eod_summary':
        return <EODSummary key="eod_summary" eod={data.eod} />
      case 'invoice_queue':
        return <InvoiceQueue key="invoice_queue" sales={data.sales} actions={data.actions} onFlow={setActiveFlow} onDetail={() => setActiveSheet('ar-aging')} />
      default:
        return null
    }
  }

  // Header has two rows: main bar (~48px) + nav bar (~44px) = ~92px sticky offset
  const HEADER_H = 'top-[92px]'

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Top bar ── */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
        {/* Row 1: Logo + merchant selector + date */}
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand-primary flex items-center justify-center flex-none">
              <span className="text-xs font-black text-white">D</span>
            </div>
            <span className="text-sm font-bold text-gray-900 tracking-tight">Dashboard Concepts</span>
            <span className="text-[10px] text-gray-400 bg-gray-100 border border-gray-200 px-1.5 py-0.5 rounded font-mono">
              CONCEPT
            </span>
          </div>

          {/* Merchant selector — desktop, always visible */}
          <div className="hidden md:flex items-center gap-1.5">
            {MERCHANTS.map(m => (
              <button
                key={m.id}
                onClick={() => handleMerchantSelect(m.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                  selectedId === m.id
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50 hover:text-brand-primary hover:border-gray-300'
                }`}
              >
                <div
                  className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold text-white flex-none"
                  style={{ backgroundColor: m.color }}
                >
                  {m.avatarInitials}
                </div>
                <span className="font-medium">{m.name}</span>
              </button>
            ))}
          </div>

          <span className="text-xs text-gray-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </div>

        {/* Row 2: Navigation tabs */}
        <div className="border-t border-gray-100">
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 flex items-center gap-0">
            {NAV.map(n => (
              <button
                key={n.id}
                onClick={() => setView(n.id)}
                className={`relative px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px ${
                  view === n.id
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                {n.label}
                {n.id === 'ai-agents' && agentAttentionCount > 0 && (
                  <span className="ml-1.5 text-[10px] font-bold bg-[#09757a] text-white px-1.5 py-0.5 rounded-full">
                    {agentAttentionCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile merchant selector — always visible */}
        <div className="md:hidden border-t border-gray-100 overflow-x-auto no-scrollbar">
          <div className="flex gap-1.5 px-4 py-2.5">
            {MERCHANTS.map(m => (
              <button
                key={m.id}
                onClick={() => handleMerchantSelect(m.id)}
                className={`flex-none flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all ${
                  selectedId === m.id
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'
                }`}
              >
                <div
                  className="w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold text-white flex-none"
                  style={{ backgroundColor: m.color }}
                >
                  {m.avatarInitials}
                </div>
                <span className="font-medium">{m.name}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {view === 'reports' && <ReportsPage merchant={merchant} data={data} />}
      {view === 'briefing' && (
        <div className="min-h-screen bg-gray-50">
          <BriefingPage
            personaId={personaId}
            onPersonaChange={setPersonaId}
            onNavigateToAgents={() => setView('ai-agents')}
          />
        </div>
      )}
      {view === 'ai-agents' && (
        <AgentPage
          merchantId={selectedId}
          hiredAgents={hiredAgents}
          onHireAgent={handleHireAgent}
        />
      )}

      {/* ── Dashboard body ── */}
      {view === 'dashboard' && <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-5">

        {/* Merchant context */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">
              {merchant.businessName}
            </h1>
            <p className="text-sm text-gray-400 mt-0.5">{merchant.tagline}</p>
          </div>
          <span className="text-xs text-gray-400 bg-white border border-gray-200 px-2.5 py-1 rounded-full">
            {TIER_LABELS[merchant.tier]}
          </span>
        </div>

        {/* ── Two-zone layout ──
            Mobile:  single column, summary first then stream
            Desktop: left rail (sticky summary) + right stream (scrolls)
        ── */}
        <div className="flex flex-col md:flex-row gap-4 items-start">

          {/* Left rail: financial summary — sticky on desktop */}
          <aside className={`w-full md:w-72 lg:w-80 flex-none md:sticky ${HEADER_H} space-y-3`}>
            {summaryModules.map(m => renderModule(m.id))}
          </aside>

          {/* Right: action & operations stream */}
          <div className="flex-1 min-w-0 space-y-3">
            {agentActivity.length > 0 && renderModule('agent_activity')}
            {streamModules.map(m => renderModule(m.id))}
          </div>

        </div>
      </div>}

      {/* ── Flow modal ── */}
      {activeFlow && (
        <FlowModal item={activeFlow} merchant={merchant} onClose={() => setActiveFlow(null)} />
      )}

      {/* ── Detail sheet overlay ── */}
      {activeSheet && (
        <DetailShell sheet={activeSheet} onClose={() => setActiveSheet(null)}>
          {activeSheet === 'sales' && (
            <SalesDetail merchant={merchant} sales={data.sales} topMovers={data.topMovers} />
          )}
          {activeSheet === 'money-journey' && (
            <MoneyJourneyDetail payout={data.payout} sales={data.sales} />
          )}
          {activeSheet === 'stock' && (
            <StockDetail stock={data.stock} merchant={merchant} />
          )}
          {activeSheet === 'fulfillment' && (
            <FulfillmentDetail fulfillment={data.fulfillment} />
          )}
          {activeSheet === 'ar-aging' && (
            <ARAgingDetail merchantId={selectedId} />
          )}
        </DetailShell>
      )}
    </div>
  )
}
