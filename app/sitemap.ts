import type { MetadataRoute } from "next";
import { cards, cardSlug } from "./cardData";

export default function sitemap(): MetadataRoute.Sitemap {
  const studies = cards
    .filter((card) => card.reveal === "page" && card.title)
    .map((card) => ({
      url: `https://laxmanregmi.com.np/work/${cardSlug(card.title as string)}`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.8,
    }));
  return [
    {
      url: "https://laxmanregmi.com.np/",
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 1,
    },
    ...studies,
  ];
}
