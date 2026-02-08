/**
 * TradeHub | Central Route Guard
 * Path: /platform/security/route-guard.js
 */

const RouteGuard = {
  protect: async () => {
    const path = window.location.pathname;

    /* =========================
           PUBLIC ROUTES
        ========================= */
    const PUBLIC_ROUTES = [
      "/",
      "/index.html",
      "/platform/identity/auth/login.html",
      "/platform/identity/auth/register.html",
      "/platform/identity/auth/otp.html",
    ];

    const isPublic = PUBLIC_ROUTES.includes(path);

    /* =========================
           SESSION CHECK
        ========================= */
    const token = localStorage.getItem("th_access_token");
    let user = null;
    try {
      const userRaw = localStorage.getItem("th_user_profile");
      user = userRaw ? JSON.parse(userRaw) : null;
    } catch (e) {
      console.warn("[Guard] Failed to parse user profile from storage", e);
      user = null;
    }

    if (!token && !isPublic) {
      console.warn("[Guard] No session. Redirecting to login.");
      window.location.href = "/platform/identity/auth/login.html";
      return;
    }

    if (token && isPublic) {
      redirectToHome(user?.role);
      return;
    }

    /* =========================
           DEVICE TRUST CHECK
        ========================= */
    if (window.deviceTrust) {
      const risk = await deviceTrust.checkSecurityRisk();
      if (risk === "UNTRUSTED_DEVICE" || risk?.status === "UNTRUSTED_DEVICE") {
        console.warn("[Guard] Untrusted device detected.");
        window.location.href = "/platform/identity/auth/otp.html";
        return;
      }
    }

    /* =========================
           ROLE BASED PATH CHECK
        ========================= */
    if (user && user.role) {
      // Admin protection
      if (path.startsWith("/admin-console") && user.role !== "ROLE_ADMIN") {
        redirectToHome(user.role);
        return;
      }

      // Wholesaler protection
      if (
        path.startsWith("/seller-central") &&
        user.role !== "ROLE_WHOLESALER"
      ) {
        redirectToHome(user.role);
        return;
      }

      // Retailer protection
      if (path.startsWith("/marketplace") && user.role !== "ROLE_RETAILER") {
        redirectToHome(user.role);
        return;
      }
    }
  },
};

/* =========================
   ROLE HOME REDIRECT
========================= */

function redirectToHome(role) {
  const HOME = {
    ROLE_ADMIN: "/admin-console/analytics/revenue.html",
    ROLE_WHOLESALER: "/seller-central/wholesaler/home/index.html",
    ROLE_RETAILER: "/marketplace/index.html",
  };

  window.location.href = HOME[role] || "/";
}

/* =========================
   AUTO INIT
========================= */

document.addEventListener("DOMContentLoaded", () => {
  RouteGuard.protect();
});
