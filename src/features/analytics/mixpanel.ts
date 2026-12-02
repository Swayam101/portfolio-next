import mixpanel from "mixpanel-browser";
import { ANALYTICS } from "@/config/site";

let isInitialized = false;

export function initMixpanel() {
  if (typeof window === "undefined" || isInitialized) return;
  try {
    mixpanel.init(ANALYTICS.mixpanelToken, {
      autocapture: true,
      record_sessions_percent: 100,
      debug: process.env.NODE_ENV === "development",
      // Prevent localStorage mutex timeout errors
      persistence: "localStorage",
      batch_requests: true,
      batch_size: 50,
      batch_flush_interval_ms: 5000,
      // Disable verbose logging in production
      verbose: process.env.NODE_ENV === "development",
    });
    isInitialized = true;
  } catch (error) {
    console.error("Failed to initialize Mixpanel:", error);
  }
}

export function trackMixpanel(eventName: string, properties?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    initMixpanel();
    mixpanel.track(eventName, properties);
  } catch (error) {
    // Silently fail in production, log in development
    if (process.env.NODE_ENV === "development") {
      console.error("Mixpanel tracking error:", error);
    }
  }
}

/**
 * Clear Mixpanel localStorage if you're seeing mutex timeout errors.
 * Run this in browser console: clearMixpanelStorage()
 */
export function clearMixpanelStorage() {
  if (typeof window === "undefined") return;
  try {
    Object.keys(localStorage).forEach((key) => {
      if (key.includes("__mprec_mixpanel") || key.includes("mp_")) {
        localStorage.removeItem(key);
      }
    });
    console.log("Mixpanel storage cleared");
  } catch (error) {
    console.error("Failed to clear Mixpanel storage:", error);
  }
}

// Make it available in window for easy access in development
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  (window as any).clearMixpanelStorage = clearMixpanelStorage;
}
