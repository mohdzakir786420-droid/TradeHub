/**
 * TradeHub Order Management Service
 * Grade: Enterprise / SLA & Concurrency Safe
 */

import { GET, POST, PATCH } from "./api-client.js";

/* -------------------- ENUMS -------------------- */

const ORDER_STATUS = Object.freeze({
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  PACKED: "PACKED",
  SHIPPED: "SHIPPED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
  RTO: "RTO",
});

const RETURN_ACTIONS = Object.freeze({
  APPROVE: "APPROVE",
  REJECT: "REJECT",
  NEED_MORE_INFO: "NEED_MORE_INFO",
});

/* -------------------- HELPERS -------------------- */

const requireId = (id, label) => {
  if (!id) throw new Error(`Orders Service: ${label} is required.`);
};

const validateEnum = (value, enumObj, label) => {
  if (!Object.values(enumObj).includes(value)) {
    throw new Error(`Orders Service: Invalid ${label}.`);
  }
};

/* -------------------- SERVICE -------------------- */

export const OrdersService = {
  /* ---------- ORDER RETRIEVAL ---------- */

  async fetchOrders(filters = {}, page = 1, limit = 50) {
    const params = new URLSearchParams({
      ...filters,
      page,
      limit,
    });

    return GET(`/orders/list?${params.toString()}`);
  },

  async getOrderDetails(orderId) {
    requireId(orderId, "Order ID");
    return GET(`/orders/details/${orderId}`);
  },

  /* ---------- WORKFLOW ---------- */

  async bulkAcceptOrders(orderIds, referenceId) {
    if (!Array.isArray(orderIds) || !orderIds.length) {
      throw new Error("Orders Service: orderIds must be a non-empty array.");
    }

    return POST("/orders/workflow/bulk-accept", {
      orderIds,
      referenceId, // prevents double processing
    });
  },

  async updateStatus({
    orderId,
    nextStatus,
    metadata = {},
    referenceId = null,
  }) {
    requireId(orderId, "Order ID");
    validateEnum(nextStatus, ORDER_STATUS, "Order Status");

    return PATCH(`/orders/${orderId}/transition`, {
      status: nextStatus,
      referenceId,
      ...metadata,
    });
  },

  /* ---------- LOGISTICS ---------- */

  async generateShippingLabels(orderIds) {
    if (!orderIds?.length) {
      throw new Error(
        "Orders Service: orderIds required for label generation.",
      );
    }

    return POST("/orders/logistics/generate-labels", {
      orderIds,
      format: "PDF",
      includeBarcode: true,
    });
  },

  async createManifest({ orderIds, courierPartner, pickupSlot }) {
    if (!orderIds?.length || !courierPartner) {
      throw new Error("Orders Service: Invalid manifest payload.");
    }

    return POST("/orders/logistics/manifest", {
      orderIds,
      courierPartner,
      pickupSlot,
      createdAt: Date.now(),
    });
  },

  /* ---------- SLA & PERFORMANCE ---------- */

  async getUrgentSLAAlerts(hours = 6) {
    return GET(`/orders/performance/sla-at-risk?withinHours=${hours}`);
  },

  /* ---------- RETURNS & RTO ---------- */

  async handleReturnRequest(orderId, action, reason, evidenceLinks = []) {
    requireId(orderId, "Order ID");
    validateEnum(action, RETURN_ACTIONS, "Return Action");

    return POST(`/orders/${orderId}/return-action`, {
      action,
      reason,
      evidenceLinks,
    });
  },
};
