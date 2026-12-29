import type { ReactNode } from "react";

// Saving in the console refreshes these pages at once; the hour covers changes made elsewhere.
export const revalidate = 3600;

export default function WorksLayout({ children }: { children: ReactNode }) {
  return children;
}
