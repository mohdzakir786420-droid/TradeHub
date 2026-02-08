/**
 * TradeHub Core Application Engine
 * Purpose: Global UI control, session heartbeat & live updates
 * Author: TradeHub Platform
 */

const TradeHubApp = (() => {
  let notificationInterval = null;

  /* ===============================
       INIT
    =============================== */
  const init = () => {
    console.log("🚀 TradeHub Core Engine Active");

    restoreSidebarState();
    initializeSidebar();
    handleGlobalNotifications();
    setupEventListeners();
  };

  /* ===============================
       SIDEBAR MANAGEMENT
    =============================== */
  const initializeSidebar = () => {
    const sidebar = document.getElementById("main-sidebar");
    const toggle = document.getElementById("sidebar-toggle");

    if (!sidebar || !toggle) return;

    toggle.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      saveSidebarState(sidebar.classList.contains("collapsed"));
    });
  };

  const saveSidebarState = (isCollapsed) => {
    localStorage.setItem("th_sidebar_collapsed", isCollapsed ? "1" : "0");
  };

  const restoreSidebarState = () => {
    const sidebar = document.getElementById("main-sidebar");
    if (!sidebar) return;

    const saved = localStorage.getItem("th_sidebar_collapsed");
    if (saved === "1") sidebar.classList.add("collapsed");
  };

  /* ===============================
       GLOBAL NOTIFICATIONS / HEARTBEAT
    =============================== */
  const handleGlobalNotifications = () => {
    stopNotificationPolling();

    notificationInterval = setInterval(() => {
      console.log("🔔 Checking for live updates...");
      // fetchUnreadCount()
    }, 30000);
  };

  const stopNotificationPolling = () => {
    if (notificationInterval) {
      clearInterval(notificationInterval);
      notificationInterval = null;
    }
  };

  /* ===============================
       MODAL SYSTEM
    =============================== */
  const showModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
  };

  const hideModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
  };

  /* ===============================
       GLOBAL EVENTS
    =============================== */
  const setupEventListeners = () => {
    document.addEventListener("click", (e) => {
      const target = e.target;

      if (target.dataset.modalOpen) {
        showModal(target.dataset.modalOpen);
      }

      if (target.dataset.modalClose) {
        hideModal(target.dataset.modalClose);
      }
    });

    window.addEventListener("beforeunload", stopNotificationPolling);
  };

  /* ===============================
       PUBLIC API
    =============================== */
  return {
    init,
    showModal,
    hideModal,
  };
})();

/* ===============================
   BOOTSTRAP
=============================== */
document.addEventListener("DOMContentLoaded", TradeHubApp.init);
