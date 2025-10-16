// src/components/ui/Button.tsx
import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  disabled,
  ...props 
}) => {
  // Base styles với modern design
  const baseStyles = `
    relative inline-flex items-center justify-center
    font-semibold rounded-xl
    transition-all duration-300 ease-in-out
    focus:outline-none focus:ring-4 focus:ring-offset-2
    disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none
    active:scale-95
    ${fullWidth ? 'w-full' : ''}
    ${isLoading ? 'cursor-wait' : ''}
  `
  
  // Variant styles - Modern gradients & effects
  const variants = {
    primary: `
      bg-gradient-to-r from-blue-600 to-indigo-600 
      hover:from-blue-700 hover:to-indigo-700
      text-white shadow-lg shadow-blue-500/30
      hover:shadow-xl hover:shadow-blue-600/40
      focus:ring-blue-500/50
      border-2 border-transparent
    `,
    secondary: `
      bg-white text-slate-700
      border-2 border-slate-300 
      hover:border-slate-400 hover:bg-slate-50
      shadow-sm hover:shadow-md
      focus:ring-slate-400/50
    `,
    success: `
      bg-gradient-to-r from-emerald-600 to-teal-600
      hover:from-emerald-700 hover:to-teal-700
      text-white shadow-lg shadow-emerald-500/30
      hover:shadow-xl hover:shadow-emerald-600/40
      focus:ring-emerald-500/50
      border-2 border-transparent
    `,
    danger: `
      bg-gradient-to-r from-red-600 to-rose-600
      hover:from-red-700 hover:to-rose-700
      text-white shadow-lg shadow-red-500/30
      hover:shadow-xl hover:shadow-red-600/40
      focus:ring-red-500/50
      border-2 border-transparent
    `,
    ghost: `
      bg-transparent text-slate-700
      hover:bg-slate-100
      border-2 border-transparent
      focus:ring-slate-400/50
    `,
    outline: `
      bg-transparent
      border-2 border-blue-600 text-blue-600
      hover:bg-blue-50 hover:border-blue-700
      focus:ring-blue-500/50
    `
  }

  // Size styles
  const sizes = {
    sm: 'px-4 py-2 text-sm gap-2',
    md: 'px-6 py-3 text-base gap-2.5',
    lg: 'px-8 py-4 text-lg gap-3',
    xl: 'px-10 py-5 text-xl gap-3.5'
  }

  // Loading spinner component
  const LoadingSpinner = () => (
    <svg 
      className="animate-spin h-5 w-5" 
      xmlns="http://www.w3.org/2000/svg" 
      fill="none" 
      viewBox="0 0 24 24"
    >
      <circle 
        className="opacity-25" 
        cx="12" 
        cy="12" 
        r="10" 
        stroke="currentColor" 
        strokeWidth="4"
      />
      <path 
        className="opacity-75" 
        fill="currentColor" 
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  )

  return (
    <button 
      className={`
        ${baseStyles} 
        ${variants[variant]} 
        ${sizes[size]} 
        ${className}
      `}
      disabled={disabled || isLoading}
      {...props}
    >
      {/* Loading state */}
      {isLoading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <LoadingSpinner />
        </span>
      )}
      
      {/* Content wrapper - hides when loading */}
      <span className={`flex items-center justify-center gap-inherit ${isLoading ? 'invisible' : ''}`}>
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        {children}
        {rightIcon && <span className="flex-shrink-0">{rightIcon}</span>}
      </span>
    </button>
  )
}

// Button Group Component - Bonus
interface ButtonGroupProps {
  children: React.ReactNode
  className?: string
  orientation?: 'horizontal' | 'vertical'
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({ 
  children, 
  className = '',
  orientation = 'horizontal'
}) => {
  return (
    <div 
      className={`
        inline-flex 
        ${orientation === 'horizontal' ? 'flex-row' : 'flex-col'}
        rounded-xl overflow-hidden shadow-md
        ${className}
      `}
    >
      {React.Children.map(children, (child, index) => {
        if (React.isValidElement<ButtonProps>(child)) {
          const existingClassName = (child.props as any).className || ''
          return React.cloneElement(child, {
            ...child.props,
            className: `
              ${existingClassName} 
              ${orientation === 'horizontal' ? 'rounded-none' : 'rounded-none'}
              ${index === 0 && orientation === 'horizontal' ? 'rounded-l-xl' : ''}
              ${index === 0 && orientation === 'vertical' ? 'rounded-t-xl' : ''}
              ${index === React.Children.count(children) - 1 && orientation === 'horizontal' ? 'rounded-r-xl' : ''}
              ${index === React.Children.count(children) - 1 && orientation === 'vertical' ? 'rounded-b-xl' : ''}
            `
          })
        }
        return child
      })}
    </div>
  )
}

// Icon Button Component - Bonus
interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  isRound?: boolean
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  variant = 'ghost',
  size = 'md',
  isRound = false,
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'p-2 text-sm',
    md: 'p-3 text-base',
    lg: 'p-4 text-lg'
  }

  const variantClasses = {
    primary: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg',
    secondary: 'bg-white text-slate-700 border-2 border-slate-300 hover:bg-slate-50',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100'
  }

  return (
    <button
      className={`
        inline-flex items-center justify-center
        transition-all duration-300
        focus:outline-none focus:ring-4 focus:ring-offset-2
        disabled:opacity-60 disabled:cursor-not-allowed
        active:scale-95
        ${isRound ? 'rounded-full' : 'rounded-xl'}
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${className}
      `}
      {...props}
    >
      {icon}
    </button>
  )
}