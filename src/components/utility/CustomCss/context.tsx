"use client";

import { createContext, type ReactNode } from "react";

export interface LiveCssProps {
  id: string;
  source?: string;
  children: ReactNode;
}

/** Set in Edit mode, where styles change while you type. Visitors get finished CSS. */
export const LiveCssContext = createContext<
  ((props: LiveCssProps) => ReactNode) | null
>(null);
