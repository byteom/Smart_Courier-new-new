import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, Truck, Shield, Clock, MapPin, BarChart3, Zap, ArrowRight, Package } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import type { RootState } from '../../store';

export default function HomePage() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const handleTrack = (e: React.FormEvent) => { e.preventDefault(); if (trackingNumber.trim()) navigate(`/track/${trackingNumber.trim()}`); };

  const bentoFeatures = [
    { icon: Truck, title: 'Express Delivery', desc: 'Same-day and next-day options for urgent shipments across 120+ cities.', span: '' },
    { icon: Shield, title: 'Insured & Secure', desc: 'Full coverage and tamper-proof packaging for every parcel.', span: '' },
    { icon: Clock, title: 'Real-Time Tracking', desc: 'Monitor your package at every checkpoint with live updates.', span: 'md:col-span-2' },
    { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Cost insights and performance trends.', span: '' },
    { icon: MapPin, title: 'Nationwide Reach', desc: 'From metros to remote towns—we deliver everywhere.', span: '' },
    { icon: Zap, title: 'Instant Booking', desc: 'Create shipments in under 60 seconds with intelligent auto-fill.', span: '' },
  ];

  const steps = [
    { num: '01', title: 'Book', desc: 'Enter shipment details and pick a service.' },
    { num: '02', title: 'Pay', desc: 'Secure checkout with instant confirmation.' },
    { num: '03', title: 'Track', desc: 'Live updates as your parcel moves through hubs.' },
    { num: '04', title: 'Deliver', desc: 'Proof of delivery and final confirmation.' },
  ];

  const testimonials = [
    { name: 'Riya Sharma', role: 'D2C Founder', text: 'We cut logistics costs by 30% after switching. The tracking is incredibly accurate.', initials: 'RS' },
    { name: 'Amit Verma', role: 'Warehouse Manager', text: 'From pickup to proof of delivery, everything is transparent. No more chasing updates.', initials: 'AV' },
    { name: 'Neha Gupta', role: 'E-commerce Lead', text: 'The dashboard makes it worth it—every shipment, cost, and exception in one view.', initials: 'NG' },
  ];

  return (
    <div className="flex flex-col">
      {/* Hero — split screen layout */}
      <section className="relative overflow-hidden bg-neutral-950">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(124,58,237,0.3)_0%,_transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(124,58,237,0.15)_0%,_transparent_60%)]" />
        </div>
        <div className="relative mx-auto max-w-6xl px-6 py-24 md:py-32">
          <div className="flex flex-col items-center text-center md:items-start md:text-left md:max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-semibold text-violet-300 backdrop-blur-sm border border-white/10">
              <Package size={14} />
              Now serving 500+ businesses
            </div>
            <h1 className="mb-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-white md:text-6xl font-space">
              Ship faster.<br />Track better.
            </h1>
            <p className="mb-8 max-w-lg text-lg text-neutral-400">
              Book, track, and manage every shipment from a single dashboard. Built for teams that demand visibility.
            </p>
            <form onSubmit={handleTrack} className="mb-6 flex w-full max-w-md flex-col gap-3 sm:flex-row">
              <div className="flex-1">
                <Input placeholder="Enter tracking number" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} className="h-12 w-full border-neutral-700 bg-neutral-900 text-white placeholder-neutral-500 focus:border-violet-400 focus:ring-violet-400/20" />
              </div>
              <Button type="submit" variant="primary" size="lg" className="h-12 whitespace-nowrap"><Search size={18} className="mr-2" />Track Now</Button>
            </form>
            <div className="flex items-center gap-6 text-sm text-neutral-500">
              <span>No credit card required</span>
              <span className="h-4 w-px bg-neutral-700" />
              <span>Free to start</span>
            </div>
          </div>
        </div>
      </section>

      <PageWrapper>
        {/* Bento feature grid */}
        <section className="mb-20">
          <div className="mb-12 text-center">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-widest text-violet-600">Why CoreLogistics</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-neutral-900 font-space md:text-4xl">Built different,<br />by design</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {bentoFeatures.map((f, i) => (
              <div key={i} className={['group rounded-2xl border border-neutral-200 bg-white p-7 transition-all hover:border-violet-200 hover:shadow-lg', f.span].join(' ')}>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 transition-colors group-hover:bg-violet-100">
                  <f.icon size={22} className="text-violet-600" />
                </div>
                <h3 className="mb-2 text-base font-bold text-neutral-900">{f.title}</h3>
                <p className="text-sm leading-relaxed text-neutral-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works — horizontal stepper */}
        <section className="mb-20">
          <div className="mb-12 text-center">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-widest text-violet-600">How it works</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-neutral-900 font-space md:text-4xl">From click to doorstep</h2>
          </div>
          <div className="relative">
            <div className="absolute left-0 right-0 top-1/2 h-px bg-neutral-200 hidden md:block" />
            <div className="grid gap-6 md:grid-cols-4 relative">
              {steps.map((s) => (
                <div key={s.num} className="relative text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-900 text-lg font-extrabold text-white shadow-md font-space">{s.num}</div>
                  <h3 className="mb-1 text-base font-bold text-neutral-900">{s.title}</h3>
                  <p className="text-sm text-neutral-500">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="mb-20">
          <div className="mb-12 text-center">
            <p className="mb-2 text-[12px] font-bold uppercase tracking-widest text-violet-600">Testimonials</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-neutral-900 font-space md:text-4xl">Loved by teams everywhere</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <div key={i} className="rounded-2xl border border-neutral-200 bg-white p-7">
                <p className="mb-6 text-sm leading-relaxed text-neutral-600">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-600">{t.initials}</div>
                  <div>
                    <div className="text-sm font-bold text-neutral-900">{t.name}</div>
                    <div className="text-[11px] text-neutral-400">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA section */}
        <section className="mb-4 overflow-hidden rounded-3xl bg-neutral-900 px-8 py-16 text-center md:px-16">
          <h2 className="mb-3 text-3xl font-extrabold text-white font-space md:text-4xl">Ready to ship?</h2>
          <p className="mb-8 max-w-md mx-auto text-neutral-400">
            {isAuthenticated
              ? 'Go to your dashboard to create a new shipment.'
              : 'Create your free account and send your first package in minutes.'}
          </p>
          <Button variant="primary" size="lg" onClick={() => navigate(isAuthenticated ? '/dashboard' : '/register')}>
            {isAuthenticated ? 'Go to Dashboard' : 'Start Free'} <ArrowRight size={18} className="ml-2" />
          </Button>
        </section>
      </PageWrapper>
    </div>
  );
}