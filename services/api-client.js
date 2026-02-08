/**
 * TradeHub Enterprise API Client
 * Grade: Amazon / Flipkart level
 * Scope: Web + Mobile + Future Micro-frontends
 */

const ENV = {
  DEV: "https://dev.api.tradehub.com/v1",
  STAGING: "https://staging.api.tradehub.com/v1",
  PROD: "https://api.tradehub.com/v1",
};

const CURRENT_ENV = "PROD"; // change via build pipeline

const API_CONFIG = {
  BASE_URL: ENV[CURRENT_ENV],
  TIMEOUT: 15000,
  RETRY_COUNT: 2,
  HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-App-Name": "TradeHub",
    "X-App-Version": "1.0.0",
    "X-Platform": "Seller-Central-Web",
  },
};

const API_CLIENT = {
  /* -------------------- TOKEN LAYER -------------------- */

  _getAccessToken() {
    return localStorage.getItem("th_access_token");
  },

  _getRefreshToken() {
    return localStorage.getItem("th_refresh_token");
  },

  _clearSession() {
    // Only remove authentication-related keys to avoid wiping unrelated app state
    localStorage.removeItem("th_access_token");
    localStorage.removeItem("th_refresh_token");
    localStorage.removeItem("th_user_profile");
    window.location.href = "/platform/identity/auth/login.html";
  },

  async _refreshToken() {
    try {
      const res = await fetch(`${API_CONFIG.BASE_URL}/auth/refresh`, {
        method: "POST",
        headers: API_CONFIG.HEADERS,
        body: JSON.stringify({
          refreshToken: this._getRefreshToken(),
        }),
      });

      if (!res.ok) throw new Error("Refresh failed");

      const data = await res.json();
      localStorage.setItem("th_access_token", data.accessToken);
      return data.accessToken;
    } catch {
      this._clearSession();
    }
  },

  /* -------------------- ERROR MAPPER -------------------- */

  _mapError(status, data) {
    const map = {
      400: "Invalid request data.",
      401: "Session expired.",
      403: "Access denied.",
      404: "Resource not found.",
      408: "Request timeout.",
      429: "Too many requests.",
      500: "Internal server error.",
      503: "Service temporarily unavailable.",
    };
    return map[status] || data?.message || "Unexpected error";
  },

  /* -------------------- CORE CALL -------------------- */

  async call(endpoint, method = "GET", payload = null, retry = 0) {
    const url = `${API_CONFIG.BASE_URL}${endpoint}`;
    const requestId = crypto.randomUUID();

    let token = this._getAccessToken();

    const options = {
      method,
      headers: {
        ...API_CONFIG.HEADERS,
        "X-Request-ID": requestId,
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      signal: AbortSignal.timeout(API_CONFIG.TIMEOUT),
    };

    if (payload) {
      options.body = JSON.stringify(payload);
    }

    try {
      const response = await fetch(url, options);

      // Handle expired token
      if (response.status === 401 && this._getRefreshToken()) {
        token = await this._refreshToken();
        return this.call(endpoint, method, payload);
      }

      const isJson = response.headers
        .get("content-type")
        ?.includes("application/json");

      const data = isJson ? await response.json() : null;

      if (!response.ok) {
        const apiErr = new Error(this._mapError(response.status, data));
        apiErr.status = response.status;
        throw apiErr;
      }

      return {
        success: true,
        requestId,
        data,
      };
    } catch (err) {
      if (retry < API_CONFIG.RETRY_COUNT) {
        return this.call(endpoint, method, payload, retry + 1);
      }

      console.error("TradeHub API Error:", err);
      const out = new Error(err?.message || "Network failure");
      out.requestId = requestId;
      out.success = false;
      throw out;
    }
  },
};

/* -------------------- CLEAN EXPORTS -------------------- */

export const GET = (url) => API_CLIENT.call(url);
export const POST = (url, data) => API_CLIENT.call(url, "POST", data);
export const PUT = (url, data) => API_CLIENT.call(url, "PUT", data);
export const PATCH = (url, data) => API_CLIENT.call(url, "PATCH", data);
export const DELETE = (url) => API_CLIENT.call(url, "DELETE");

export default API_CLIENT;
