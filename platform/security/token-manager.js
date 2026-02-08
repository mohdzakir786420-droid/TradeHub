/**
 * TradeHub | Token Manager Service
 * Purpose: Securely manage Authentication Tokens & Session State
 * Level: Production-ready (Frontend)
 */

class TokenManager {
  constructor() {
    // Use same keys as other modules (th_ prefix)
    this.TOKEN_KEY = "th_access_token";
    this.REFRESH_KEY = "th_refresh_token";
    this.USER_KEY = "th_user_profile";
  }

  /* =======================
       SESSION SETUP
    ======================= */

  setSession(accessToken, refreshToken, userProfile) {
    if (!accessToken || !userProfile) {
      console.error("[TokenManager] Invalid session data");
      return;
    }

    localStorage.setItem(this.TOKEN_KEY, accessToken);
    if (refreshToken) {
      localStorage.setItem(this.REFRESH_KEY, refreshToken);
    }
    localStorage.setItem(this.USER_KEY, JSON.stringify(userProfile));

    console.info("[TokenManager] Session stored successfully");
  }

  /* =======================
       TOKEN GETTERS
    ======================= */

  getAccessToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken() {
    return localStorage.getItem(this.REFRESH_KEY);
  }

  /* =======================
       USER DATA
    ======================= */

  getUserProfile() {
    try {
      const data = localStorage.getItem(this.USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      console.error("[TokenManager] Corrupted user profile");
      return null;
    }
  }

  getUserRole() {
    const user = this.getUserProfile();
    return user?.role || null;
  }

  /* =======================
       TOKEN VALIDATION
    ======================= */

  isAuthenticated() {
    const token = this.getAccessToken();
    if (!token) return false;

    // Basic JWT structure check: header.payload.signature
    const parts = token.split(".");
    return parts.length === 3;
  }

  /* =======================
       SESSION VALIDATION
    ======================= */

  hasValidSession() {
    return this.isAuthenticated() && this.getUserProfile() !== null;
  }

  /* =======================
       LOGOUT
    ======================= */

  clearSession({ redirect = true } = {}) {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);

    console.info("[TokenManager] Session cleared");

    if (redirect) {
      window.location.replace("/platform/identity/auth/login.html");
    }
  }
}

/* =======================
   GLOBAL INSTANCE
======================= */

const tokenManager = new TokenManager();

export default tokenManager;
export { tokenManager };
