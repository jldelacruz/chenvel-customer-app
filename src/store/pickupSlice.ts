import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { Pickup, PickupItem, PickupSchedule } from '../types';
import { boxSizesOf } from '../utils/boxes';
import { loggedOut } from './actions';

type PickupState = {
  // The pickup the user is currently scheduling. Kept in the store so the
  // schedule and item lists survive moving between the screens. Nothing is
  // saved until the user presses Finish on the Delivery Address screen.
  /** When the pickup should happen, from the Schedule a Pickup screen. */
  schedule: PickupSchedule | null;
  /**
   * The items of each box, in box order (regular boxes first, then half
   * boxes): boxItems[0] is what is inside the first box.
   */
  boxItems: PickupItem[][];
  /** The id of the address in Japan chosen on the Pickup Address screen. */
  pickupAddressId: string | null;

  /** The pickups the user has finished scheduling, newest first. */
  saved: Pickup[];
};

const initialState: PickupState = {
  schedule: null,
  boxItems: [],
  pickupAddressId: null,
  saved: [],
};

const pickupSlice = createSlice({
  name: 'pickup',
  initialState,
  reducers: {
    scheduleSubmitted: (state, action: PayloadAction<PickupSchedule>) => {
      // The item lists follow the box sizes. When the user comes back and
      // changes the number of regular or half boxes, the boxes no longer line
      // up with what was listed, so the lists start over.
      const before = state.schedule ? boxSizesOf(state.schedule).join() : '';
      const sizes = boxSizesOf(action.payload);
      if (sizes.join() !== before) state.boxItems = sizes.map(() => []);
      state.schedule = action.payload;
    },
    // Adding an item that is already in the box increases its quantity
    // instead of creating a second row.
    itemAdded: (state, action: PayloadAction<{ box: number; item: PickupItem }>) => {
      const { box, item } = action.payload;
      const items = (state.boxItems[box] ??= []);
      const existing = items.find((other) => other.name.toLowerCase() === item.name.toLowerCase());
      if (existing) existing.quantity += item.quantity;
      else items.push(item);
    },
    itemRemoved: (state, action: PayloadAction<{ box: number; name: string }>) => {
      const { box, name } = action.payload;
      state.boxItems[box] = (state.boxItems[box] ?? []).filter((item) => item.name !== name);
    },
    pickupAddressChosen: (state, action: PayloadAction<string>) => {
      state.pickupAddressId = action.payload;
    },
    // The saved pickups were read from the device.
    pickupsLoaded: (state, action: PayloadAction<Pickup[]>) => {
      state.saved = action.payload;
    },
    // The user pressed Finish: the pickup joins the saved list and the form
    // and item lists are emptied for the next one.
    pickupSaved: (state, action: PayloadAction<Pickup>) => {
      state.saved.unshift(action.payload);
      state.schedule = null;
      state.boxItems = [];
      state.pickupAddressId = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loggedOut, () => initialState);
  },
});

export const {
  scheduleSubmitted,
  itemAdded,
  itemRemoved,
  pickupAddressChosen,
  pickupsLoaded,
  pickupSaved,
} = pickupSlice.actions;
export default pickupSlice.reducer;
