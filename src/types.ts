// The app's data shapes. They live here, apart from both the screens and the
// store, so that neither has to import the other just to share a type.

/** A state (prefecture), city or town as shown in a dropdown. */
export type Place = {
  id: number;
  name: string;
  /** Only towns have one: 7 digits, no hyphen. */
  postalCode?: string;
};

/** The town a postal code belongs to, with the ids of its city and state. */
export type PostalTown = {
  id: number;
  /** Empty when the code maps to a city's catch-all entry and not a named town. */
  name: string;
  cityId: number;
  stateId: number;
};

export type CustomerDetails = {
  firstName: string;
  lastName: string;
  middleName: string;
  email: string;
  contactNumber: string;
  /** The agent the customer books through, as typed; checked against the backend. */
  agentName: string;
  /** Backend ids of that agent and its company; null until the name has been checked. */
  agentId: number | null;
  companyId: number | null;
};

export type JapanAddress = {
  postalCode: string;
  prefecture: string;
  /** Backend ids of the selected places; null when the value is not from a list. */
  prefectureId: number | null;
  city: string;
  cityId: number | null;
  town: string;
  townId: number | null;
  streetAddress: string;
  /** Optional; empty when not given. */
  apartment: string;
};

export type PhilippineAddress = {
  /** Optional; empty when not given. */
  postalCode: string;
  state: string;
  /** Backend ids of the selected places; null when the value is not from a list. */
  stateId: number | null;
  city: string;
  cityId: number | null;
  streetAddress: string;
};

/** An address the user has saved; the id tells their addresses apart. */
export type SavedJapanAddress = JapanAddress & { id: string };
export type SavedPhilippineAddress = PhilippineAddress & { id: string };

/** The user's details and addresses, as kept on the device. */
export type SavedProfile = {
  /** The backend's id of this customer; missing in profiles saved before it existed. */
  userId?: number;
  details: CustomerDetails;
  /** At least one; the first is the one entered during sign-up. */
  japanAddresses: SavedJapanAddress[];
  philippineAddresses: SavedPhilippineAddress[];
};

/** When a pickup should happen, as entered on the Pickup Schedule screen. */
export type PickupSchedule = {
  /** The pickup day, as YYYY-MM-DD. */
  date: string;
  /** Start and end of the pickup window, as 24-hour HH:mm. */
  timeFrom: string;
  timeTo: string;
  /** Number of regular-size and half-size boxes; 0 when left empty. */
  regularQty: number;
  halfQty: number;
  note: string;
};

/** One line of the package item list. */
export type PickupItem = {
  name: string;
  quantity: number;
};

/** Where a pickup is in its life: waiting in the queue, given a slot, or collected. */
export type PickupStatus = 'Lined-up' | 'Scheduled' | 'Picked-up';

/** A scheduled pickup as listed on the Pickups screen. */
export type Pickup = {
  id: number;
  status: PickupStatus;
  /** The scheduled day, as YYYY-MM-DD. */
  scheduledDate: string;
  /** Start and end of the pickup window, as 24-hour HH:mm. */
  timeFrom: string;
  timeTo: string;
  /** Number of regular-size and half-size boxes. */
  regularQty: number;
  halfQty: number;
};

export type OrderStatus = 'Processing' | 'In Transit' | 'Delivered';

/** An order for empty boxes, as entered on the Order a Box screen. */
export type EmptyBoxOrder = {
  /** The delivery day, as YYYY-MM-DD. */
  deliveryDate: string;
  /** Start and end of the delivery window, as 24-hour HH:mm. */
  timeFrom: string;
  timeTo: string;
  /** Number of regular-size and half-size boxes. */
  regularQty: number;
  halfQty: number;
  /** Pay in cash when the boxes are delivered. */
  cod: boolean;
  genkan: boolean;
  note: string;
};

/** An order as listed on the Orders screen. */
export type Order = EmptyBoxOrder & {
  id: number;
  status: OrderStatus;
};
