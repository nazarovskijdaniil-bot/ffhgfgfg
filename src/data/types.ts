export type Screen =
  | 'home'
  | 'payments'
  | 'deposits'
  | 'cashback'
  | 'currency'
  | 'settings';

export type CardKind = 'black' | 'white' | 'navy' | 'kid' | 'jar' | 'cashback' | 'usd';

export interface Card {
  id: string;
  kind: CardKind;
  name: string;
  number: string;
  balance: number;
  currency: 'UAH' | 'USD' | 'EUR';
  exp?: string;
  full?: string;
  cvv?: string;
  network?: 'visa' | 'mc';
}

export interface Tx {
  id: string;
  cardId: string;
  date: string;
  emoji: string;
  merchant: string;
  category: string;
  amount: number;
  cashback?: number;
  declined?: boolean;
}

export interface Deposit {
  id: string;
  name: string;
  amount: number;
  rate: number;
  opened: string;
  termMonths: number;
  monthsPassed: number;
  earned: number;
}

export interface Service {
  emoji: string;
  name: string;
}

export interface CashCat {
  emoji: string;
  name: string;
  selected: boolean;
}

export interface RatePair {
  buy: number;
  sell: number;
  nbu: number;
}
