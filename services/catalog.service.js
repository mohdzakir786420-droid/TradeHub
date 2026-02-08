/**
 * TradeHub Catalog Service
 * Grade: Enterprise / Amazon-scale
 * Depends on: Core API Client
 */

import { GET, POST, PUT, PATCH } from "./api-client.js";

/* -------------------- CONSTANTS -------------------- */

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

/* -------------------- UTIL HELPERS -------------------- */

const validateId = (id, label = "ID") => {
    if (!id) throw new Error(Catalog Error: ${label} is required.);
};

/* -------------------- SERVICE -------------------- */

export const CatalogService = {

    /* ---------- PRODUCT READ (QUERY SIDE) ---------- */

    async fetchProducts(filters = {}, page = DEFAULT_PAGE, limit = DEFAULT_LIMIT) {
        const params = new URLSearchParams({
            page,
            limit,
            ...filters
        });

        return GET(/catalog/products?${params.toString()});
    },

    async getProductDetails(productId) {
        validateId(productId, "Product ID");
        return GET(/catalog/products/${productId}/full-view);
    },

    async getProductAuditLogs(productId) {
        validateId(productId, "Product ID");
        return GET(/catalog/products/${productId}/logs);
    },

    /* ---------- PRODUCT WRITE (COMMAND SIDE) ---------- */

    async createProduct(productPayload) {
        if (!productPayload?.title || !productPayload?.categoryId) {
            throw new Error("Catalog Error: Title and Category are mandatory.");
        }

        return POST("/catalog/products", {
            ...productPayload,
            createdAt: Date.now()
        });
    },

    async updateProduct(productId, updateData) {
        validateId(productId, "Product ID");
        return PATCH(/catalog/products/${productId}, updateData);
    },

    /* ---------- VARIANT & PRICING ---------- */

    async updateBulkPricing(priceMappings = []) {
        if (!Array.isArray(priceMappings) || priceMappings.length === 0) {
            throw new Error("Catalog Error: Price mapping array required.");
        }

        return PUT("/catalog/variants/bulk-price-update", {
            items: priceMappings,
            requestedAt: Date.now()
        });
    },

    async syncVariantInventory(variantId, stockChange) {
        validateId(variantId, "Variant ID");

        if (typeof stockChange !== "number") {
            throw new Error("Catalog Error: stockChange must be numeric.");
        }

        return PATCH(/catalog/variants/${variantId}/inventory, {
            stockChange,
            syncedAt: Date.now()
        });
    },

    /* ---------- CATEGORY & ATTRIBUTES ---------- */

    async getCategoryAttributes(categoryId) {
        validateId(categoryId, "Category ID");
        return GET(/catalog/categories/${categoryId}/attributes);
    },

    async getAllCategories() {
        return GET("/catalog/categories/active-list");
    }
};