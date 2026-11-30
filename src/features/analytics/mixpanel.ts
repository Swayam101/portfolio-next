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
    console.error("Mixpanel tracking error:", error);
  }
}
