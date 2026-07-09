import type { CrawlSignal } from "./types";

const LINK_SELLING_TERMS = [
  "guest post",
  "sponsored post",
  "write for us",
  "submit guest post",
  "buy backlinks",
  "link insertion",
  "niche edit",
  "advertise with us",
];

function extractTitle(html: string): string | null {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match?.[1]?.replace(/\s+/g, " ").trim() || null;
}

function extractMetaDescription(html: string): string | null {
  const match = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
  );
  return match?.[1]?.replace(/\s+/g, " ").trim() || null;
}

function extractLinks(html: string): Array<{ href: string; rel: string }> {
  const links: Array<{ href: string; rel: string }> = [];
  const anchorRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>/gi;
  let match: RegExpExecArray | null;

  while ((match = anchorRegex.exec(html)) !== null) {
    const tag = match[0];
    const relMatch = tag.match(/\srel=["']([^"']+)["']/i);
    links.push({
      href: match[1] ?? "",
      rel: relMatch?.[1]?.toLowerCase() ?? "",
    });
  }

  return links;
}

function isExternalLink(href: string, domain: string): boolean {
  if (!href || href.startsWith("#") || href.startsWith("mailto:")) {
    return false;
  }

  try {
    const url = new URL(href, `https://${domain}`);
    return url.hostname.replace(/^www\./, "") !== domain;
  } catch {
    return false;
  }
}

function findLinkSellingTerms(html: string): string[] {
  const text = html.toLowerCase();
  return LINK_SELLING_TERMS.filter((term) => text.includes(term));
}

export async function crawlHomepage(domain: string): Promise<CrawlSignal> {
  const fetchedAt = new Date().toISOString();

  try {
    const response = await fetch(`https://${domain}`, {
      headers: {
        "user-agent": "drchecker-mvp/0.1",
        accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    const contentType = response.headers.get("content-type") ?? "";
    const html = contentType.includes("text/html")
      ? await response.text()
      : "";
    const links = extractLinks(html);
    const externalLinks = links.filter((link) => isExternalLink(link.href, domain));
    const sponsoredOrNofollowCount = links.filter((link) =>
      /sponsored|nofollow/i.test(link.rel),
    ).length;

    return {
      finalUrl: response.url,
      status: response.status,
      title: extractTitle(html),
      metaDescription: extractMetaDescription(html),
      externalLinkCount: externalLinks.length,
      totalLinkCount: links.length,
      sponsoredOrNofollowCount,
      linkSellingTerms: findLinkSellingTerms(html),
      fetchedAt,
    };
  } catch (error) {
    return {
      finalUrl: null,
      status: null,
      title: null,
      metaDescription: null,
      externalLinkCount: 0,
      totalLinkCount: 0,
      sponsoredOrNofollowCount: 0,
      linkSellingTerms: [],
      fetchedAt,
      error: error instanceof Error ? error.message : "Unknown crawl error",
    };
  }
}
