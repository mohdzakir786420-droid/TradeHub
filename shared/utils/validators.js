/**
 * TradeHub Global Validators
 * Level: Enterprise / Production Ready
 */

export const validators = {
  /* ===============================
       GST Number Validation (India)
       =============================== */
  isValidGST(gst = "") {
    if (typeof gst !== "string") return false;

    const value = gst.trim().toUpperCase();

    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

    return gstRegex.test(value);
  },

  /* ===============================
       Email Validation (RFC Safe)
       =============================== */
  isValidEmail(email = "") {
    if (typeof email !== "string") return false;

    const value = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    return emailRegex.test(value);
  },

  /* ===============================
       Phone Validation (India +91)
       =============================== */
  isValidPhone(phone = "") {
    if (typeof phone !== "string" && typeof phone !== "number") return false;

    const value = phone.toString().trim();

    // supports: 9876543210, +919876543210
    const phoneRegex = /^(?:\+91)?[6-9]\d{9}$/;

    return phoneRegex.test(value);
  },

  /* ===============================
       Empty / Required Check
       =============================== */
  isEmpty(value) {
    if (value === null || value === undefined) return true;

    if (typeof value === "string") {
      return value.trim().length === 0;
    }

    if (Array.isArray(value)) {
      return value.length === 0;
    }

    if (typeof value === "object") {
      return Object.keys(value).length === 0;
    }

    return false;
  },

  /* ===============================
       Min Length
       =============================== */
  minLength(value = "", length = 1) {
    return typeof value === "string" && value.trim().length >= length;
  },

  /* ===============================
       Max Length
       =============================== */
  maxLength(value = "", length = 255) {
    return typeof value === "string" && value.length <= length;
  },
};
