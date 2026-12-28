import type Agentic from "../plugins/agentic";

export type MoneyHashAgenticCommercePromptPill = {
  label: string;
  prompt: string;
};

export type MoneyHashAgenticCommerceTheme = "light" | "dark";

/**
 * Widget colors for one theme. Accepts any CSS color (`#4f46e5`,
 * `rgb(79 70 229)`, `oklch(0.51 0.23 277)`, ...). Anything left out keeps the
 * MoneyHash default, or is derived from the colors you set.
 */
export type MoneyHashAgenticCommerceColors = {
  /** Panel and input background. */
  background?: string;
  /** Main text color. */
  foreground?: string;
  /** Brand color: buttons, your messages, the send button and focus rings. */
  primary?: string;
  /**
   * Text and icons on `primary`. Defaults to black or white, whichever reads
   * better on `primary`.
   */
  primaryForeground?: string;
  /**
   * Assistant messages, hover states and subtle surfaces. Defaults to a tint
   * of `background` when that is set.
   */
  muted?: string;
  /** Secondary text, e.g. hints and descriptions. */
  mutedForeground?: string;
  /**
   * Borders and dividers. Defaults to a tint of `background` when that is
   * set.
   */
  border?: string;
  /** Success indicators, e.g. the online status dot. */
  success?: string;
};

export type MoneyHashAgenticCommerceAppearance = {
  /**
   * Base corner radius. A number is in px, or pass any CSS length. Larger
   * elements like the panel and message bubbles scale up from it.
   */
  borderRadius?: number | string;
  /** Colors per theme, applied when the widget is in that theme. */
  colors?: {
    light?: MoneyHashAgenticCommerceColors;
    dark?: MoneyHashAgenticCommerceColors;
  };
};

/** Passed to `onCreateConsent` when the customer starts paying in the chat. */
export type MoneyHashAgenticCommerceCreateConsentEvent = {
  /** The checkout the agent asked the customer to pay. */
  checkoutId: string;
  /** The checkout's total in major units, e.g. `"329.00"`. */
  amount: string;
  /** The checkout's ISO currency code, e.g. `"AED"`. */
  currency: string;
  /**
   * The saved card the customer chose, or `null` for a new card. Pass it to
   * the consent as `saved_card_id`: the customer then only approves with their
   * passkey, without paying a zero-auth intent first.
   */
  savedCardId: string | null;
};

/** What `onCreateConsent` resolves with, from your backend's consent. */
export type MoneyHashAgenticCommerceConsent = {
  consentId: string;
  /**
   * The zero-auth intent the customer pays to add their card. Leave it out
   * when the consent reuses a saved card: the customer then only approves
   * with their passkey.
   */
  intentId?: string | null;
  /** The intent's secret, which authorizes the widget's requests on it. */
  intentSecret?: string | null;
};

/** Passed to `onExecutePayment` once the customer approved the consent. */
export type MoneyHashAgenticCommerceExecutePaymentEvent = {
  consentId: string;
};

/** What `onExecutePayment` resolves with, from your backend's order. */
export type MoneyHashAgenticCommercePaymentResult = {
  /** Your order reference, shown to the customer by the assistant. */
  orderId?: string | null;
};

/**
 * A Trigger the agent proposed and the customer confirmed in the chat. The
 * fields are the body of the agentic service's `POST /triggers/`, apart from
 * `customer` and `consent_id`, which your backend adds.
 */
export type MoneyHashAgenticCommerceTriggerProposal = {
  wake_up_condition: "AVAILABILITY" | "PRICE" | "TIME";
  subject: {
    line_items: { variant_id: string; quantity: number }[];
    product_title: string;
    variant_title: string | null;
  };
  /** For `PRICE`: buy when the unit price is at or below this. */
  target_price: string | null;
  /** For `TIME`: the moment to buy at, as an ISO date-time in UTC. */
  moment: string | null;
  /** The most the purchase may cost, in major units. */
  maximum_total: string;
  currency: string;
  /** When the Trigger stops, as an ISO date-time in UTC. */
  valid_until: string;
};

/** Passed to `onCreateTrigger` when the customer confirms a Trigger. */
export type MoneyHashAgenticCommerceCreateTriggerEvent = {
  proposal: MoneyHashAgenticCommerceTriggerProposal;
  /**
   * The saved card the customer chose, or `null` for a new card. Pass it to
   * the Trigger's consent as `saved_card_id`.
   */
  savedCardId: string | null;
};

/** What `onCreateTrigger` resolves with: the Trigger's consent and its id. */
export type MoneyHashAgenticCommerceTrigger =
  MoneyHashAgenticCommerceConsent & {
    triggerId: string;
  };

/**
 * One change to a checkout's delivery, as the assistant proposed it and the
 * customer confirmed it. Ids are the ones your checkout listed.
 */
