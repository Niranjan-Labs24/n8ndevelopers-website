import type { Metadata } from "next"

export const siteUrl = "https://www.n8ndevelopers.com"

type PageSummary = { title: string; description: string; keywords: string[] }

export function marketingMetadata(route: string, { title, description, keywords }: PageSummary): Metadata {
  return {
    title,
    description,
    keywords,
    applicationName: "n8n Developers",
    authors: [{ name: "n8n Developers", url: siteUrl }],
    creator: "n8n Developers",
    publisher: "n8n Developers",
    alternates: { canonical: route, languages: { en: route, "x-default": route } },
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    openGraph: {
      title, description, url: route, type: "website", siteName: "n8n Developers", locale: "en_US",
      images: [{ url: "/assets/social/og-image.png", width: 1200, height: 630, type: "image/png", alt: "n8n Developers — forward deployed engineers for workflow automation" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [{ url: "/assets/social/og-image.png", alt: "n8n Developers — forward deployed engineers for workflow automation" }] },
  }
}
