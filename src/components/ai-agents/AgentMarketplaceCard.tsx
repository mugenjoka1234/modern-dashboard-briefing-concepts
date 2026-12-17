'use client'
import { cn } from '../../lib/utils'
import type { AgentType } from './AgentCard'

interface AgentMarketplaceCardProps {
  agentId: AgentType | string
  name: string
  role: string
  desc: string
  capabilities: string[]
  perms: string[]
  trigger?: string
  isHired: boolean
  isRecommended: boolean
  recommendedHeadline?: string
  onHire: () => void
}

const AGENT_ICON: Record<string, string> = {
  fulfillment:             '🚚', inventory: '📦', content: '✏️', ar: '📋', support: '💬',
  'availability-sync':     '🔄',
  'eod-recap':             '📊',
  'payment-link-followup': '💳',
  'chargeback':            '🛡️',
  'review-monitoring':     '⭐',
  'thank-you':             '💌',
  'win-back':              '🎯',
}
const ACCENT_BORDER: Record<string, string> = {
  fulfillment:             'border-l-amber-400',
  inventory:               'border-l-indigo-400',
  content:                 'border-l-teal-500',
  ar:                      'border-l-blue-400',
  support:                 'border-l-green-400',
  'availability-sync':     'border-l-cyan-400',
  'eod-recap':             'border-l-violet-400',
  'payment-link-followup': 'border-l-emerald-400',
  'chargeback':            'border-l-rose-400',
  'review-monitoring':     'border-l-yellow-400',
  'thank-you':             'border-l-pink-400',
  'win-back':              'border-l-orange-400',
}
const ICON_BG: Record<string, string> = {
  fulfillment:             'bg-amber-50 text-amber-700',
  inventory:               'bg-indigo-50 text-indigo-700',
  content:                 'bg-teal-50 text-teal-700',
  ar:                      'bg-blue-50 text-blue-700',
  support:                 'bg-green-50 text-green-700',
  'availability-sync':     'bg-cyan-50 text-cyan-700',
  'eod-recap':             'bg-violet-50 text-violet-700',
  'payment-link-followup': 'bg-emerald-50 text-emerald-700',
  'chargeback':            'bg-rose-50 text-rose-700',
  'review-monitoring':     'bg-yellow-50 text-yellow-700',
  'thank-you':             'bg-pink-50 text-pink-700',
  'win-back':              'bg-orange-50 text-orange-700',
}
const ROLE_COLOR: Record<string, string> = {
  fulfillment:             'text-amber-600',
  inventory:               'text-indigo-600',
  content:                 'text-teal-600',
  ar:                      'text-blue-600',
  support:                 'text-green-600',
  'availability-sync':     'text-cyan-600',
  'eod-recap':             'text-violet-600',
  'payment-link-followup': 'text-emerald-600',
  'chargeback':            'text-rose-600',
  'review-monitoring':     'text-yellow-600',
  'thank-you':             'text-pink-600',
  'win-back':              'text-orange-600',
}

export default function AgentMarketplaceCard({
  agentId, name, role, desc, capabilities, perms, trigger,
  isHired, isRecommended, recommendedHeadline, onHire,
}: AgentMarketplaceCardProps) {
  const isComingSoon = agentId === 'support'
  const accentBorder = ACCENT_BORDER[agentId] ?? 'border-l-gray-300'
  const iconBg = ICON_BG[agentId] ?? 'bg-gray-100 text-gray-600'
  const roleColor = ROLE_COLOR[agentId] ?? 'text-gray-500'
  const icon = AGENT_ICON[agentId] ?? '⚙️'

  return (
    <div className={cn(
      'bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden border-l-4 flex flex-col',
      accentBorder
    )}>
      <div className="px-4 pt-4 pb-3 flex-1">
        {/* Header row: icon + name + trigger */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-base flex-none', iconBg)}>
              {icon}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="text-sm font-semibold text-gray-900 leading-snug">{name}</p>
                {isRecommended && !isComingSoon && (
                  <span className="text-[9px] font-bold bg-[#09757a]/10 text-[#09757a] border border-[#09757a]/20 px-1.5 py-0.5 rounded-full uppercase tracking-wide flex-none">
                    Rec
                  </span>
                )}
                {isComingSoon && (
                  <span className="text-[9px] font-semibold bg-gray-100 text-gray-400 border border-gray-200 px-1.5 py-0.5 rounded-full flex-none">
                    Coming soon
                  </span>
                )}
              </div>
              <p className={cn('text-[11px] font-medium', roleColor)}>{role}</p>
            </div>
          </div>

          {/* Trigger badge */}
          {trigger && (
            <div className="text-right flex-none max-w-[110px]">
              <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider">Runs when</p>
              <p className="text-[10px] text-gray-600 font-medium mt-0.5 leading-snug">{trigger}</p>
            </div>
          )}
        </div>

        {/* Recommended headline callout */}
        {isRecommended && recommendedHeadline && !isComingSoon && (
          <div className="mb-2.5 bg-teal-50 border border-teal-100 rounded-lg px-3 py-2">
            <p className="text-xs text-teal-800 italic leading-snug">"{recommendedHeadline}"</p>
          </div>
        )}

        {/* Description */}
        <p className="text-xs text-gray-500 leading-relaxed mb-3">{desc}</p>

        {/* Capability pills */}
        <div className="flex flex-wrap gap-1.5">
          {capabilities.slice(0, 4).map(cap => (
            <span key={cap} className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-100 font-medium leading-none">
              {cap}
            </span>
          ))}
        </div>
      </div>

      {/* Footer: permissions + CTA */}
      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-3">
        <p className="text-[10px] text-gray-400 leading-snug truncate">{perms.join(' · ')}</p>
        {isHired ? (
          <span className="flex-none text-[10px] font-semibold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded-lg">
            Enabled ✓
          </span>
        ) : isComingSoon ? (
          <span className="flex-none text-[10px] font-semibold text-gray-400 bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-lg">
            Soon
          </span>
        ) : (
          <button
            onClick={onHire}
            className="flex-none text-xs font-semibold bg-[#09757a] text-white px-3.5 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
          >
            Enable →
          </button>
        )}
      </div>
    </div>
  )
}
