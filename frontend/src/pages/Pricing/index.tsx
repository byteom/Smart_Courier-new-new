import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { PricingCard } from '../../components/ui/PricingCard';

const plans = [
  { title: 'Domestic Standard', price: '₹9', period: 'shipment', features: ['Delivery within 3-5 business days', 'Real-time tracking', 'Email notifications', 'Standard support'], recommended: false },
  { title: 'Express', price: '₹19', period: 'shipment', features: ['Delivery within 1-2 business days', 'Real-time tracking', 'SMS + Email notifications', 'Priority support', 'Free pickup scheduling'], recommended: true },
  { title: 'International', price: '₹49', period: 'shipment', features: ['Delivery within 5-10 business days', 'Customs documentation help', 'Real-time tracking', 'Dedicated account manager', 'Insurance included'], recommended: false },
];

export default function PricingPage() {
  const navigate = useNavigate();
  return (
    <PageWrapper>
      <div className="mx-auto max-w-5xl">
        <div className="mb-14 text-center">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Pricing</p>
          <h1 className="mb-3 text-4xl font-extrabold text-neutral-900 font-space tracking-tight">Simple, transparent pricing</h1>
          <p className="text-neutral-500">No hidden fees. No surprises. Pick a plan and start shipping today.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => <PricingCard key={plan.title} {...plan} ctaLabel="Get Started" onCta={() => navigate('/register')} />)}
        </div>
        <div className="mt-16 rounded-2xl border border-neutral-200 bg-white p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50"><CheckCircle size={24} className="text-violet-600" /></div>
          <h3 className="mb-2 text-xl font-bold text-neutral-900 font-space">Need a custom plan?</h3>
          <p className="mx-auto max-w-md text-sm text-neutral-500">For high-volume shippers or enterprise needs, we offer tailored solutions with dedicated support.</p>
        </div>
      </div>
    </PageWrapper>
  );
}