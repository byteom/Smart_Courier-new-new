import { PageWrapper } from '../../components/layout/PageWrapper';
import { Sidebar } from '../../components/layout/Sidebar';
import { Spinner } from '../../components/common/Spinner';
import { useAdminDashboard } from '../../hooks/useAdmin';
import { formatDateTime } from '../../utils/formatDate';
import { Truck, Warehouse, Users, Package } from 'lucide-react';

export default function AdminDashboardPage() {
  const { data, isLoading } = useAdminDashboard();

  return (
    <div className="flex flex-1">
      <Sidebar />
      <PageWrapper>
        <div className="mb-10">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Overview</p>
          <h1 className="text-3xl font-extrabold text-neutral-900 font-space tracking-tight">Dashboard</h1>
        </div>

        {isLoading && <Spinner size={32} />}

        {data && (
          <>
            <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Deliveries', value: data.totalDeliveries, icon: Package, accent: 'violet' },
                { label: 'Total Hubs', value: data.totalHubs, icon: Warehouse, accent: 'violet' },
                { label: 'Total Users', value: data.totalUsers, icon: Users, accent: 'violet' },
                { label: 'In Transit', value: data.deliveryStatusCounts['IN_TRANSIT'] || 0, icon: Truck, accent: 'violet' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-neutral-200 bg-white p-5">
                  <div className="mb-3 flex items-center gap-3">
                    <div className={['flex h-10 w-10 items-center justify-center rounded-xl', `bg-${stat.accent}-50`].join(' ')}><stat.icon size={20} className="text-violet-600" /></div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">{stat.label}</span>
                  </div>
                  <div className="text-3xl font-extrabold text-neutral-900 font-space">{stat.value}</div>
                </div>
              ))}
            </div>

            <div className="mb-8 rounded-2xl border border-neutral-200 bg-white p-6">
              <p className="mb-5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Delivery Status Breakdown</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Object.entries(data.deliveryStatusCounts).map(([status, count]) => (
                  <div key={status} className="rounded-xl border border-neutral-200 p-4">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">{status}</div>
                    <div className="mt-1 text-xl font-extrabold text-neutral-900 font-space">{count}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-200 bg-white p-6">
              <p className="mb-5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Recent Tracking Events</p>
              <div className="flex flex-col gap-3">
                {data.recentTrackingEvents.length === 0 && <p className="text-sm text-neutral-500">No recent events.</p>}
                {data.recentTrackingEvents.map((event, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl border border-neutral-200 p-4">
                    <div>
                      <div className="text-sm font-bold text-neutral-900">{event.trackingNumber}</div>
                      <div className="text-xs text-neutral-500">{event.status}{event.location ? ` · ${event.location}` : ''}</div>
                    </div>
                    <span className="text-xs font-medium text-neutral-400">{formatDateTime(event.eventTime)}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </PageWrapper>
    </div>
  );
}