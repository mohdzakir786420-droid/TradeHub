/**
 * TradeHub Notification & Alert Service
 * Purpose: Real-time seller engagement, SLA warnings, and system broadcasts.
 * Capability: Multi-channel preferences, read/unread tracking, and live-sync.
 */

import { GET, POST, PATCH } from './api-client.js';

export const NotificationService = {

    // --- ALERT RETRIEVAL ---

    /**
     * Fetch unread alerts for the dashboard bell icon.
     * Categorizes by priority: 'URGENT' (SLA/Fraud), 'INFO' (Payment), 'SYSTEM'.
     */
    async fetchUnreadAlerts() {
        return await GET("/notifications/unread-count");
    },

    /**
     * Get Notification Feed: Paginated list of all past alerts.
     */
    async fetchNotificationFeed(page = 1, category = 'ALL') {
        const query = new URLSearchParams({ page, category }).toString();
        return await GET(/notifications/feed?${query});
    },

    // --- INTERACTION LOGIC ---

    /**
     * Mark as Read: Essential for keeping the UI clean.
     */
    async markAsRead(notificationId) {
        return await POST(/notifications/${notificationId}/mark-read);
    },

    /**
     * Bulk Mark as Read: To clear the entire notification tray.
     */
    async markAllAsRead() {
        return await POST("/notifications/mark-all-read");
    },

    // --- CHANNEL PREFERENCES ---

    /**
     * Sync Preferences: Seller decides which channel gets what alert.
     * Example: 'New Order' -> SMS & Push, 'Weekly Report' -> Email only.
     */
    async updateChannelPreferences(preferences) {
        /**
         * preferences: {
         * orders: { sms: true, email: true, push: true },
         * payments: { sms: false, email: true, push: true }
         * }
         */
        return await PATCH("/notifications/settings/channels", preferences);
    },

    // --- REAL-TIME CONNECTIVITY ---

    /**
     * Initialize Live Alerts: 
     * Placeholder for WebSocket/SSE integration to push alerts without page refresh.
     */
    initRealTimeListener(onNewMessage) {
        console.log("📡 TradeHub Real-time Listener Initialized...");
        // Logic: Connect to wss://api.tradehub.com/realtime
        // Trigger: onNewMessage(data) when an event occurs.
    },

    // --- BROADCASTS ---

    /**
     * System Announcements: Maintenance alerts or TradeHub policy changes.
     */
    async getSystemBroadcasts() {
        return await GET("/notifications/announcements/active");
    }
};