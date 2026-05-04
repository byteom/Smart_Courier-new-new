import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, Package, AlertCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Spinner } from '../../components/common/Spinner';
import { StatusTimeline } from '../../components/ui/StatusTimeline';
import { useTracking } from '../../hooks/useTracking';
import { Badge } from '../../components/common/Badge';
import { getStatusColor, getStatusLabel } from '../../utils/getStatusColor';

export default function TrackPage() {
  const { trackingNumber: paramTracking } = useParams<{ trackingNumber?: string }>();
  const [input, setInput] = useState(paramTracking || '');
  const navigate = useNavigate();
  const activeTracking = paramTracking?.trim() || '';
  const { data, isLoading, isError } = useTracking(activeTracking || undefined);

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); const val = input.trim(); if (val) navigate(`/track/${val}`); };
  const latestStatus = data?.events?.[0]?.status as import('../../types/delivery.types').DeliveryStatus | undefined;
  const color = latestStatus ? getStatusColor(latestStatus) : undefined;

  return (
    <PageWrapper>
      <div className="mx-auto max-w-2xl">
        <div className="mb-12 text-center">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Track & Trace</p>
          <h1 className="mb-3 text-4xl font-extrabold text-neutral-900 font-space tracking-tight">Where's my package?</h1>
          <p className="text-neutral-500">Enter your tracking number below to get real-time updates</p>
        </div>

        <form onSubmit={handleSearch} className="mb-10 flex items-stretch gap-0">
          <div className="flex-1">
            <Input placeholder="Enter tracking number" value={input} onChange={(e) => setInput(e.target.value)} className="h-14 rounded-l-xl rounded-r-none border-r-0 text-base" />
          </div>
          <Button type="submit" variant="secondary" size="lg" className="h-14 rounded-l-none rounded-r-xl px-8"><Search size={18} className="mr-2" />Track</Button>
        </form>

        {isLoading && <div className="py-16"><Spinner size={32} /></div>}

        {isError && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100"><AlertCircle size={28} className="text-red-500" /></div>
            <p className="text-lg font-bold text-red-700 font-space">Shipment not found</p>
            <p className="mt-1 text-sm text-red-500">Double-check your tracking number and try again</p>
          </div>
        )}

        {data && (
          <div className="rounded-2xl border border-neutral-200 bg-white p-7">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50"><Package size={22} className="text-violet-600" /></div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Tracking Number</p>
                  <p className="text-lg font-bold text-neutral-900 font-space">{data.trackingNumber}</p>
                </div>
              </div>
              {color && latestStatus && <Badge bg={color.bg} text={color.text}>{getStatusLabel(latestStatus)}</Badge>}
            </div>
            <div className="border-t border-neutral-100 pt-5">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-widest text-neutral-400">Shipment Timeline</p>
              {data.events.length > 0 ? <StatusTimeline events={data.events} /> : <p className="text-sm text-neutral-500">No tracking events available yet.</p>}
            </div>
          </div>
        )}
      </div>
    </PageWrapper>
  );
}