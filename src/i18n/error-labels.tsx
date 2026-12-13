"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Dictionary } from "./dictionaries/ru";

type ErrorLabels = Pick<Dictionary, "about" | "loadError" | "retry">;
const ErrorContext = createContext<ErrorLabels | null>(null);

export function ErrorLabelsProvider({ labels, children }: { labels: ErrorLabels; children: ReactNode }) {
  return <ErrorContext.Provider value={labels}>{children}</ErrorContext.Provider>;
}

export function useErrorLabels() {
  const labels = useContext(ErrorContext);
  if (!labels) throw new Error("Missing public error labels");
  return labels;
}
