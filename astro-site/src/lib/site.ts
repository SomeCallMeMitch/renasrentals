// Contact details used across the site.
export const PHONE = "+16199172011";
export const PHONE_TEXT = "619-917-2011";
export const APPLY_URL = "https://renasrentals.tenantcloud.com/";
export const textUrl = (message: string) => `sms:${PHONE}?&body=${encodeURIComponent(message)}`;
