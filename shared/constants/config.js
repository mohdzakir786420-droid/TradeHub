/**
 * TradeHub Global Configuration & Status Registry
 * Scope: Application-wide constants, enums & environment safety
 * Version: 4.2.x
 */

/* ===============================
   APPLICATION CONFIG
=============================== */
export const APP_CONFIG = Object.freeze({
  NAME: "TradeHub Enterprise",
  VERSION: "4.2.0",
  CURRENCY: "INR",
  LOCALE: "en-IN",
  SUPPORT_EMAIL: "support@tradehub.com",

  BRAND: "TRADEHUB",
  TIMEZONE: "Asia/Kolkata",

  FEATURES: Object.freeze({
    LIVE_NOTIFICATIONS: true,
    MULTI_SELLER: true,
    AUTO_PAYOUTS: true,
  }),
});

/* ===============================
   STATUS ENUMS (IMMUTABLE)
=============================== */
export const STATUS_CODES = Object.freeze({
  ORDER: Object.freeze({
    PENDING: "PENDING",
    CONFIRMED: "CONFIRMED",
    PACKED: "PACKED",
    SHIPPED: "SHIPPED",
    DELIVERED: "DELIVERED",
    CANCELLED: "CANCELLED",
    RETURNED: "RETURNED",
  }),

  SELLER: Object.freeze({
    ACTIVE: "ACTIVE",
    UNDER_REVIEW: "UNDER_REVIEW",
    SUSPENDED: "SUSPENDED",
    BLACKLISTED: "BLACKLISTED",
  }),

  PAYMENT: Object.freeze({
    INITIATED: "INITIATED",
    SUCCESS: "SUCCESS",
    FAILED: "FAILED",
    REFUNDED: "REFUNDED",
  }),

  PAYOUT: Object.freeze({
    PENDING: "PENDING",
    PROCESSING: "PROCESSING",
    SENT: "SENT",
    FAILED: "FAILED",
  }),
});

/* ===============================
   VALIDATION HELPERS
=============================== */
export const isValidStatus = (group, value) => {
  return Boolean(
    STATUS_CODES[group] && Object.values(STATUS_CODES[group]).includes(value),
  );
};

/* ===============================
   DISPLAY HELPERS
=============================== */
export const STATUS_LABELS = Object.freeze({
  SUCCESS: "Success",
  FAILED: "Failed",
  PENDING: "Pending",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
});
