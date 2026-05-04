import { useState, useMemo } from 'react';
import { Search, Package } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Sidebar } from '../../components/layout/Sidebar';
import { Spinner } from '../../components/common/Spinner';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Pagination } from '../../components/common/Pagination';
import { useAdminDeliveries, useResolveDelivery } from '../../hooks/useAdmin';
import { getStatusColor, getStatusLabel } from '../../utils/getStatusColor';
import type { DeliveryStatus } from '../../types/delivery.types';

const allStatuses: DeliveryStatus[] = ['DRAFT', 'BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELAYED', 'FAILED', 'RETURNED'];
const PAGE_SIZE = 10;

export default function AdminDeliveriesPage() {
  const { data: deliveries, isLoading } = useAdminDeliveries();
  const resolveMutation = useResolveDelivery();
  const [resolveId, setResolveId] = useState<number | null>(null);
  const [resolveStatus, setResolveStatus] = useState<DeliveryStatus>('DELIVERED');
  const [resolveNote, setResolveNote] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | 'ALL'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    if (!deliveries) return [];
    return deliveries.filter((d) => {
      const matchesSearch = !search || d.trackingNumber.toLowerCase().includes(search.toLowerCase()) || d.customerEmail.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [deliveries, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleResolve = async () => { if (!resolveId) return; await resolveMutation.mutateAsync({ id: resolveId, data: { status: resolveStatus, note: resolveNote } }); setResolveId(null); setResolveNote(''); };

  return (
    <div className="flex flex-1">
      <Sidebar />
      <PageWrapper>
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Management</p>
            <h1 className="text-3xl font-extrabold text-neutral-900 font-space tracking-tight">All Deliveries</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input type="text" placeholder="Search tracking or email..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} className="h-10 w-60 rounded-xl border border-neutral-200 bg-white pl-10 pr-4 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-50" />
            </div>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as DeliveryStatus | 'ALL'); setCurrentPage(1); }} className="h-10 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-50">
              <option value="ALL">All Status</option>
              {allStatuses.map((s) => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
            </select>
          </div>
        </div>

        {isLoading && <Spinner size={32} />}

        {!isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/50 py-24 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100"><Package size={32} className="text-neutral-300" /></div>
            <p className="text-lg font-bold text-neutral-900 font-space">No deliveries found</p>
            <p className="mt-1 text-sm text-neutral-500">Try adjusting your search or filters</p>
          </div>
        )}

        {!isLoading && filtered.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-100 bg-neutral-50">
                <tr>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Tracking #</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Customer</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Service</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Status</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Charge</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((d) => (
                  <tr key={d.id} className="border-t border-neutral-50 transition-colors hover:bg-neutral-50/60">
                    <td className="px-5 py-3.5 font-semibold text-neutral-900">{d.trackingNumber}</td>
                    <td className="px-5 py-3.5 text-neutral-600">{d.customerEmail}</td>
                    <td className="px-5 py-3.5 text-neutral-600">{d.serviceType}</td>
                    <td className="px-5 py-3.5"><Badge bg={getStatusColor(d.status as DeliveryStatus).bg} text={getStatusColor(d.status as DeliveryStatus).text}>{getStatusLabel(d.status as DeliveryStatus)}</Badge></td>
                    <td className="px-5 py-3.5 text-neutral-600">₹{d.chargeAmount.toFixed(2)}</td>
                    <td className="px-5 py-3.5"><Button variant="secondary" size="sm" onClick={() => setResolveId(d.id)}>Resolve</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </div>
        )}

        <Modal isOpen={!!resolveId} onClose={() => setResolveId(null)} title="Resolve Delivery">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-neutral-400">New Status</label>
              <select value={resolveStatus} onChange={(e) => setResolveStatus(e.target.value as DeliveryStatus)} className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-50">
                {allStatuses.map((s) => <option key={s} value={s}>{getStatusLabel(s)}</option>)}
              </select>
            </div>
            <Input label="Note" placeholder="Optional note" value={resolveNote} onChange={(e) => setResolveNote(e.target.value)} />
            <div className="flex justify-end gap-2"><Button variant="ghost" onClick={() => setResolveId(null)}>Cancel</Button><Button variant="secondary" onClick={handleResolve} isLoading={resolveMutation.isPending}>Update</Button></div>
          </div>
        </Modal>
      </PageWrapper>
    </div>
  );
}