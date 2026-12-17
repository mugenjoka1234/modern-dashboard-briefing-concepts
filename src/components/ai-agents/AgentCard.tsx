import { cn } from '../../lib/utils'

export type AgentType = 'fulfillment' | 'inventory' | 'content' | 'ar' | 'support' | 'availability-sync' | 'eod-recap' | 'payment-link-followup' | 'chargeback' | 'review-monitoring' | 'thank-you' | 'win-back'

export interface HiredAgent {
  id: string
  name: string
  type: AgentType
  role: string
  statusText: string
  autonomy: 'ask' | 'notify' | 'auto'
  isAlert: boolean
}

interface AgentCardProps {
  agent: HiredAgent
  onClick: () => void
}

const AGENT_ICON: Record<AgentType, string> = {
  fulfillment:           '🚚', inventory: '📦', content: '✏️', ar: '📋', support: '💬',
  'availability-sync':   '🔄',
  'eod-recap':           '📊',
  'payment-link-followup': '💳',
  'chargeback':          '🛡️',
  'review-monitoring':   '⭐',
  'thank-you':           '💌',
  'win-back':            '🎯',
}
const AGENT_COLORS: Record<AgentType, { text: string; bg: string; border: string }> = {
  fulfillment:             { text: 'text-amber-700',   bg: 'bg-amber-50',   border: 'border-l-amber-400'   },
  inventory:               { text: 'text-indigo-700',  bg: 'bg-indigo-50',  border: 'border-l-indigo-400'  },
  content:                 { text: 'text-teal-700',    bg: 'bg-teal-50',    border: 'border-l-teal-500'    },
  ar:                      { text: 'text-blue-700',    bg: 'bg-blue-50',    border: 'border-l-blue-400'    },
  support:                 { text: 'text-green-700',   bg: 'bg-green-50',   border: 'border-l-green-400'   },
  'availability-sync':     { text: 'text-cyan-700',    bg: 'bg-cyan-50',    border: 'border-l-cyan-400'    },
  'eod-recap':             { text: 'text-violet-700',  bg: 'bg-violet-50',  border: 'border-l-violet-400'  },
  'payment-link-followup': { text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-l-emerald-400' },
  'chargeback':            { text: 'text-rose-700',    bg: 'bg-rose-50',    border: 'border-l-rose-400'    },
  'review-monitoring':     { text: 'text-yellow-700',  bg: 'bg-yellow-50',  border: 'border-l-yellow-400'  },
  'thank-you':             { text: 'text-pink-700',    bg: 'bg-pink-50',    border: 'border-l-pink-400'    },
  'win-back':              { text: 'text-orange-700',  bg: 'bg-orange-50',  border: 'border-l-orange-400'  },
}
const APPROVAL_BADGE: Record<'ask' | 'notify' | 'auto', { label: string; style: string }> = {
  ask:    { label: 'Approve each run',  style: 'bg-amber-50 text-amber-700 border-amber-200' },
  notify: { label: 'Run & notify me',   style: 'bg-teal-50 text-teal-700 border-teal-200'   },
  auto:   { label: 'Run automatically', style: 'bg-green-50 text-green-700 border-green-200' },
}

export default function AgentCard({ agent, onClick }: AgentCardProps) {
  const colors = AGENT_COLORS[agent.type]
  const approval = APPROVAL_BADGE[agent.autonomy]

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onClick() }}
      className={cn(
        'bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden cursor-pointer transition-shadow hover:shadow-md border-l-4',
        colors.border
      )}
      aria-label={`${agent.name}`}
    >
      <div className="px-4 py-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center text-base flex-none', colors.bg)}>
              {AGENT_ICON[agent.type]}
            </div>
            <div className="min-w-0">
              <p className={cn('text-sm font-semibold leading-snug', colors.text)}>{agent.name}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{agent.role}</p>
            </div>
          </div>

          {/* Status dot */}
          <div className="flex items-center gap-1.5 flex-none mt-0.5">
            {agent.isAlert ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                </span>
                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                  Approval needed
                </span>
              </>
            ) : (
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            )}
          </div>
        </div>

        {/* Status text */}
        <p className={cn('text-xs leading-snug mb-3', agent.isAlert ? 'text-amber-700 font-medium' : 'text-gray-400')}>
          {agent.statusText}
        </p>

        {/* Approval setting */}
        <span className={cn('inline-flex items-center text-[10px] font-semibold border px-1.5 py-0.5 rounded-full', approval.style)}>
          {approval.label}
        </span>
      </div>
    </div>
  )
}
