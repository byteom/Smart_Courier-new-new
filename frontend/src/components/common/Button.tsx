import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  isLoading?: boolean;
}

const variantStyles = {
  primary:
    'bg-violet-600 text-white hover:bg-violet-700 font-semibold rounded-md shadow-sm active:scale-[0.98] transition-all',
  secondary:
    'bg-neutral-900 text-white hover:bg-neutral-800 font-semibold rounded-md shadow-sm active:scale-[0.98] transition-all',
  ghost:
    'bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 font-medium rounded-md transition-colors',
  danger:
    'bg-red-500 text-white hover:bg-red-600 font-semibold rounded-md shadow-sm transition-all',
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-[13px]',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-8 py-3 text-base',
};

export function Button({ variant = 'secondary', size = 'md', children, isLoading, className = '', disabled, ...props }: ButtonProps) {
  return (
    <button
      className={['inline-flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed', variantStyles[variant], sizeStyles[size], className].join(' ')}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : null}
      {children}
    </button>
  );
}