/**
 * TradeHub | Onboarding Flow Guard
 * Path: /platform/onboarding/guards/onboarding-guard.js
 */

const OnboardingGuard = {
  STEPS: {
    BUSINESS: "PENDING_BUSINESS_INFO",
    DOCUMENTS: "PENDING_DOCS_UPLOAD",
    BANK: "PENDING_BANK_VERIFY",
    REVIEW: "UNDER_ADMIN_REVIEW",
    ACTIVE: "LIVE_SELLER",
  },

  STEP_ROUTES: {
    PENDING_BUSINESS_INFO:
      "/platform/onboarding/kyc/business-verification.html",
    PENDING_DOCS_UPLOAD: "/platform/onboarding/kyc/documents.html",
    PENDING_BANK_VERIFY: "/platform/onboarding/bank/verification.html",
    UNDER_ADMIN_REVIEW: "/platform/onboarding/approvals/status.html",
  },

  validate: () => {
    const path = window.location.pathname;

    let user;
    try {
      user = JSON.parse(localStorage.getItem("th_user_profile"));
    } catch (e) {
      console.error("[OnboardingGuard] Corrupted user session");
      return;
    }

    // Only wholesalers require onboarding enforcement
    if (!user || user.role !== "ROLE_WHOLESALER") return;

    const status = user.onboarding_status;

    // Unknown status fallback
    if (!Object.values(OnboardingGuard.STEPS).includes(status)) {
      console.warn(
        "[OnboardingGuard] Unknown onboarding status. Redirecting safely.",
      );
      window.location.href = OnboardingGuard.STEP_ROUTES.PENDING_BUSINESS_INFO;
      return;
    }

    // ACTIVE sellers are free
    if (status === OnboardingGuard.STEPS.ACTIVE) return;

    const requiredRoute = OnboardingGuard.STEP_ROUTES[status];

    // Prevent redirect loop
    if (path === requiredRoute) return;

    // Allow onboarding-related pages
    if (path.startsWith("/platform/onboarding/")) {
      if (path !== requiredRoute) {
        window.location.href = requiredRoute;
      }
      return;
    }

    // Block Seller Central until onboarding completes
    if (path.startsWith("/seller-central")) {
      console.warn("[OnboardingGuard] Onboarding incomplete. Redirecting.");
      window.location.href = requiredRoute;
    }
  },
};

/* =========================
   INIT AFTER AUTH GUARD
========================= */

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("th_access_token")) {
    OnboardingGuard.validate();
  }
});
