export const LEGAL_TEXT_VERSION = '2027-01-01' as const;

export const LEGAL_LAST_UPDATED_LABEL = '1 Ocak 2027' as const;

export const CONSENT_TYPES = ['parental_ack', 'adult_ack'] as const;

export type ConsentType = (typeof CONSENT_TYPES)[number];

export const DATA_CONTROLLER_NAME = 'Uğur YAŞAYAN' as const;

export const DATA_CONTROLLER_EMAIL = 'yasayanugur@gmail.com' as const;
