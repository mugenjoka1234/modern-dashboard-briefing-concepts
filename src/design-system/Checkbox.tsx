import type { ReactNode } from 'react'

interface CheckboxProps {
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  children?: ReactNode
  className?: string
}

export function Checkbox({ checked, defaultChecked, onChange, children, className = '' }: CheckboxProps) {

  

  return (
    <label className={`flex items-center gap-3 cursor-pointer group ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={e => onChange?.(e.target.checked)}
        className="w-4 h-4 rounded border-gray-300 accent-[#09757a] flex-none"
      />
      {children && <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">{children}</span>}
    </label>
  )
}
