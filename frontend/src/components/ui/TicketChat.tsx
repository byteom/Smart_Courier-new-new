import { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Send, User, Shield, Clock, Lock } from 'lucide-react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { useAddComment } from '../../hooks/useSupport';
import { formatDateTime } from '../../utils/formatDate';
import type { RootState } from '../../store';
import type { CommentResponse, TicketResponse } from '../../types/support.types';

interface TicketChatProps { ticket: TicketResponse; }

export function TicketChat({ ticket }: TicketChatProps) {
  const [message, setMessage] = useState('');
  const { user } = useSelector((state: RootState) => state.auth);
  const addComment = useAddComment();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isLocked = ticket.status === 'RESOLVED' || ticket.status === 'CLOSED';

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [ticket.comments]);
  const handleSend = async () => { if (!message.trim() || isLocked) return; await addComment.mutateAsync({ ticketId: ticket.id, data: { message: message.trim() } }); setMessage(''); };
  const isMe = (comment: CommentResponse) => comment.authorId === user?.userId;

  return (
    <div className="flex h-[420px] flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="border-b border-neutral-100 px-5 py-3.5 bg-neutral-50/50">
        <p className="text-sm font-bold text-neutral-900">{ticket.subject}</p>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">Tracking: {ticket.trackingNumber}</p>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        <div className="flex gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-200"><User size={14} className="text-neutral-500" /></div>
          <div className="max-w-[80%]"><div className="rounded-2xl rounded-tl-sm bg-neutral-100 px-3.5 py-2.5"><p className="text-[11px] font-bold text-neutral-900">{ticket.customerEmail}</p><p className="mt-0.5 text-xs text-neutral-600">{ticket.description}</p></div><div className="mt-1 flex items-center gap-1 text-[10px] text-neutral-400"><Clock size={10} />{formatDateTime(ticket.createdAt)}</div></div>
        </div>
        {ticket.comments.map((comment) => (
          <div key={comment.id} className={['flex gap-2.5', isMe(comment) ? 'flex-row-reverse' : ''].join(' ')}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-200">
              {comment.authorName.includes('admin') || comment.authorName.includes('@') === false ? <Shield size={14} className="text-violet-500" /> : <User size={14} className="text-neutral-500" />}
            </div>
            <div className={['max-w-[80%]', isMe(comment) ? 'text-right' : ''].join(' ')}>
              <div className={['rounded-2xl px-3.5 py-2.5', isMe(comment) ? 'bg-violet-600 text-white rounded-tr-sm' : 'bg-neutral-100 rounded-tl-sm'].join(' ')}>
                <p className="text-[10px] font-semibold opacity-70">{comment.authorName}</p>
                <p className="mt-0.5 text-xs">{comment.message}</p>
              </div>
              <p className="mt-1 text-[10px] text-neutral-400">{formatDateTime(comment.createdAt)}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      {isLocked ? (
        <div className="border-t border-neutral-100 px-5 py-3"><div className="flex items-center justify-center gap-2 rounded-xl bg-neutral-50 py-2.5 text-xs text-neutral-400"><Lock size={14} />This ticket is {ticket.status.toLowerCase().replace('_', ' ')}.</div></div>
      ) : (
        <div className="border-t border-neutral-100 px-5 py-3">
          <div className="flex gap-2">
            <div className="flex-1"><Input placeholder="Type a message..." value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }} className="h-11" /></div>
            <Button variant="primary" size="sm" className="h-11 w-11 p-0 rounded-xl" onClick={handleSend} isLoading={addComment.isPending}><Send size={16} /></Button>
          </div>
        </div>
      )}
    </div>
  );
}