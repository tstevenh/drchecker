import type { DomainRatingSignal } from "./types";

const DEFAULT_ENDPOINT =
  "https://api.ahrefs.com/v3/public/domain-rating-free";

const memoryCache = new Map<string, DomainRatingSignal>();

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = Number.parseInt(value, 10);
  return Number.isFinite(seconds) ? seconds : undefined;
}

export async function fetchDomainRating(
  domain: string,
): Promise<DomainRatingSignal> {
  const cached = memoryCache.get(domain);
  if (cached) {
    return cached;
  }

  const endpoint = process.env.AHREFS_DR_ENDPOINT ?? DEFAULT_ENDPOINT;
  const url = new URL(endpoint);
  url.searchParams.set("target", domain);
  url.searchParams.set("output", "json");

  try {
    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        "user-agent": "drchecker-mvp/0.1",
      },
      cache: "no-store",
    });

    if (response.status === 429) {
      return {
        value: null,
        source: "ahrefs",
        fetchedAt: new Date().toISOString(),
        error: "Ahrefs rate limit exceeded",
        retryAfterSeconds: parseRetryAfter(response.headers.get("retry-after")),
      };
    }

    if (!response.ok) {
      return {
        value: null,
        source: "ahrefs",
        fetchedAt: new Date().toISOString(),
        error: `Ahrefs returned HTTP ${response.status}`,
      };
    }

    const data = (await response.json()) as {
      domain_rating?: {
        domain_rating?: number;
        license?: string;
      };
    };

    const signal: DomainRatingSignal = {
      value:
        typeof data.domain_rating?.domain_rating === "number"
          ? data.domain_rating.domain_rating
          : null,
      license: data.domain_rating?.license,
      source: "ahrefs",
      fetchedAt: new Date().toISOString(),
    };

    memoryCache.set(domain, signal);
    return signal;
  } catch (error) {
    return {
      value: null,
      source: "ahrefs",
      fetchedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Unknown Ahrefs error",
    };
  }
}
