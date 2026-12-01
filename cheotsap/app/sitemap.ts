import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // /design, /bids 가 공개되면 여기에 추가하세요.
  return [{ url: SITE.url, changeFrequency: "weekly", priority: 1 }];
}
