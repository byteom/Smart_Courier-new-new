import { Package } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-neutral-950 text-neutral-400">
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-8">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2.5 mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600"><Package className="text-white" size={20} /></div>
            <span className="text-xl font-bold tracking-tight text-white font-space">CoreLogistics</span>
          </div>
          <p className="max-w-md mx-auto text-sm leading-relaxed">Modern logistics infrastructure for teams that move fast. Track, manage, and deliver with confidence.</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-neutral-500">Product</h4>
            <ul className="space-y-2 text-sm"><li><Link to="/" className="hover:text-white transition-colors">Home</Link></li><li><Link to="/track" className="hover:text-white transition-colors">Track</Link></li><li><Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link></li><li><Link to="/dashboard" className="hover:text-white transition-colors">Dashboard</Link></li></ul>
          </div>
          <div>
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-neutral-500">Services</h4>
            <ul className="space-y-2 text-sm"><li>Domestic</li><li>Express</li><li>International</li><li>Hub Network</li></ul>
          </div>
          <div>
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-neutral-500">Company</h4>
            <ul className="space-y-2 text-sm"><li>About</li><li>Careers</li><li>Blog</li><li>Press</li></ul>
          </div>
          <div>
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-widest text-neutral-500">Legal</h4>
            <ul className="space-y-2 text-sm"><li>Privacy</li><li>Terms</li><li>Security</li><li>Compliance</li></ul>
          </div>
        </div>
        <div className="border-t border-neutral-800 pt-6 text-center text-xs text-neutral-600">
          &copy; {new Date().getFullYear()} CoreLogistics. All rights reserved.
        </div>
      </div>
    </footer>
  );
}