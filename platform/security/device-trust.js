/**
 * TradeHub | Device Trust & Fingerprinting Service
 * Purpose: Detect new devices & reduce account takeover risk
 * Level: Frontend Security Signal (Advisory)
 */

class DeviceTrust {
  constructor() {
    this.TRUST_KEY = "th_trusted_devices";
    this.MAX_DEVICES = 3;
  }

  /* =========================
       DEVICE FINGERPRINT
    ========================= */

  async getDeviceFingerprint() {
    const data = [
      navigator.userAgent,
      navigator.platform,
      navigator.language,
      screen.colorDepth,
      `${screen.width}x${screen.height}`,
    ].join("|");

    const encoder = new TextEncoder();
    const encoded = encoder.encode(data);

    const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  /* =========================
       TRUST CHECK
    ========================= */

  async isDeviceTrusted() {
    const trustedDevices = this.getTrustedDevices();
    const currentFingerprint = await this.getDeviceFingerprint();

    return trustedDevices.includes(currentFingerprint);
  }

  /* =========================
       REGISTER DEVICE
    ========================= */

  async trustThisDevice() {
    const trustedDevices = this.getTrustedDevices();
    const fingerprint = await this.getDeviceFingerprint();

    if (!trustedDevices.includes(fingerprint)) {
      trustedDevices.unshift(fingerprint);
    }

    // Limit trusted devices
    const limited = trustedDevices.slice(0, this.MAX_DEVICES);
    localStorage.setItem(this.TRUST_KEY, JSON.stringify(limited));

    console.info("[DeviceTrust] Device marked as trusted");
  }

  /* =========================
       SECURITY SIGNAL
    ========================= */

  async checkSecurityRisk() {
    const trusted = await this.isDeviceTrusted();

    if (!trusted) {
      console.warn("[Security] Unrecognized device detected");
      return {
        status: "UNTRUSTED_DEVICE",
        action: "REQUIRE_OTP",
      };
    }

    return {
      status: "SECURE",
      action: "ALLOW",
    };
  }

  /* =========================
       HELPERS
    ========================= */

  getTrustedDevices() {
    try {
      const data = localStorage.getItem(this.TRUST_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.warn("[DeviceTrust] Failed to read trusted devices", e);
      return [];
    }
  }
}

/* =========================
   GLOBAL INSTANCE
========================= */

const deviceTrust = new DeviceTrust();

export default deviceTrust;
export { deviceTrust };
