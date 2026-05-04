import { Package, ArrowRight } from 'lucide-react';
import type { DeliveryResponse } from '../../types/delivery.types';
import { Badge } from '../common/Badge';
import { getStatusColor, getStatusLabel } from '../../utils/getStatusColor';
import { formatDate } from '../../utils/formatDate';

interface ShipmentCardProps { shipment: DeliveryResponse; onClick?: () => void; }

export function ShipmentCard({ shipment, onClick }: ShipmentCardProps) {
  const color = getStatusColor(shipment.status);
  return (
    <div onClick={onClick} className="group relative cursor-pointer rounded-2xl border border-neutral-200 bg-white p-5 transition-all hover:border-violet-200 hover:shadow-lg">
      <div className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-violet-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50"><Package size={18} className="text-violet-600" /></div>
          <div>
            <p className="text-sm font-bold text-neutral-900 tracking-tight">{shipment.trackingNumber}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">{shipment.serviceType}</p>
          </div>
        </div>
        <Badge bg={color.bg} text={color.text}>{getStatusLabel(shipment.status)}</Badge>
      </div>
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-1.5 text-neutral-600">
          <span className="font-semibold">{shipment.senderAddress.city}</span>
          <ArrowRight size={12} className="text-neutral-300" />
          <span className="font-semibold">{shipment.receiverAddress.city}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-neutral-400">{formatDate(shipment.createdAt)}</span>
          <span className="font-bold text-violet-600">₹{shipment.chargeAmount.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}