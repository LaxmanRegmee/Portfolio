"use client";

import { ConvexProvider, convex } from "@/lib/convex";
import { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  if (!convex) return <>{children}</>;
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
