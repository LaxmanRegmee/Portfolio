import { ConvexReactClient, ConvexProvider } from "convex/react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

/** Only construct a client for a real deployment URL (`https://<name>.convex.cloud`).
 *  Missing/placeholder values (e.g. static Pages builds) yield `null` instead of
 *  throwing "Couldn't parse deployment name" at import time. */
export const isConvexConfigured = Boolean(
  convexUrl && /^https:\/\/[a-z0-9][a-z0-9-]*\.convex\.cloud\/?$/i.test(convexUrl),
);

export const convex = isConvexConfigured
  ? new ConvexReactClient(convexUrl!)
  : null;

export { ConvexProvider };
