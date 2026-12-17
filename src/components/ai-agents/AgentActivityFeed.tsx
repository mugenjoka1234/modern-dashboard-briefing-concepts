import { getAgentActivity } from '../../data/mock-data'

interface AgentActivityFeedProps {
  merchantId: string
}

const AGENT_ICON: Record<string, string> = {
  fulfillment: '🚚',
  inventory: '📦',
  content: '✏️',
  ar: '📋',
  support: '💬',
}

const AGENT_BADGE_COLORS: Record<string, string> = {
  fulfillment: 'bg-amber-50 text-amber-700 border-amber-200',
  inventory:   'bg-indigo-50 text-indigo-700 border-indigo-200',
  ar:          'bg-blue-50 text-blue-700 border-blue-200',
  content:     'bg-teal-50 text-teal-700 border-teal-200',
  support:     'bg-green-50 text-green-700 border-green-200',
}

// Additional mock items to enrich the feed for demo purposes
const EXTRA_ITEMS = [
  {
    id: 'extra-1',
    agentId: 'content',
    agentName: 'Content drafts',
    action: 'Drafted Instagram post for Summer Sale',
    detail: 'Caption + 3 image suggestions ready. Tap to review.',
    status: 'done' as const,
    age: '2 hr ago',
    undoMinutesLeft: undefined,
  },
  {
    id: 'extra-2',
    agentId: 'inventory',
    agentName: 'Low-stock reorder',
    action: 'Flagged Ceramic Mug Set at 1 day of stock',
    detail: '5 units left · selling 5/day · reorder before tomorrow.',
    status: 'needs-review' as const,
    age: '1 hr ago',
    undoMinutesLeft: undefined,
  },
  {
    id: 'extra-3',
    agentId: 'fulfillment',
    agentName: 'Order fulfillment',
    action: 'Shipped 7 orders',
    detail: 'USPS Priority · all labels submitted · tracking active.',
    status: 'done' as const,
    age: '30 min ago',
    undoMinutesLeft: 15,
  },
]

export default function AgentActivityFeed({ merchantId }: AgentActivityFeedProps) {
  const liveItems = getAgentActivity(merchantId)

  // Merge live + extra, sort extra to top for demo richness
  const allItems = [...EXTRA_ITEMS, ...liveItems]

  const doneCount = allItems.filter(i => i.status === 'done').length
  const reviewCount = allItems.filter(i => i.status === 'needs-review').length

  if (allItems.length === 0) {
    return (
      <div className="text-sm text-gray-400 text-center py-12">
        No runs yet. Your tasks will log activity here.
      </div>
    )
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Task activity
          </p>
          {reviewCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border font-semibold bg-amber-50 text-amber-700 border-amber-200">
              {reviewCount} pending
            </span>
          )}
          {doneCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border font-semibold bg-green-50 text-green-700 border-green-200">
              {doneCount} done
            </span>
          )}
        </div>
        <span className="text-xs text-gray-400">{allItems.length} actions</span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-gray-100">
        {allItems.map(item => {
          const isDone = item.status === 'done'
          const leftBorder = isDone ? 'border-l-green-400' : 'border-l-amber-400'
          const badgeColor = AGENT_BADGE_COLORS[item.agentId] ?? 'bg-gray-100 text-gray-600 border-gray-200'
          const icon = AGENT_ICON[item.agentId] ?? '🤖'

          return (
            <div key={item.id} className={`pl-4 pr-5 py-4 border-l-4 ${leftBorder}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  {/* Agent badge */}
                  <div className="mb-1.5">
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${badgeColor}`}>
                      {icon} {item.agentName}
                      {isDone && <span className="ml-1 opacity-60">· done</span>}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 leading-snug">{item.action}</p>
                  <p className="text-xs text-gray-500 mt-1 leading-snug">{item.detail}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{item.age}</p>
                </div>

                {isDone ? (
                  <button className="flex-none text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600 transition-all whitespace-nowrap">
                    Undo {item.undoMinutesLeft != null ? `${item.undoMinutesLeft}m` : ''}
                  </button>
                ) : (
                  <button className="flex-none text-xs px-3 py-1.5 rounded-lg font-semibold bg-[#09757a] text-white hover:opacity-90 transition-all">
                    Review →
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
