import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Truck, Users, Warehouse, FileText, Ticket } from 'lucide-react';

const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/deliveries', label: 'Deliveries', icon: Truck },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/hubs', label: 'Hubs', icon: Warehouse },
  { to: '/admin/tickets', label: 'Tickets', icon: Ticket },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
];

export function Sidebar() {
  const location = useLocation();
  return (
    <aside className="hidden w-52 shrink-0 flex-col border-r border-neutral-100 bg-white md:flex">
      <div className="p-4 pt-6">
        <div className="mb-6 text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">Admin</div>
        <nav className="flex flex-col gap-0.5">
          {links.map((link) => {
            const active = location.pathname === link.to || (link.to !== '/admin' && location.pathname.startsWith(link.to));
            return (
              <Link key={link.to} to={link.to} className={['flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-all', active ? 'bg-violet-600 text-white shadow-sm' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'].join(' ')}>
                <link.icon size={17} />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}