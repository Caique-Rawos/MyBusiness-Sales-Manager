export const SYSTEM_TEXT_PREFIX = 'i18n:';

export const SYSTEM_TEXTS = [
  'SALE_ENTRY',
  'GUEST_NAME',
  'ADMIN_ROLE',
  'PRODUCT_REGISTRATION',
] as const;

export type SystemTextCode = (typeof SYSTEM_TEXTS)[number];

export function systemText(code: SystemTextCode): string {
  return `${SYSTEM_TEXT_PREFIX}${code}`;
}
