import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { PickupSchedule } from '../screens/PickupScheduleScreen';

export type PickupItem = {
  name: string;
  quantity: number;
};

// The items the user is adding for a pickup. Kept in the store so the list
// survives leaving the Items screen and coming back.
type PickupState = {
  /** When the pickup should happen, from the Pickup Schedule screen. */
  schedule: PickupSchedule | null;
  items: PickupItem[];
};

const initialState: PickupState = {
  schedule: null,
  items: [],
};

const pickupSlice = createSlice({
  name: 'pickup',
  initialState,
  reducers: {
    scheduleSubmitted: (state, action: PayloadAction<PickupSchedule>) => {
      state.schedule = action.payload;
    },
    // Adding an item that is already in the list increases its quantity
    // instead of creating a second row.
    itemAdded: (state, action: PayloadAction<PickupItem>) => {
      const { name, quantity } = action.payload;
      const existing = state.items.find((item) => item.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push({ name, quantity });
      }
    },
    itemRemoved: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.name !== action.payload);
    },
  },
});

export const { scheduleSubmitted, itemAdded, itemRemoved } = pickupSlice.actions;
export default pickupSlice.reducer;
