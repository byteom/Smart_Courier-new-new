interface SpinnerProps { size?: number; className?: string; }

export function Spinner({ size = 24, className = '' }: SpinnerProps) {
  return (
    <div className={['flex items-center justify-center', className].join(' ')}>
      <div className="animate-spin rounded-full border-[3px] border-neutral-200 border-t-violet-600" style={{ width: size, height: size }} />
    </div>
  );
}