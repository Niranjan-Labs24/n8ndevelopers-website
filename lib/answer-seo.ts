import data from "@/content/answers.json"
import { answerHubPath, answerPath } from "@/lib/answer-paths"
import { marketingMetadata, siteUrl } from "@/lib/marketing-metadata"

type Answer = (typeof data.answers)[number]

export function answerMetadata(answer?: Answer) {
  return marketingMetadata(answer ? answerPath(answer.slug) : answerHubPath, answer ?? data.hub)
}

export function answerStructuredData(answer?: Answer) {
  const hubUrl = siteUrl + answerHubPath
  const canonical = answer ? siteUrl + answerPath(answer.slug) : hubUrl
  const websiteId = siteUrl + "/#website"
  const breadcrumbId = canonical + "#breadcrumb"
  const page = answer ?? data.hub
  const crumbs = [
    { name: "Home", item: siteUrl + "/" },
    { name: "Answers", item: hubUrl },
  ]
  if (answer) crumbs.push({ name: answer.question, item: canonical })

  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": websiteId, url: siteUrl + "/", name: "n8n Developers" },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: crumbs.map((crumb, index) => ({
          "@type": "ListItem", position: index + 1, ...crumb,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": canonical + "#webpage",
        url: canonical,
        name: page.title,
        description: page.description,
        keywords: page.keywords.join(", "),
        inLanguage: "en",
        isPartOf: { "@id": websiteId },
        breadcrumb: { "@id": breadcrumbId },
        mainEntity: (answer ? [answer] : data.answers).map(entry => ({
          "@type": "Question",
          "@id": siteUrl + answerPath(entry.slug) + "#question",
          name: entry.question,
          acceptedAnswer: { "@type": "Answer", text: entry.answer },
        })),
      },
    ],
  }
}
