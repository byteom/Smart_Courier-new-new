// Zustand shipment store — filters and selected shipment state

import { create } from 'zustand';
import type { DeliveryStatus } from '../types/delivery.types';

interface ShipmentState {
  statusFilter: DeliveryStatus | 'ALL';
  selectedShipmentId: number | null;
  setStatusFilter: (filter: DeliveryStatus | 'ALL') => void;
  setSelectedShipmentId: (id: number | null) => void;
}

export const useShipmentStore = create<ShipmentState>((set) => ({
  statusFilter: 'ALL',
  selectedShipmentId: null,
  setStatusFilter: (filter) => set({ statusFilter: filter }),
  setSelectedShipmentId: (id) => set({ selectedShipmentId: id }),
}));
