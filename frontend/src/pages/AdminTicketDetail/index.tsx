import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ticket } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Sidebar } from '../../components/layout/Sidebar';
import { Spinner } from '../../components/common/Spinner';
import { Badge } from '../../components/common/Badge';
import { TicketChat } from '../../components/ui/TicketChat';
import { useTicket, useUpdateTicketStatus } from '../../hooks/useSupport';
import { formatDate } from '../../utils/formatDate';
import type { TicketStatus } from '../../types/support.types';

const statusColors: Record<TicketStatus, { bg: string; text: string }> = {
  OPEN: { bg: '#ede9fe', text: '#6d28d9' },
  IN_PROGRESS: { bg: '#fef3c7', text: '#92400e' },
  RESOLVED: { bg: '#d1fae5', text: '#065f46' },
  CLOSED: { bg: '#f5f5f5', text: '#737373' },
};

export default function AdminTicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const ticketId = Number(id);
  const { data: ticket, isLoading } = useTicket(ticketId);
  const updateStatus = useUpdateTicketStatus();

  return (
    <div className="flex flex-1">
      <Sidebar />
      <PageWrapper>
        <button onClick={() => navigate('/admin/tickets')} className="mb-6 flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-neutral-900"><ArrowLeft size={16} />Back to Tickets</button>

        {isLoading && <Spinner size={32} className="py-16" />}

        {ticket && (
          <div className="mx-auto max-w-3xl">
            <div className="mb-6 rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50"><Ticket size={18} className="text-violet-600" /></div>
                  <h1 className="text-lg font-bold text-neutral-900 font-space">{ticket.subject}</h1>
                </div>
                <div className="flex gap-2">
                  <Badge bg={statusColors[ticket.status].bg} text={statusColors[ticket.status].text}>{ticket.status.replace('_', ' ')}</Badge>
                </div>
              </div>
              <div className="mb-5 text-xs text-neutral-500">
                Customer: <span className="font-semibold text-neutral-900">{ticket.customerEmail}</span>
                <span className="mx-2">&middot;</span>
                Tracking: <span className="font-semibold text-neutral-900">{ticket.trackingNumber}</span>
                <span className="mx-2">&middot;</span>
                Created {formatDate(ticket.createdAt)}
              </div>
              <div className="flex flex-wrap gap-2">
                {(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as TicketStatus[]).map((s) => (
                  <button key={s} onClick={() => updateStatus.mutate({ id: ticket.id, status: s })} className={['rounded-md px-4 py-1.5 text-[12px] font-semibold uppercase tracking-wide transition-all', ticket.status === s ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'].join(' ')}>
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <TicketChat ticket={ticket} />
          </div>
        )}
      </PageWrapper>
    </div>
  );
}