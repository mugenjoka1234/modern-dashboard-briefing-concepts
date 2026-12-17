
interface MetricsLockupProps {
  label: string
  value: string | number
  delta?: string
  trend?: 'positive' | 'negative' | 'neutral'
  className?: string
}

export function MetricsLockup({ label, value, delta, trend, className = '' }: MetricsLockupProps) {

  

  const deltaColor = trend === 'positive' ? 'text-green-600' : trend === 'negative' ? 'text-red-500' : 'text-gray-400'

  return (
    <div className={`bg-white border border-gray-200 rounded-xl px-4 py-3 ${className}`}>
      <p className={`text-2xl font-bold leading-none ${trend === 'positive' ? 'text-[#09757a]' : trend === 'negative' ? 'text-amber-600' : 'text-gray-900'}`}>
        {value}
      </p>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mt-1">{label}</p>
      {delta && <p className={`text-xs mt-0.5 ${deltaColor}`}>{delta}</p>}
    </div>
  )
}
