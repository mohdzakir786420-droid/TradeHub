/**
 * TradeHub Inventory & Warehouse Service
 * Grade: Enterprise / Accounting Safe
 */

import { GET, POST, PATCH } from "./api-client.js";

/* -------------------- ENUMS -------------------- */

const ADJUSTMENT_REASONS = Object.freeze({
  PHYSICAL_AUDIT: "PHYSICAL_AUDIT",
  DAMAGED_IN_WAREHOUSE: "DAMAGED_IN_WAREHOUSE",
  RESTOCK: "RESTOCK",
  RETURN_REVERSAL: "RETURN_REVERSAL",
});

/* -------------------- HELPERS -------------------- */

const requireId = (id, label) => {
  if (!id) throw new Error(`Inventory Service: ${label} is required.`);
};

const ensureNumber = (value, label) => {
  if (typeof value !== "number" || isNaN(value)) {
    throw new Error(`Inventory Service: ${label} must be a valid number.`);
  }
};

/* -------------------- SERVICE -------------------- */

export const InventoryService = {
  /* ---------- LIVE STOCK ---------- */

  async fetchLiveInventory(filters = {}, page = 1, limit = 50) {
    const params = new URLSearchParams({
      page,
      limit,
      ...filters,
    });

    return GET(`/inventory/stock-list?${params.toString()}`);
  },

  async getLowStockAlerts(warehouseId = null) {
    const query = warehouseId ? `?warehouseId=${warehouseId}` : "";
    return GET(`/inventory/alerts/critical${query}`);
  },

  /* ---------- STOCK ADJUSTMENTS ---------- */

  async adjustStock({
    variantId,
    adjustment,
    reason,
    warehouseId,
    referenceId = null,
  }) {
    requireId(variantId, "Variant ID");
    requireId(warehouseId, "Warehouse ID");
    ensureNumber(adjustment, "Adjustment Quantity");

    if (!Object.values(ADJUSTMENT_REASONS).includes(reason)) {
      throw new Error("Inventory Service: Invalid adjustment reason.");
    }

    return POST(`/inventory/adjust/${variantId}`, {
      adjustment,
      reason,
      warehouseId,
      referenceId, // prevents double adjustments
      adjustedAt: Date.now(),
    });
  },

  /* ---------- REPLENISHMENT ---------- */

  async getReplenishmentPlan(warehouseId = null) {
    const query = warehouseId ? `?warehouseId=${warehouseId}` : "";
    return GET(`/inventory/replenishment-plan${query}`);
  },

  async updateSafetyThreshold(variantId, minQuantity, warehouseId) {
    requireId(variantId, "Variant ID");
    requireId(warehouseId, "Warehouse ID");
    ensureNumber(minQuantity, "Minimum Quantity");

    return PATCH(`/inventory/thresholds/${variantId}`, {
      minQuantity,
      warehouseId,
    });
  },

  /* ---------- AUDIT & HISTORY ---------- */

  async getStockMovementLogs(variantId, warehouseId, page = 1, limit = 100) {
    requireId(variantId, "Variant ID");
    requireId(warehouseId, "Warehouse ID");

    const params = new URLSearchParams({ page, limit });

    return GET(
      `/inventory/logs/${variantId}/${warehouseId}?${params.toString()}`,
    );
  },

  async getWarehouseDistribution(productId) {
    requireId(productId, "Product ID");
    return GET(`/inventory/distribution/${productId}`);
  },
};
