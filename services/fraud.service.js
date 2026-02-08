/**
 * TradeHub Fraud & Dispute Service
 * Grade: Enterprise / Legal-Safe
 */

import { GET, POST, PATCH } from "./api-client.js";

/* -------------------- ENUMS -------------------- */

const ISSUE_TYPES = Object.freeze({
  WRONG_PRODUCT: "WRONG_PRODUCT",
  EMPTY_BOX: "EMPTY_BOX",
  DAMAGED_ITEM: "DAMAGED_ITEM",
});

const DEFAULT_PRIORITY = "NORMAL";

/* -------------------- VALIDATORS -------------------- */

const requireId = (id, label) => {
  if (!id) throw new Error(`Fraud Service: ${label} is required.`);
};

const validateIssueType = (type) => {
  if (!Object.values(ISSUE_TYPES).includes(type)) {
    throw new Error("Fraud Service: Invalid issue type.");
  }
};

/* -------------------- SERVICE -------------------- */

export const FraudService = {
  /* ---------- BUYER RISK INTELLIGENCE ---------- */

  async getBuyerRiskScore(buyerId) {
    requireId(buyerId, "Buyer ID");
    return GET(`/fraud-intelligence/buyer-profile/${buyerId}`);
  },

  async flagSuspiciousOrder(orderId, reasonCode, severity = "MEDIUM") {
    requireId(orderId, "Order ID");
    requireId(reasonCode, "Reason Code");

    return POST("/fraud-intelligence/flag-order", {
      orderId,
      reasonCode,
      severity,
      flaggedAt: Date.now(),
    });
  },

  /* ---------- SPF DISPUTE MANAGEMENT ---------- */

  async raiseSPFClaim(claimData) {
    const {
      orderId,
      issueType,
      description,
      evidenceLinks = [],
      priority = DEFAULT_PRIORITY,
    } = claimData;

    requireId(orderId, "Order ID");
    validateIssueType(issueType);

    if (!description || description.length < 10) {
      throw new Error("Fraud Service: Description too short.");
    }

    return POST("/disputes/spf-claims", {
      orderId,
      issueType,
      description,
      evidenceLinks,
      priority,
      submittedAt: Date.now(),
    });
  },

  async getClaimStatus(claimId) {
    requireId(claimId, "Claim ID");
    return GET(`/disputes/spf-claims/${claimId}/status`);
  },

  async fetchAllDisputes(filters = {}, page = 1, limit = 50) {
    const params = new URLSearchParams({
      page,
      limit,
      ...filters,
    });

    return GET(`/disputes/spf-claims?${params.toString()}`);
  },

  /* ---------- LOGISTICS FRAUD ---------- */

  async reportLogisticsFraud(riderId, orderId, incidentDetails = {}) {
    requireId(riderId, "Rider ID");
    requireId(orderId, "Order ID");

    return POST("/fraud-intelligence/logistics-complaint", {
      riderId,
      orderId,
      incidentDetails,
      reportedAt: Date.now(),
    });
  },

  /* ---------- ANALYTICS ---------- */

  async getFraudImpactAnalytics() {
    return GET("/fraud-intelligence/loss-analytics");
  },
};
