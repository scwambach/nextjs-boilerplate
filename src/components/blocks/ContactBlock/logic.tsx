export interface AddressData {
  street: string;
  city: string;
  state: string;
  zip: string;
}

/**
 * Formats an address on one line
 * @param address - Address parts
 * @returns Text such as "1 Main St, Evansville, IN 47708"
 */
export const getAddressText = ({
  street,
  city,
  state,
  zip,
}: AddressData): string => `${street}, ${city}, ${state} ${zip}`;

/**
 * Builds a link that calls a phone number
 * @param phone - Phone number in any format
 * @returns Phone link
 */
export const getPhoneLink = (phone: string): string =>
  `tel:${phone.replace(/[^\d+]/g, "")}`;
