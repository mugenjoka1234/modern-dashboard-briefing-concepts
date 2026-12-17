
interface SegmentedControllerProps {
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  size?: 'sm' | 'md' | 'lg'
}

export function SegmentedController({ value, onChange, options }: SegmentedControllerProps) {

  

  return (
    <div className="flex gap-1 bg-gray-100 rounded-full p-0.5">
      {options.map(opt => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all ${value === opt.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
