/**
 * TradeHub | RBAC Engine
 * Path: /platform/security/rbac.js
 * Level: Production-grade frontend RBAC
 */

const RBAC = Object.freeze({
  ROLES: Object.freeze({
    ADMIN: "ROLE_ADMIN",
    WHOLESALER: "ROLE_WHOLESALER",
    RETAILER: "ROLE_RETAILER",
  }),

  PERMISSIONS: Object.freeze({
    ROLE_WHOLESALER: Object.freeze([
      "SELLER_DASHBOARD_ACCESS",
      "CATALOG_MANAGE",
      "ORDERS_MANAGE",
      "PAYMENTS_VIEW",
      "product:add",
      "product:edit",
      "bulk:pricing",
      "order:manage",
      "analytics:view",
    ]),

    ROLE_RETAILER: Object.freeze([
      "MARKETPLACE_ACCESS",
      "ORDERS_PLACE",
      "product:add",
      "product:edit",
      "order:manage",
      "analytics:view",
    ]),

    ROLE_ADMIN: Object.freeze(["*"]),
  }),

  /* =========================
       PERMISSION CHECK
    ========================= */

  hasPermission(role, permission) {
    const permissions = this.PERMISSIONS[role];

    if (!permissions) {
      console.warn("[RBAC] Unknown role:", role);
      return false;
    }

    if (permissions.includes("*")) return true;
    return permissions.includes(permission);
  },

  /* Legacy alias for compatibility */
  can(role, permission) {
    return this.hasPermission(role, permission);
  },

  /* =========================
       PATH ACCESS CHECK
    ========================= */

  canAccessPath(role, path) {
    if (role === this.ROLES.ADMIN) return true;

    const routeMap = {
      ROLE_WHOLESALER: "/seller-central",
      ROLE_RETAILER: "/marketplace",
    };

    const allowedBase = routeMap[role];
    if (!allowedBase) return false;

    return path.startsWith(allowedBase);
  },
});

export default RBAC;
