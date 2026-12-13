export interface Currency {
  /** ISO 4217 currency code, e.g. `"USD"`. */
  code: string;
  name: string;
  /** Number of decimal digits, e.g. `2` for USD. */
  minorUnit: number;
}

export interface ConvertAmountOptions {
  /** Amount in major units, e.g. `1.5` for $1.50. */
  amount: number;
  /** Source currency code. */
  currency: string;
  /** Currency codes to convert the amount into. */
  targetCurrencies: string[];
  /** Also convert to the payer's local currency, detected from their IP. */
  detectLocalCurrency?: boolean;
  /** Payer IP used for local currency detection; defaults to the request IP. */
  payerIp?: string;
}

export interface ConvertedAmount {
  currency: string;
  /** Converted amount in major units, rounded to the currency's minor unit. */
  amount: number;
  minorUnit: number;
  rate: number;
  /** ISO 8601 timestamp of the rate. */
  rateAt: string;
  /** Rate provider, e.g. `"open_exchange_rates"`. */
  source: string;
}

export interface ConvertAmountResponse {
  /** Source amount in major units, rounded to the currency's minor unit. */
  amount: number;
  currency: string;
  /** Payer's detected local currency, when `detectLocalCurrency` is `true`. */
  localCurrency: string | null;
  conversions: ConvertedAmount[];
}
