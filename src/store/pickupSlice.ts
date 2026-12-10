import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type {
  Pickup,
  PickupBox,
  PickupItem,
  PickupSchedule,
  SavedPhilippineAddress,
} from '../types';
import { loggedOut } from './actions';

type PickupState = {
  // The pickup the user is currently scheduling. Kept in the store so the
  // form survives moving between the screens. Nothing is saved until the
  // user presses Finish on the Pickup Address screen.
  /** When the pickup should happen, from the Schedule a Pickup screen. */
  schedule: PickupSchedule | null;

  // What is saved on the device.
  /** The pickups the user has scheduled, newest first. */
  saved: Pickup[];
  /** The boxes of all those pickups, each with its own items and status. */
  boxes: PickupBox[];
};

const initialState: PickupState = {
  schedule: null,
  saved: [],
  boxes: [],
};

const pickupSlice = createSlice({
  name: 'pickup',
  initialState,
  reducers: {
    scheduleSubmitted: (state, action: PayloadAction<PickupSchedule>) => {
      state.schedule = action.payload;
    },
    // The saved pickups and their boxes were read from the device.
    pickupsLoaded: (state, action: PayloadAction<{ pickups: Pickup[]; boxes: PickupBox[] }>) => {
      state.saved = action.payload.pickups;
      state.boxes = action.payload.boxes;
    },
    // The user pressed Finish: the pickup joins the saved list together with
    // its (still empty) boxes, and the form is emptied for the next one.
    pickupSaved: (state, action: PayloadAction<{ pickup: Pickup; boxes: PickupBox[] }>) => {
      state.saved.unshift(action.payload.pickup);
      state.boxes.push(...action.payload.boxes);
      state.schedule = null;
    },
    // Adding an item that is already in the box increases its quantity
    // instead of creating a second row.
    boxItemAdded: (state, action: PayloadAction<{ boxId: string; item: PickupItem }>) => {
      const box = state.boxes.find((candidate) => candidate.id === action.payload.boxId);
      if (!box) return;
      const { item } = action.payload;
      const existing = box.items.find(
        (other) => other.name.toLowerCase() === item.name.toLowerCase(),
      );
      if (existing) existing.quantity += item.quantity;
      else box.items.push(item);
    },
    boxItemRemoved: (state, action: PayloadAction<{ boxId: string; name: string }>) => {
      const box = state.boxes.find((candidate) => candidate.id === action.payload.boxId);
      if (box) box.items = box.items.filter((item) => item.name !== action.payload.name);
    },
    // The user pressed Set as Preparing on a box that was DONE.
    boxMarkedPreparing: (state, action: PayloadAction<string>) => {
      const box = state.boxes.find((candidate) => candidate.id === action.payload);
      if (box) box.status = 'PREPARING';
    },
    // The user pressed Ready for Pickup and the server accepted the pickup.
    pickupLinedUp: (state, action: PayloadAction<string>) => {
      const pickup = state.saved.find((candidate) => candidate.id === action.payload);
      if (pickup) pickup.status = 'LINED-UP';
    },
    // The user chose where in the Philippines a box is delivered.
    boxDeliveryAddressChosen: (
      state,
      action: PayloadAction<{ boxId: string; address: SavedPhilippineAddress }>,
    ) => {
      const box = state.boxes.find((candidate) => candidate.id === action.payload.boxId);
      if (box) box.deliveryAddress = action.payload.address;
    },
    // The user pressed Done on a box's Package Items form.
    boxMarkedDone: (state, action: PayloadAction<string>) => {
      const box = state.boxes.find((candidate) => candidate.id === action.payload);
      if (box) box.status = 'DONE';
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loggedOut, () => initialState);
  },
});

export const {
  scheduleSubmitted,
  pickupsLoaded,
  pickupSaved,
  boxItemAdded,
  boxItemRemoved,
  boxDeliveryAddressChosen,
  boxMarkedDone,
  boxMarkedPreparing,
  pickupLinedUp,
} = pickupSlice.actions;
export default pickupSlice.reducer;
