/**
 * site-config.ts — Update these values with your brand information.
 * All user-facing pages pull the brand name and contact details from here.
 */

export const BRAND = '[YOUR BRAND NAME]';
export const BRAND_TAGLINE = '[Your Tagline]';

export const CONTACT = {
  email:    '[your@email.com]',
  phone:    '[+X XXX XXX XXXX]',
  address:  '[Your Full Street Address]',
  city:     '[Your City]',
  country:  '[Your Country]',
  /** Used in <a href="tel:..."> — include country code, no spaces */
  phoneTel: '',
  /** Used in <a href="mailto:..."> */
  emailHref: '',
} as const;
