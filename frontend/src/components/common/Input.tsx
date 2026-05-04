import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label ? <label className="text-[12px] font-bold tracking-wide text-neutral-500 uppercase">{label}</label> : null}
        <input
          ref={ref}
          className={[
            'w-full rounded-md border px-4 py-3 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition-all',
            error ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-100' : 'border-neutral-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-50',
            className,
          ].join(' ')}
          {...props}
        />
        {error ? <span className="text-[12px] font-medium text-red-500 mt-0.5">{error}</span> : null}
      </div>
    );
  }
);
Input.displayName = 'Input';