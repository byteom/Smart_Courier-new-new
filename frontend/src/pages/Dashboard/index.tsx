import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Package, Plus, MessageSquare, MapPin, Truck } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Spinner } from '../../components/common/Spinner';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ShipmentCard } from '../../components/ui/ShipmentCard';
import { CreateShipmentModal } from '../../components/ui/CreateShipmentModal';
import { Modal } from '../../components/common/Modal';
import { useShipments, useShipment } from '../../hooks/useShipments';
import type { RootState, AppDispatch } from '../../store';
import { setStatusFilter, setSelectedShipmentId } from '../../store/shipmentSlice';
import { getStatusColor, getStatusLabel } from '../../utils/getStatusColor';
import { formatDate } from '../../utils/formatDate';
import type { DeliveryStatus } from '../../types/delivery.types';

const statusFilters: (DeliveryStatus | 'ALL')[] = ['ALL', 'BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'DELAYED'];

export default function DashboardPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { data: shipments, isLoading } = useShipments();
  const { statusFilter, selectedShipmentId } = useSelector((state: RootState) => state.shipment);
  const { data: selectedShipment } = useShipment(selectedShipmentId);
  const [createOpen, setCreateOpen] = useState(false);
  const navigate = useNavigate();

  const filtered = statusFilter === 'ALL' ? shipments : shipments?.filter((s) => s.status === statusFilter);

  return (
    <PageWrapper>
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Dashboard</p>
          <h1 className="text-3xl font-extrabold text-neutral-900 font-space tracking-tight">My Shipments</h1>
          <p className="mt-1.5 text-sm text-neutral-500">Manage and track all your deliveries in one place</p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={16} className="mr-1.5" />New Shipment
        </Button>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {statusFilters.map((status) => (
          <button key={status} onClick={() => dispatch(setStatusFilter(status))} className={['rounded-md px-3.5 py-1.5 text-[12px] font-semibold uppercase tracking-wide transition-all', statusFilter === status ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-500 border border-neutral-200 hover:border-neutral-300 hover:text-neutral-900'].join(' ')}>
            {status === 'ALL' ? 'All' : getStatusLabel(status)}
          </button>
        ))}
      </div>

      {isLoading && <Spinner size={32} className="py-16" />}

      {!isLoading && filtered && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 bg-neutral-50/50 py-24 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100"><Package size={32} className="text-neutral-300" /></div>
          <p className="text-lg font-bold text-neutral-900 font-space">No shipments yet</p>
          <p className="mt-1 text-sm text-neutral-500">Create your first delivery to get started</p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered?.map((shipment) => <ShipmentCard key={shipment.id} shipment={shipment} onClick={() => dispatch(setSelectedShipmentId(shipment.id))} />)}
      </div>

      <CreateShipmentModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />

      <Modal isOpen={!!selectedShipmentId} onClose={() => dispatch(setSelectedShipmentId(null))} title="Shipment Details">
        {selectedShipment ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Tracking Number</p>
                  <p className="text-base font-bold text-neutral-900 font-space">{selectedShipment.trackingNumber}</p>
                </div>
                <Badge bg={getStatusColor(selectedShipment.status).bg} text={getStatusColor(selectedShipment.status).text}>{getStatusLabel(selectedShipment.status)}</Badge>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Service', value: selectedShipment.serviceType },
                { label: 'Created', value: formatDate(selectedShipment.createdAt) },
                { label: 'Charge', value: `₹${selectedShipment.chargeAmount.toFixed(2)}` },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-xl border border-neutral-200 px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">{label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-neutral-900">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-neutral-200 p-4">
                <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50"><MapPin size={14} className="text-violet-600" /></div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Sender</p>
                <p className="mt-0.5 text-sm font-semibold text-neutral-900">{selectedShipment.senderAddress.contactName}</p>
                <p className="text-xs text-neutral-500">{selectedShipment.senderAddress.line1}, {selectedShipment.senderAddress.city}, {selectedShipment.senderAddress.state}</p>
              </div>
              <div className="rounded-xl border border-neutral-200 p-4">
                <div className="mb-2 flex h-7 w-7 items-center justify-center rounded-lg bg-violet-50"><Truck size={14} className="text-violet-600" /></div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Receiver</p>
                <p className="mt-0.5 text-sm font-semibold text-neutral-900">{selectedShipment.receiverAddress.contactName}</p>
                <p className="text-xs text-neutral-500">{selectedShipment.receiverAddress.line1}, {selectedShipment.receiverAddress.city}, {selectedShipment.receiverAddress.state}</p>
              </div>
            </div>

            <Button variant="secondary" size="sm" className="w-full" onClick={() => { dispatch(setSelectedShipmentId(null)); navigate('/tickets', { state: { trackingNumber: selectedShipment.trackingNumber } }); }}>
              <MessageSquare size={16} className="mr-1.5" />Create Support Ticket
            </Button>
          </div>
        ) : <Spinner size={24} />}
      </Modal>
    </PageWrapper>
  );
}