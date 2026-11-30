import { MixpanelInit } from "./MixpanelInit";

/** Analytics bootstrapping, rendered once in the root layout. Mixpanel is the only analytics tool. */
export function AnalyticsScripts() {
  return <MixpanelInit />;
}
