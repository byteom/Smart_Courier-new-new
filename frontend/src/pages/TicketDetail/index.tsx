import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ticket } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Spinner } from '../../components/common/Spinner';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { TicketChat } from '../../components/ui/TicketChat';
import { useTicket } from '../../hooks/useSupport';
import { formatDate } from '../../utils/formatDate';
import type { TicketStatus } from '../../types/support.types';

const statusColors: Record<TicketStatus, { bg: string; text: string }> = {
  OPEN: { bg: '#ede9fe', text: '#6d28d9' },
  IN_PROGRESS: { bg: '#fef3c7', text: '#92400e' },
  RESOLVED: { bg: '#d1fae5', text: '#065f46' },
  CLOSED: { bg: '#f5f5f5', text: '#737373' },
};

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const ticketId = Number(id);
  const { data: ticket, isLoading } = useTicket(ticketId);

  return (
    <PageWrapper>
      <div className="mx-auto max-w-3xl">
        <Button variant="ghost" size="sm" className="mb-6" onClick={() => navigate('/tickets')}><ArrowLeft size={16} className="mr-1.5" />Back to Tickets</Button>

        {isLoading && <Spinner size={32} className="py-16" />}

        {ticket && (
          <>
            <div className="mb-6 rounded-2xl border border-neutral-200 bg-white p-6">
              <div className="mb-4 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50"><Ticket size={18} className="text-violet-600" /></div>
                <h1 className="text-lg font-bold text-neutral-900 font-space">{ticket.subject}</h1>
              </div>
              <div className="mb-4 flex flex-wrap gap-2">
                <Badge bg={statusColors[ticket.status].bg} text={statusColors[ticket.status].text}>{ticket.status.replace('_', ' ')}</Badge>
                <Badge bg="#f5f5f5" text="#737373">{ticket.priority}</Badge>
              </div>
              <div className="text-xs text-neutral-500">
                Tracking: <span className="font-semibold text-neutral-900">{ticket.trackingNumber}</span><span className="mx-2">&middot;</span>Created {formatDate(ticket.createdAt)}
              </div>
            </div>

            <TicketChat ticket={ticket} />
          </>
        )}
      </div>
    </PageWrapper>
  );
}