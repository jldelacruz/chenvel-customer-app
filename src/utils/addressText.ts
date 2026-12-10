import type { JapanAddress, PhilippineAddress } from '../types';

/** Joins the parts that have a value: ["CEBU", ""] -> "CEBU". */
export const summary = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' · ');

/** A multiline street address shown on one line. */
export const oneLine = (text: string) => text.replace(/\s*\n\s*/g, ', ');

/** The two lines an address card shows for an address in Japan. */
export function japanAddressLines(address: JapanAddress) {
  return {
    title: summary(address.prefecture, address.city),
    detail: summary(
      address.postalCode,
      address.town,
      oneLine(address.streetAddress),
      oneLine(address.apartment ?? ''),
    ),
  };
}

/** A whole address in the Philippines on one line, for pickers. */
export const philippineAddressLabel = (address: PhilippineAddress) =>
  summary(address.state, address.city, address.postalCode, oneLine(address.streetAddress));

/** The two lines an address card shows for an address in the Philippines. */
export function philippineAddressLines(address: PhilippineAddress) {
  return {
    title: summary(address.state, address.city),
    detail: summary(address.postalCode, oneLine(address.streetAddress)),
  };
}
