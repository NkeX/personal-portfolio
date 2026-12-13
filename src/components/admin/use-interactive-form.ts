"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

// Native submissions may send an opaque Origin under the admin referrer policy.
export function useInteractiveForm() {
  return useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
}
