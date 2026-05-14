import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';
import type { DeliveryStatus } from '../types/delivery.types';

interface ShipmentState {
  statusFilter: DeliveryStatus | 'ALL';
  selectedShipmentId: number | null;
}

const initialState: ShipmentState = {
  statusFilter: 'ALL',
  selectedShipmentId: null,
};

const shipmentSlice = createSlice({
  name: 'shipment',
  initialState,
  reducers: {
    setStatusFilter: (state, action: PayloadAction<DeliveryStatus | 'ALL'>) => {
      state.statusFilter = action.payload;
    },
    setSelectedShipmentId: (state, action: PayloadAction<number | null>) => {
      state.selectedShipmentId = action.payload;
    },
  },
});

export const { setStatusFilter, setSelectedShipmentId } = shipmentSlice.actions;
export default shipmentSlice.reducer;
