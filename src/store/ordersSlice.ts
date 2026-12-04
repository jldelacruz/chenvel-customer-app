import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { DUMMY_ORDERS } from '../data/orders';
import type { EmptyBoxOrder, Order } from '../types';

// The list shown on the Orders screen. It starts from the dummy data and is
// kept in memory only, so orders placed in the app are gone after a restart.
// Both will be replaced by the backend once there are endpoints for orders.
type OrdersState = {
  orders: Order[];
};

const initialState: OrdersState = {
  orders: [...DUMMY_ORDERS],
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    // A new order goes to the top of the list and starts as "Processing".
    orderPlaced: (state, action: PayloadAction<EmptyBoxOrder>) => {
      const nextId = Math.max(0, ...state.orders.map((order) => order.id)) + 1;
      state.orders.unshift({ id: nextId, status: 'Processing', ...action.payload });
    },
  },
});

export const { orderPlaced } = ordersSlice.actions;
export default ordersSlice.reducer;
