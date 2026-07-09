import { convexBetterAuthNextJs } from "@convex-dev/better-auth/nextjs";
import type { FunctionReference } from "convex/server";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const convexSiteUrl = process.env.NEXT_PUBLIC_CONVEX_SITE_URL;

const authBridge =
  convexUrl && convexSiteUrl
    ? convexBetterAuthNextJs({
        convexUrl,
        convexSiteUrl,
      })
    : null;

const notConfigured = async () =>
  Response.json(
    {
      error:
        "Convex auth is not configured. Set NEXT_PUBLIC_CONVEX_URL and NEXT_PUBLIC_CONVEX_SITE_URL.",
    },
    { status: 503 },
  );

export const authRouteHandler = authBridge?.handler ?? {
  GET: notConfigured,
  POST: notConfigured,
};

export const authServerConfigured = Boolean(authBridge);

export async function fetchOptionalAuthMutation<
  Mutation extends FunctionReference<"mutation">,
>(mutation: Mutation, args: Mutation["_args"]): Promise<Mutation["_returnType"] | null> {
  if (!authBridge) {
    return null;
  }

  return authBridge.fetchAuthMutation(mutation, args);
}
