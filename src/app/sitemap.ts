import type { MetadataRoute } from "next";
import { productImage, productUrl, products } from "@/lib/catalog";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: absoluteUrl("/"), lastModified, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/shop"), lastModified, changeFrequency: "weekly", priority: 0.9 },
    ...products.map((product) => ({
      url: absoluteUrl(productUrl(product.slug)),
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: product.colors.map((c) => absoluteUrl(productImage(product.slug, c.id))),
    })),
  ];
}
