import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MessageSquare, Plus, Ticket, Clock } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Spinner } from '../../components/common/Spinner';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { useMyTickets, useCreateTicket } from '../../hooks/useSupport';
import { formatDate } from '../../utils/formatDate';
import type { TicketPriority, TicketStatus } from '../../types/support.types';

const statusColors: Record<TicketStatus, { bg: string; text: string }> = {
  OPEN: { bg: '#ede9fe', text: '#6d28d9' },
  IN_PROGRESS: { bg: '#fef3c7', text: '#92400e' },
  RESOLVED: { bg: '#d1fae5', text: '#065f46' },
  CLOSED: { bg: '#f5f5f5', text: '#737373' },
};

const priorityColors: Record<TicketPriority, { bg: string; text: string }> = {
  LOW: { bg: '#f5f5f5', text: '#737373' },
  MEDIUM: { bg: '#fef3c7', text: '#92400e' },
  HIGH: { bg: '#ffedd5', text: '#c2410c' },
  URGENT: { bg: '#fee2e2', text: '#b91c1c' },
};

export default function TicketsPage() {
  const { data: tickets, isLoading } = useMyTickets();
  const createTicket = useCreateTicket();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ trackingNumber: '', subject: '', description: '', priority: 'MEDIUM' as TicketPriority });

  useEffect(() => {
    const state = location.state as { trackingNumber?: string } | null;
    if (state?.trackingNumber) { setForm((f) => ({ ...f, trackingNumber: state.trackingNumber! })); setIsOpen(true); navigate(location.pathname, { replace: true }); }
  }, [location.state, location.pathname, navigate]);

  const handleCreate = async () => { await createTicket.mutateAsync(form); setIsOpen(false); setForm({ trackingNumber: '', subject: '', description: '', priority: 'MEDIUM' }); };

  return (
    <PageWrapper>
      <div className="mx-auto max-w-4xl">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Support</p>
            <h1 className="text-3xl font-extrabold text-neutral-900 font-space tracking-tight">Tickets</h1>
            <p className="mt-1 text-sm text-neutral-500">Get help with your shipments</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => setIsOpen(true)}><Plus size={16} className="mr-1.5" />New Ticket</Button>
        </div>

        {isLoading && <Spinner size={32} className="py-16" />}

        {!isLoading && tickets && tickets.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/50 py-24 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100"><MessageSquare size={32} className="text-neutral-300" /></div>
            <p className="text-lg font-bold text-neutral-900 font-space">No tickets yet</p>
            <p className="mt-1 text-sm text-neutral-500">Create a ticket if you need help with a shipment</p>
          </div>
        )}

        <div className="space-y-4">
          {tickets?.map((ticket) => (
            <div key={ticket.id} onClick={() => navigate(`/tickets/${ticket.id}`)} className="cursor-pointer rounded-2xl border border-neutral-200 bg-white p-5 transition-all hover:border-neutral-300 hover:shadow-sm">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50"><Ticket size={18} className="text-violet-600" /></div>
                  <div><p className="font-bold text-neutral-900">{ticket.subject}</p><p className="text-xs text-neutral-500">{ticket.trackingNumber}</p></div>
                </div>
                <div className="flex gap-1.5">
                  <Badge bg={statusColors[ticket.status].bg} text={statusColors[ticket.status].text}>{ticket.status.replace('_', ' ')}</Badge>
                  <Badge bg={priorityColors[ticket.priority].bg} text={priorityColors[ticket.priority].text}>{ticket.priority}</Badge>
                </div>
              </div>
              <p className="mb-3 text-sm text-neutral-600">{ticket.description}</p>
              <div className="flex items-center gap-1 text-xs text-neutral-400"><Clock size={12} />{formatDate(ticket.updatedAt)}<span className="mx-1">&middot;</span>{ticket.comments.length} replies</div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Create Support Ticket">
        <div className="space-y-4">
          <Input label="Tracking Number" placeholder="Enter tracking number" value={form.trackingNumber} onChange={(e) => setForm((f) => ({ ...f, trackingNumber: e.target.value }))} />
          <Input label="Subject" placeholder="What's the issue?" value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))} />
          <div>
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-neutral-400">Description</label>
            <textarea rows={3} placeholder="Describe your issue in detail..." value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-50" />
          </div>
          <div>
            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-widest text-neutral-400">Priority</label>
            <select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as TicketPriority }))} className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition-all focus:border-violet-400 focus:ring-2 focus:ring-violet-50">
              <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2"><Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button><Button variant="secondary" onClick={handleCreate} isLoading={createTicket.isPending}>Create Ticket</Button></div>
        </div>
      </Modal>
    </PageWrapper>
  );
}