export type MoneyHashAgenticCommerceFulfillmentChange =
  | { type: "set_shipping_address"; destination_id: string }
  | {
      type: "set_shipping_address";
      address: {
        first_name: string;
        last_name: string;
        street_address: string;
        extended_address?: string;
        address_locality: string;
        address_region?: string;
        /** ISO 3166-1 alpha-2, e.g. `AE`. */
        address_country: string;
        postal_code?: string;
        phone_number?: string;
      };
    }
  | { type: "select_fulfillment"; method_type: "shipping"; option_id: string }
  | {
      type: "select_fulfillment";
      method_type: "pickup";
      pickup_location_id: string;
      option_id?: string;
    };

/** Passed to `onUpdateCheckout` when the customer confirms a delivery change. */
export type MoneyHashAgenticCommerceUpdateCheckoutEvent = {
  checkoutId: string;
  change: MoneyHashAgenticCommerceFulfillmentChange;
};

/** Whether your backend applied the change or refused it under its rules. */
export type MoneyHashAgenticCommerceUpdateCheckoutResult = "done" | "refused";

/**
 * Your backend calls for paying in the chat. They run on your page, so they
 * can call your backend with your own session, and must reject when your
 * backend refuses.
 */
export type MoneyHashAgenticCommercePaymentHandlers = {
  /**
   * The customer said they want to pay: create a MoneyHash consent for the
   * checkout on your backend and resolve with it.
   */
  onCreateConsent: (
    event: MoneyHashAgenticCommerceCreateConsentEvent,
  ) => Promise<MoneyHashAgenticCommerceConsent>;
  /**
   * The customer approved the consent with their passkey: charge it on your
   * backend, place the order and resolve with it.
   */
  onExecutePayment: (
    event: MoneyHashAgenticCommerceExecutePaymentEvent,
  ) => Promise<MoneyHashAgenticCommercePaymentResult>;
  /**
   * Optional, for buying later: the customer confirmed a Trigger. Create a
   * MoneyHash consent of type `TRIGGER` for it on your backend, then the
   * Trigger bound to that consent, and resolve with both. The customer then
   * approves with their passkey. Leave it out when your store doesn't offer
   * Triggers: the widget then tells the customer.
   */
  onCreateTrigger?: (
    event: MoneyHashAgenticCommerceCreateTriggerEvent,
  ) => Promise<MoneyHashAgenticCommerceTrigger>;
  /**
   * Optional, for checkouts with delivery or pickup: the customer confirmed a
   * change to the checkout's address, pickup location or delivery option.
   * Apply it to the checkout on your backend for the logged-in customer and
   * resolve with `done`, or `refused` when your rules don't allow it. Reject
   * when your backend can't be reached. Return no checkout: MoneyHash reads
   * it from your store. Leave it out when nothing you sell is delivered.
   */
  onUpdateCheckout?: (
    event: MoneyHashAgenticCommerceUpdateCheckoutEvent,
  ) => Promise<MoneyHashAgenticCommerceUpdateCheckoutResult>;
};

/**
 * What the widget uses of your MoneyHash headless instance: the `Agentic`
 * plugin's passkey methods.
 */
export type MoneyHashAgenticCommerceMoneyHash = {
  agentic: Pick<
    Agentic,
    | "generatePassKeyOptions"
    | "authenticatePassKey"
    | "verifyPassKeyAuthentication"
  >;
};

/**
 * Configuration for the commerce chat widget. `chatSession`, `publicApiKey`,
 * `customerId`, `moneyHash` and the payment handlers are required; everything
 * else falls back to the MoneyHash default.
 */
export type MoneyHashAgenticCommerceConfig =
  MoneyHashAgenticCommercePaymentHandlers & {
    /**
     * Your page's MoneyHash headless instance, created with your public API key
     * and the `Agentic` plugin.
     * @example
     * ```ts
     * const moneyHash = new MoneyHash({
     *   type: "payment",
     *   publicApiKey,
     *   plugins: [new Agentic()],
     * });
     *
     * new MoneyHashAgenticCommerce({ moneyHash, ... });
     * ```
     */
    moneyHash: MoneyHashAgenticCommerceMoneyHash;
    /**
     * The customer's chat session. Your backend issues a chat token for the
     * customer with your secret API key.
     */
    chatSession: string;
    /**
     * Your account public API key. The widget uses it to collect the customer's
     * card and approve the payment with their passkey.
     */
    publicApiKey: string;
    /**
     * The customer's MoneyHash customer ID, the same customer your backend
     * creates the consents for. The customer can pay with one of their saved
     * cards instead of adding a new one.
     */
    customerId: string;
    /** Color theme of the widget. Defaults to `light`. */
    theme?: MoneyHashAgenticCommerceTheme;
    /** Corner radius and colors for each theme. */
    appearance?: MoneyHashAgenticCommerceAppearance;
    /** Shown in the chat header and the welcome message. */
    assistantName?: string;
    /** Replaces the MoneyHash logo in the header, welcome message and launcher. */
    logoUrl?: string;
    /** Suggested prompts under "Try asking" on an empty conversation. */
    quickPrompts?: string[];
    /** Prompt pills under "Popular picks" in the empty cart. */
    cartPopularPicks?: MoneyHashAgenticCommercePromptPill[];
  };
