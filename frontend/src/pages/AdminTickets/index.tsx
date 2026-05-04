import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Ticket } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Sidebar } from '../../components/layout/Sidebar';
import { Spinner } from '../../components/common/Spinner';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Pagination } from '../../components/common/Pagination';
import { useAllTickets, useUpdateTicketStatus } from '../../hooks/useSupport';
import { formatDate } from '../../utils/formatDate';
import type { TicketStatus } from '../../types/support.types';

const statusColors: Record<TicketStatus, { bg: string; text: string }> = {
  OPEN: { bg: '#ede9fe', text: '#6d28d9' },
  IN_PROGRESS: { bg: '#fef3c7', text: '#92400e' },
  RESOLVED: { bg: '#d1fae5', text: '#065f46' },
  CLOSED: { bg: '#f5f5f5', text: '#737373' },
};

const statusLabel: Record<TicketStatus, string> = { OPEN: 'Open', IN_PROGRESS: 'In Progress', RESOLVED: 'Resolved', CLOSED: 'Closed' };
const PAGE_SIZE = 10;

interface ConfirmModalProps { isOpen: boolean; title: string; message: string; confirmText: string; onConfirm: () => void; onCancel: () => void; isLoading?: boolean; }

function ConfirmModal({ isOpen, title, message, confirmText, onConfirm, onCancel, isLoading }: ConfirmModalProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-7 shadow-2xl">
        <h3 className="mb-2 text-lg font-bold text-neutral-900 font-space">{title}</h3>
        <p className="mb-6 text-sm text-neutral-500">{message}</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>
          <Button variant="secondary" size="sm" onClick={onConfirm} isLoading={isLoading}>{confirmText}</Button>
        </div>
      </div>
    </div>
  );
}

export default function AdminTicketsPage() {
  const { data: tickets, isLoading } = useAllTickets();
  const updateStatus = useUpdateTicketStatus();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'ALL'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean; ticketId: number; newStatus: TicketStatus; title: string; message: string; confirmText: string; }>({ isOpen: false, ticketId: 0, newStatus: 'OPEN', title: '', message: '', confirmText: '' });

  const filtered = useMemo(() => {
    if (!tickets) return [];
    return tickets.filter((t) => {
      const matchesSearch = !search || t.subject.toLowerCase().includes(search.toLowerCase()) || t.customerEmail.toLowerCase().includes(search.toLowerCase()) || t.trackingNumber.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [tickets, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openConfirm = (ticketId: number, newStatus: TicketStatus) => {
    const configs: Record<TicketStatus, { title: string; message: string; confirmText: string }> = {
      OPEN: { title: 'Reopen Ticket', message: 'Are you sure you want to reopen this ticket?', confirmText: 'Reopen' },
      IN_PROGRESS: { title: 'Start Ticket', message: 'Mark this ticket as in progress?', confirmText: 'Start' },
      RESOLVED: { title: 'Resolve Ticket', message: 'Are you sure you want to resolve this ticket? This will notify the customer.', confirmText: 'Resolve' },
      CLOSED: { title: 'Close Ticket', message: 'Are you sure you want to close this ticket?', confirmText: 'Close' },
    };
    setConfirmModal({ isOpen: true, ticketId, newStatus, ...configs[newStatus] });
  };

  const closeConfirm = () => setConfirmModal((prev) => ({ ...prev, isOpen: false }));
  const handleConfirm = () => { updateStatus.mutate({ id: confirmModal.ticketId, status: confirmModal.newStatus }, { onSuccess: closeConfirm }); };

  return (
    <div className="flex flex-1">
      <Sidebar />
      <PageWrapper>
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Support</p>
            <h1 className="text-3xl font-extrabold text-neutral-900 font-space tracking-tight">All Tickets</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input type="text" placeholder="Search subject, email, tracking..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} className="h-10 w-64 rounded-xl border border-neutral-200 bg-white pl-10 pr-4 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-50" />
            </div>
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as TicketStatus | 'ALL'); setCurrentPage(1); }} className="h-10 rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-900 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-50">
              <option value="ALL">All Status</option>
              {(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as TicketStatus[]).map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
            </select>
          </div>
        </div>

        {isLoading && <Spinner size={32} />}

        {!isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/50 py-24 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100"><Ticket size={32} className="text-neutral-300" /></div>
            <p className="text-lg font-bold text-neutral-900 font-space">No tickets found</p>
            <p className="mt-1 text-sm text-neutral-500">Try adjusting your search or filters</p>
          </div>
        )}

        {!isLoading && filtered.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-100 bg-neutral-50">
                <tr>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">ID</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Subject</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Customer</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Tracking</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Status</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Priority</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Updated</th>
                  <th className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((t) => (
                  <tr key={t.id} className="border-t border-neutral-50 transition-colors hover:bg-neutral-50/60">
                    <td className="px-5 py-3.5 font-semibold text-neutral-900">#{t.id}</td>
                    <td className="px-5 py-3.5 text-neutral-600">{t.subject}</td>
                    <td className="px-5 py-3.5 text-neutral-600">{t.customerEmail}</td>
                    <td className="px-5 py-3.5 text-neutral-500">{t.trackingNumber}</td>
                    <td className="px-5 py-3.5"><Badge bg={statusColors[t.status].bg} text={statusColors[t.status].text}>{statusLabel[t.status]}</Badge></td>
                    <td className="px-5 py-3.5 text-neutral-600">{t.priority}</td>
                    <td className="px-5 py-3.5 text-neutral-500">{formatDate(t.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/tickets/${t.id}`)}>View</Button>
                        {t.status === 'OPEN' && (<><Button variant="secondary" size="sm" onClick={() => openConfirm(t.id, 'IN_PROGRESS')}>Start</Button><Button variant="secondary" size="sm" onClick={() => openConfirm(t.id, 'RESOLVED')}>Resolve</Button><Button variant="ghost" size="sm" className="text-neutral-400" onClick={() => openConfirm(t.id, 'CLOSED')}>Close</Button></>)}
                        {t.status === 'IN_PROGRESS' && (<><Button variant="secondary" size="sm" onClick={() => openConfirm(t.id, 'RESOLVED')}>Resolve</Button><Button variant="ghost" size="sm" className="text-neutral-400" onClick={() => openConfirm(t.id, 'CLOSED')}>Close</Button></>)}
                        {t.status === 'RESOLVED' && (<><Button variant="ghost" size="sm" className="text-neutral-400" onClick={() => openConfirm(t.id, 'CLOSED')}>Close</Button><Button variant="ghost" size="sm" className="text-amber-600" onClick={() => openConfirm(t.id, 'OPEN')}>Reopen</Button></>)}
                        {t.status === 'CLOSED' && (<Button variant="ghost" size="sm" className="text-amber-600" onClick={() => openConfirm(t.id, 'OPEN')}>Reopen</Button>)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
          </div>
        )}

        <ConfirmModal isOpen={confirmModal.isOpen} title={confirmModal.title} message={confirmModal.message} confirmText={confirmModal.confirmText} onConfirm={handleConfirm} onCancel={closeConfirm} isLoading={updateStatus.isPending} />
      </PageWrapper>
    </div>
  );
}