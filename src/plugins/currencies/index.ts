import throwIf from "../../utils/throwIf";
import type { MoneyHashPlugin, PluginContext } from "../../types/plugin";
import type {
  ConvertAmountOptions,
  ConvertAmountResponse,
  Currency,
} from "./types";

export type {
  ConvertAmountOptions,
  ConvertAmountResponse,
  Currency,
  ConvertedAmount,
} from "./types";

export default class Currencies implements MoneyHashPlugin<"currencies"> {
  readonly name = "currencies" as const;

  private hostContext: PluginContext | null = null;

  register(context: PluginContext) {
    this.hostContext = context;
  }

  /** Host context, guarded — throws if the plugin wasn't registered. */
  private get context(): PluginContext {
    throwIf(
      !this.hostContext,
      "Currencies must be registered as a MoneyHash plugin before use. Pass it via `plugins: [new Currencies()]`.",
    );
    return this.hostContext!;
  }

  private get publicApiKey(): string {
    const { publicApiKey } = this.context;
    throwIf(
      !publicApiKey,
      "publicApiKey on MoneyHash instance is required to use the currencies plugin!",
    );
    return publicApiKey!;
  }

  /**
   * Get the currencies supported for conversion.
   * @example
   * ```ts
   * const currencies = await moneyHash.currencies.getSupportedCurrencies();
   * // [{ code: "USD", name: "US Dollar", minorUnit: 2 }, ...]
   * ```
   */
  async getSupportedCurrencies(): Promise<Currency[]> {
    return this.context.sdkApiHandler.request<Currency[]>({
      api: "sdk:currencies:getSupportedCurrencies",
      payload: { publicApiKey: this.publicApiKey },
    });
  }

  /**
   * Convert an amount into one or more target currencies.
   * @example
   * ```ts
   * const { conversions, localCurrency } =
   *   await moneyHash.currencies.convertAmount({
   *     amount: 100,
   *     currency: "USD",
   *     targetCurrencies: ["AED", "EGP"],
   *     detectLocalCurrency: true,
   *   });
   * ```
   */
  async convertAmount({
    amount,
    currency,
    targetCurrencies,
    detectLocalCurrency,
    payerIp,
  }: ConvertAmountOptions): Promise<ConvertAmountResponse> {
    throwIf(
      typeof amount !== "number" || Number.isNaN(amount),
      "amount must be a number",
    );
    throwIf(!currency, "currency is required");
    throwIf(
      !Array.isArray(targetCurrencies) || targetCurrencies.length === 0,
      "targetCurrencies must be a non-empty array",
    );

    return this.context.sdkApiHandler.request<ConvertAmountResponse>({
      api: "sdk:currencies:convertAmount",
      payload: {
        publicApiKey: this.publicApiKey,
        amount,
        currency,
        targetCurrencies,
        detectLocalCurrency,
        payerIp,
      },
    });
  }
}
