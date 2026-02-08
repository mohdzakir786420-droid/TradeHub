/**
 * TradeHub Payments & Settlement Service
 * Grade: Fintech / Compliance Safe
 */

import { GET, POST, PUT } from "./api-client.js";

/* -------------------- ENUMS -------------------- */

const SETTLEMENT_STATUS = Object.freeze({
    PENDING: "PENDING",
    PROCESSING: "PROCESSING",
    SETTLED: "SETTLED",
    ON_HOLD: "ON_HOLD",
    FAILED: "FAILED"
});

const TAX_REPORT_TYPE = Object.freeze({
    GSTR1: "GSTR-1",
    GSTR3B: "GSTR-3B",
    TDS: "TDS",
    TCS: "TCS"
});

/* -------------------- HELPERS -------------------- */

const requireId = (id, label) => {
    if (!id) throw new Error(Payments Service: ${label} is required.);
};

const validateEnum = (value, enumObj, label) => {
    if (!Object.values(enumObj).includes(value)) {
        throw new Error(Payments Service: Invalid ${label}.);
    }
};

/* -------------------- SERVICE -------------------- */

export const PaymentsService = {

    /* ---------- PAYOUTS & SETTLEMENTS ---------- */

    async fetchPayoutSummary() {
        return GET("/payments/payout-summary");
    },

    async getSettlementDetails(settlementId) {
        requireId(settlementId, "Settlement ID");
        return GET(/payments/settlements/${settlementId});
    },

    async getOrderTransactions(orderId) {
        requireId(orderId, "Order ID");
        return GET(/payments/transactions/order/${orderId});
    },

    /* ---------- TAX & COMPLIANCE ---------- */

    async requestTaxReport({ month, year, type }) {
        validateEnum(type, TAX_REPORT_TYPE, "Tax Report Type");

        return POST("/payments/reports/tax", {
            month,
            year,
            type,
            requestedAt: Date.now()
        });
    },

    async getTaxCertificates() {
        return GET("/payments/compliance/certificates");
    },

    /* ---------- BANKING ---------- */

    async updateBankDetails(bankPayload, referenceId) {
        if (!bankPayload?.accountNumber || !bankPayload?.ifsc) {
            throw new Error("Payments Service: Invalid bank details.");
        }

        return PUT("/payments/bank-account/update", {
            ...bankPayload,
            referenceId // prevents duplicate verification
        });
    },

    /* ---------- PAYOUT REQUESTS ---------- */

    async requestExpressPayout(amount, referenceId) {
        if (!amount || amount <= 0) {
            throw new Error("Payments Service: Invalid payout amount.");
        }

        return POST("/payments/payouts/express-request", {
            amount,
            referenceId
        });
    },

    /* ---------- ANALYTICS ---------- */

    async getProfitabilityAnalytics(range = "last_30_days") {
        return GET(/payments/analytics/profitability?range=${range});
    }
};