import type { ReactNode, MouseEventHandler } from 'react'

type Variant = 'primary' | 'secondary' | 'tertiary' | 'critical' | 'minimal'
type Size = 'sm' | 'md'

interface ButtonProps {
  variant?: Variant
  size?: Size
  onClick?: MouseEventHandler<HTMLButtonElement>
  onPress?: () => void
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  className?: string
  children?: ReactNode
  'aria-label'?: string
}

// Current implementation class map
const CURRENT_CLASSES: Record<Variant, string> = {
  primary:   'bg-[#09757a] text-white hover:opacity-90 active:scale-[0.98]',
  secondary: 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300',
  tertiary:  'bg-gray-100 text-gray-700 hover:bg-gray-200',
  critical:  'bg-red-600 text-white hover:opacity-90',
  minimal:   'text-gray-500 hover:text-gray-700',
}

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'text-xs px-3 py-1.5 rounded-lg font-semibold',
  md: 'text-sm px-4 py-2.5 rounded-xl font-semibold',
}

export function Button({
  variant = 'primary',
  size = 'md',
  onClick,
  onPress,
  disabled,
  type = 'button',
  className = '',
  children,
  'aria-label': ariaLabel,
}: ButtonProps) {

  

  return (
    <button
      type={type}
      onClick={onClick ?? (onPress ? () => onPress() : undefined)}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`inline-flex items-center justify-center transition-all ${CURRENT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  )
}
