import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  bg?: string;
  text?: string;
  className?: string;
}

export function Badge({ children, bg = '#f5f5f5', text = '#525252', className = '' }: BadgeProps) {
  return (
    <span className={['inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider', className].join(' ')} style={{ backgroundColor: bg, color: text }}>
      {children}
    </span>
  );
}