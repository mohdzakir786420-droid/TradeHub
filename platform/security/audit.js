/**
 * TradeHub | Central Route Guard
 * Path: /platform/security/route-guard.js
 * Responsibility: Auth, Role, Device & Access Control
 */

import RBAC from "./rbac.js";
import tokenManager from "./token-manager.js";
import deviceTrust from "./device-trust.js";

const RouteGuard = {
  async protect() {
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

    const isPublic = PUBLIC_ROUTES.some((p) => path === p);

    /* =========================
           AUTH CHECK
        ========================= */

    if (!tokenManager.hasValidSession() && !isPublic) {
      console.warn("[Guard] No session. Redirecting to login.");
      window.location.href = "/platform/identity/auth/login.html";
      return;
    }

    if (tokenManager.hasValidSession() && isPublic) {
      this.redirectToHome();
      return;
    }

    /* =========================
           DEVICE TRUST CHECK
        ========================= */

    const deviceStatus = await deviceTrust.checkSecurityRisk();
    if (deviceStatus.status === "UNTRUSTED_DEVICE") {
      console.warn("[Guard] Untrusted device. Extra verification required.");
      window.location.href = "/platform/identity/auth/otp.html";
      return;
    }

    /* =========================
           ROLE & PATH CHECK
        ========================= */

    const role = tokenManager.getUserRole();
    if (!RBAC.canAccessPath(role, path)) {
      console.warn("[Guard] Role access denied:", role);
      this.redirectToHome();
      return;
    }
  },

  redirectToHome() {
    const role = tokenManager.getUserRole();

    const HOME_MAP = {
      ROLE_ADMIN: "/admin-console/analytics/revenue.html",
      ROLE_WHOLESALER: "/seller-central/wholesaler/home/index.html",
      ROLE_RETAILER: "/marketplace/index.html",
    };

    window.location.href = HOME_MAP[role] || "/";
  },
};

/* =========================
   AUTO INIT
========================= */

document.addEventListener("DOMContentLoaded", () => {
  RouteGuard.protect();
});
