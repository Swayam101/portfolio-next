"use client";

import { useEffect } from "react";
import { initMixpanel } from "@/features/analytics/mixpanel";

export function MixpanelInit() {
  useEffect(() => {
    initMixpanel();
  }, []);
  return null;
}
