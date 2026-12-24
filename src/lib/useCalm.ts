import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (notify: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

/** True when the visitor asks for reduced motion. Safe to use in server-rendered markup. */
export const useCalm = () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
