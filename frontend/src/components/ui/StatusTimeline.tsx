import { Check } from 'lucide-react';
import type { TrackingEventResponse } from '../../types/tracking.types';
import { formatDateTime } from '../../utils/formatDate';

interface StatusTimelineProps { events: TrackingEventResponse[]; }

export function StatusTimeline({ events }: StatusTimelineProps) {
  const sorted = [...events].sort((a, b) => new Date(b.eventTime).getTime() - new Date(a.eventTime).getTime());
  return (
    <div className="relative">
      <div className="absolute left-[11px] top-0 bottom-0 w-px bg-neutral-200" />
      <div className="flex flex-col gap-5">
        {sorted.map((event, idx) => (
          <div key={idx} className="relative flex items-start gap-4">
            <div className="z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600 text-white"><Check size={14} /></div>
            <div className="flex-1 rounded-xl border border-neutral-200 bg-white p-4">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-900">{event.status}</span>
                <span className="text-[11px] font-medium text-neutral-400">{formatDateTime(event.eventTime)}</span>
              </div>
              {event.location && <p className="text-xs text-neutral-400">{event.location}</p>}
              {event.note && <p className="mt-1 text-xs text-neutral-600">{event.note}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}