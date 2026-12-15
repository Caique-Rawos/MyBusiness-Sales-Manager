export const MOEDAS = ['BRL', 'USD', 'EUR'] as const;

export type Moeda = (typeof MOEDAS)[number];

export const MOEDA_PADRAO: Moeda = 'BRL';
