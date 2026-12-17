
interface TextFieldProps {
  label?: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  rows?: number
  isMultiLine?: boolean
  className?: string
}

export function TextField({ label, value, defaultValue, onChange, placeholder, rows = 3, isMultiLine = false, className = '' }: TextFieldProps) {

  

  if (isMultiLine) {
    return (
      <div className={className}>
        {label && <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">{label}</label>}
        <textarea
          value={value}
          defaultValue={defaultValue}
          onChange={e => onChange?.(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400 placeholder-gray-300 leading-relaxed"
        />
      </div>
    )
  }

  return (
    <div className={className}>
      {label && <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-2">{label}</label>}
      <input
        type="text"
        value={value}
        defaultValue={defaultValue}
        onChange={e => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400 placeholder-gray-300"
      />
    </div>
  )
}
