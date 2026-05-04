import { Check } from 'lucide-react';

interface PricingCardProps { title: string; price: string; period: string; features: string[]; recommended?: boolean; ctaLabel?: string; onCta?: () => void; }

export function PricingCard({ title, price, period, features, recommended, ctaLabel = 'Choose Plan', onCta }: PricingCardProps) {
  return (
    <div className={['relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm transition-all hover:shadow-lg', recommended ? 'ring-2 ring-violet-500' : 'border border-neutral-200'].join(' ')}>
      {recommended && <div className="bg-violet-600 px-4 py-1.5 text-center text-[11px] font-bold uppercase tracking-widest text-white">Most Popular</div>}
      <div className="p-7">
        <h3 className="text-lg font-bold text-neutral-900 font-space">{title}</h3>
        <div className="mt-4 mb-6 flex items-baseline gap-1">
          <span className="text-5xl font-extrabold tracking-tight text-neutral-900 font-space">{price}</span>
          <span className="text-sm font-medium text-neutral-400">/{period}</span>
        </div>
        <ul className="mb-8 flex-1 space-y-3">
          {features.map((feature, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-neutral-600">
              <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50"><Check size={12} className="text-emerald-600" /></div>
              {feature}
            </li>
          ))}
        </ul>
        <button onClick={onCta} className={['w-full rounded-md py-3 text-sm font-bold transition-all', recommended ? 'bg-violet-600 text-white hover:bg-violet-700 shadow-sm' : 'bg-neutral-900 text-white hover:bg-neutral-800 shadow-sm'].join(' ')}>
          {ctaLabel}
        </button>
      </div>
    </div>
  );
}