/**
 * TradeHub SMS Alert Templates
 * FINAL FIX – NO ERRORS
 */

const BRAND = "TRADEHUB";
const CURRENCY = "INR";

const safe = (val) => String(val).trim();

const formatAmount = (value) =>
  Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const SMS_TEMPLATES = Object.freeze({
  OTP: {
    priority: "HIGH",
    template: (code) => {
      return ` ${BRAND}: ${safe(code)} is your verification code. Valid for 5 mins. Do not share.`;
    },
  },

  ORDER_NEW: {
    priority: "HIGH",
    template: (orderId, amount) => {
      return `TH ALERT: New order #${safe(orderId)} for ${CURRENCY} ${formatAmount(amount)} received.`;
    },
  },

  PAYOUT_SENT: {
    priority: "MEDIUM",
    template: (amount) => {
      return `TH FINANCE: Payout of ${CURRENCY} ${formatAmount(amount)} has been sent to your bank.`;
    },
  },

  SECURITY_WARNING: {
    priority: "CRITICAL",
    template: () => {
      return `TH SECURITY: New login detected. If this was not you, secure your account immediately.`;
    },
  },
});
