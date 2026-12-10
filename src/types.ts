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
  /** The company (agent) the customer books through, entered on its own screen
   *  before these details and checked against the backend. */
  agentName: string;
  /** Backend ids of that agent and its company; null until the name has been checked. */
  agentId: number | null;
  companyId: number | null;
};

/** The company (agent) a customer books through, as chosen on the company screen. */
export type AgentInfo = Pick<CustomerDetails, 'agentName' | 'agentId' | 'companyId'>;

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

/**
 * A sign-up that has been started but not finished, as kept on the device so
 * that reopening the app continues at the next unfinished form.
 */
export type SignUpProgress = {
  agent: AgentInfo | null;
  userId: number | null;
  details: CustomerDetails | null;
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

/**
 * Where a pickup is in its life. A newly scheduled pickup is "NOT READY":
 * the user is still listing what goes in its boxes. The later values are
 * waiting in the queue, given a slot, and collected.
 */
export type PickupStatus = 'NOT READY' | 'LINED-UP' | 'Scheduled' | 'Picked-up';

/**
 * A pickup the user has scheduled, as kept on the device and listed on the
 * Pickups screen.
 */
export type Pickup = {
  /** Made on the device; the server does not return an id the app can use. */
  id: string;
  status: PickupStatus;
  /** When the user finished scheduling it, as an ISO date-time. */
  createdAt: string;
  note: string;
  /**
   * Only on pickups saved before items were listed per box. The items of
   * newer pickups are kept separately, one PickupBox per box.
   */
  items?: PickupItem[];
  /** The address in Japan chosen on the Pickup Address screen; missing on older saved pickups. */
  address?: SavedJapanAddress;
  /**
   * The address in the Philippines chosen on the Delivery Address screen.
   * Kept on the device only; it is not sent to the server.
   */
  deliveryAddress?: SavedPhilippineAddress;
  /** The scheduled day, as YYYY-MM-DD. */
  scheduledDate: string;
  /** Start and end of the pickup window, as 24-hour HH:mm. */
  timeFrom: string;
  timeTo: string;
  /** Number of regular-size and half-size boxes. */
  regularQty: number;
  halfQty: number;
};

export type BoxSize = 'Regular' | 'Half';

/**
 * One box of a pickup and what is inside it. Kept on the device separately
 * from the pickup itself and linked to it by pickupId.
 */
export type PickupBox = {
  id: string;
  /** The id of the Pickup this box belongs to. */
  pickupId: string;
  /** 1 for the first box of the pickup, 2 for the second, and so on. */
  boxNumber: number;
  size: BoxSize;
  /**
   * PREPARING while the user is still listing its items; DONE once they have
   * pressed Done on the box's Package Items form.
   */
  status: BoxStatus;
  /**
   * Where in the Philippines this box is delivered, chosen on the box's
   * Package Items form. A copy of the address as it was when chosen.
   */
  deliveryAddress?: SavedPhilippineAddress;
  items: PickupItem[];
};

export type BoxStatus = 'PREPARING' | 'DONE';

/** A newly placed order starts as LINED-UP. */
export type OrderStatus = 'LINED-UP' | 'Processing' | 'In Transit' | 'Delivered';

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
  /** The address in the Philippines chosen for a COD order; only set when cod is true. */
  codAddress?: SavedPhilippineAddress;
  genkan: boolean;
  note: string;
};

/**
 * An order the user has placed, as kept on the device and listed on the
 * Orders screen. Besides what the form collected, it carries what the app
 * already knew about the logged-in user at that moment.
 */
export type Order = EmptyBoxOrder & {
  /** Made on the device. */
  id: string;
  status: OrderStatus;
  /** When the order was placed, as an ISO date-time. */
  createdAt?: string;
  /** Who ordered, from the user's saved details. */
  customer?: Pick<CustomerDetails, 'firstName' | 'lastName' | 'contactNumber'>;
  /** Ids of the agent and company the user books through. */
  agentId?: number | null;
  companyId?: number | null;
  /** Where in Japan the empty boxes are delivered: the user's saved address. */
  deliveryAddress?: SavedJapanAddress;
};
