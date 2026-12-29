"use client";

import { useState, type ComponentProps } from "react";
import { LocaleLink } from "./locale-link";

/** Starts loading the next page once the visitor points at the link or touches it. */
export function IntentLink(props: Omit<ComponentProps<typeof LocaleLink>, "prefetch">) {
  const [near, setNear] = useState(false);
  const approach = () => setNear(true);

  return <LocaleLink {...props} prefetch={near ? null : false} onPointerEnter={approach} onFocus={approach} />;
}
