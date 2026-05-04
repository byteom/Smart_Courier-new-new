import type { ReactNode } from 'react';

interface PageWrapperProps { children: ReactNode; className?: string; }

export function PageWrapper({ children, className = '' }: PageWrapperProps) {
  return <main className={['mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-10', className].join(' ')}>{children}</main>;
}