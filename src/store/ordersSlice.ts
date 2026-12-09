import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Order } from '../types';
import { loggedOut } from './actions';

// The orders shown on the Orders screen: the ones saved on this device for
// the logged-in account, newest first. They are not sent to the backend yet.
type OrdersState = {
  orders: Order[];
};

const initialState: OrdersState = {
  orders: [],
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    // The saved orders were read from the device.
    ordersLoaded: (state, action: PayloadAction<Order[]>) => {
      state.orders = action.payload;
    },
    // A new order goes to the top of the list.
    orderPlaced: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loggedOut, () => initialState);
  },
});

export const { ordersLoaded, orderPlaced } = ordersSlice.actions;
export default ordersSlice.reducer;
