import type { FeedItem, AccentVariant, MetricColor, MetricSize, AlertVariant, ActionVariant } from '../../fixtures/briefing-fixtures'

// Light theme — 2px accent bar carries color, all text is gray scale
const ACCENT_CLASS: Record<AccentVariant, string> = {
  am:    'bg-slate-300',
  pm:    'bg-slate-300',
  eve:   'bg-violet-300',
  alert: 'bg-red-400',
  warn:  'bg-amber-300',
  ok:    'bg-emerald-400',
  dim:   'bg-gray-200',
}

const CAT_CLASS: Record<AccentVariant, string> = {
  am:    'text-gray-400',
  pm:    'text-gray-400',
  eve:   'text-gray-400',
  alert: 'text-gray-400',
  warn:  'text-gray-400',
  ok:    'text-gray-400',
  dim:   'text-gray-300',
}

const METRIC_COLOR_CLASS: Record<MetricColor, string> = {
  white:  'text-gray-900',
  green:  'text-gray-900',
  red:    'text-gray-900',
  yellow: 'text-gray-800',
  purple: 'text-gray-900',
  muted:  'text-gray-500',
}

const METRIC_SIZE_CLASS: Record<MetricSize, string> = {
  lg: 'text-[22px] font-bold leading-[1.05] tracking-tight',
  md: 'text-[16px] font-bold leading-[1.1]',
  sm: 'text-[12px] font-semibold leading-[1.2]',
}

const ALERT_TEXT_CLASS: Record<AlertVariant, string> = {
  red:    'text-gray-700',
  yellow: 'text-gray-600',
  green:  'text-gray-600',
  dim:    'text-gray-400',
}

const ACTION_CLASS: Record<ActionVariant, string> = {
  red:   'text-[#09757a]',
  blue:  'text-[#09757a]',
  green: 'text-[#09757a]',
}

interface Props {
  item: FeedItem
  isPinned: boolean
  onPin: (id: string) => void
}

export default function BriefingItem({ item, isPinned, onPin }: Props) {
  return (
    <div className="flex items-stretch px-3 border-b border-gray-100 relative last:border-0">
      {/* 2px accent bar */}
      <div className={`w-[2px] rounded-sm flex-none my-[9px] mr-[10px] ${ACCENT_CLASS[item.accent]}`} />

      {/* Body */}
      <div className="flex-1 py-[9px] min-w-0">
        <div className="flex items-center gap-[4px] mb-[3px]">
          <span className={`text-[7px] font-semibold tracking-[0.1em] uppercase ${CAT_CLASS[item.accent]}`}>
            {item.category.toUpperCase()}
          </span>
          {item.agentId && (
            <span className="text-[6px] text-gray-400 bg-gray-100 border border-gray-200 px-[3px] py-[1px] rounded leading-none">
              🤖 {item.agentName}
            </span>
          )}
        </div>

        {item.metric && (
          <div className={`${METRIC_SIZE_CLASS[item.metricSize ?? 'lg']} ${METRIC_COLOR_CLASS[item.metricColor ?? 'white']}`}>
            {item.metric}
          </div>
        )}

        {item.detail && (
          <div className="text-[8px] text-gray-400 leading-[1.5] mt-[2px]">
            {item.detail}
          </div>
        )}

        {item.stats && item.stats.length > 0 && (
          <div className="flex gap-3 mt-1">
            {item.stats.map(s => (
              <div key={s.label} className="flex flex-col">
                <span className="text-[11px] font-bold text-gray-700 leading-none">{s.value}</span>
                <span className="text-[6px] text-gray-400 tracking-[0.05em] uppercase mt-[1px]">{s.label}</span>
              </div>
            ))}
          </div>
        )}

        {item.alerts && item.alerts.length > 0 && (
          <div className="flex flex-col gap-[3px] mt-[3px]">
            {item.alerts.map((a) => (
              <div key={a.text} className="flex items-start gap-[5px]">
                <span className="text-[8px] flex-none mt-[1px]">{a.icon}</span>
                <span className={`text-[7.5px] leading-[1.35] ${ALERT_TEXT_CLASS[a.variant]}`}>{a.text}</span>
              </div>
            ))}
          </div>
        )}

        {item.action && (
          <button className={`inline-block mt-[5px] text-[7.5px] font-semibold tracking-[0.02em] ${ACTION_CLASS[item.action.variant]}`}>
            {item.action.label}
          </button>
        )}
      </div>

      {/* Pin affordance */}
      {item.pinnable && (
        <button
          aria-label={isPinned ? 'Unpin item' : 'Pin item'}
          onClick={() => onPin(item.id)}
          className={`absolute top-[9px] right-3 text-[9px] transition-colors ${isPinned ? 'text-brand-primary' : 'text-gray-300 hover:text-brand-primary'}`}
        >
          {isPinned ? '★' : '☆'}
        </button>
      )}
    </div>
  )
}
