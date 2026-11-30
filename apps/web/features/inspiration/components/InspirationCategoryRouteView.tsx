import React from "react";
import type { Metadata } from "next";
import { InspirationCategoryPageClient } from "./InspirationCategoryPageClient";
import { loadInspirationCategoryPageData } from "@/services/cms/inspirationLoader";
import { getCategoryEditorialCopy } from "@/services/cms/inspirationAdapter";

export function buildInspirationCategoryMetadata(routeSlug: string): Metadata {
  const copy = getCategoryEditorialCopy(routeSlug);
  const url = `https://www.youmarriagewearrange.com/inspiration/${routeSlug}`;

  return {
    title: `${copy.title} | YouMarriageWeArrange`,
    description: copy.description,
    alternates: { canonical: url },
    openGraph: {
      title: `${copy.title} | YouMarriageWeArrange`,
      description: copy.description,
      type: "website",
      url,
      images: [copy.fallbackHeroImage],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
    },
  };
}

export async function InspirationCategoryRouteView({ routeSlug }: { routeSlug: string }) {
  const data = await loadInspirationCategoryPageData(routeSlug);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://www.youmarriagewearrange.com/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Inspiration",
        item: "https://www.youmarriagewearrange.com/inspiration",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: data.config.title,
        item: `https://www.youmarriagewearrange.com/inspiration/${routeSlug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <InspirationCategoryPageClient
        config={data.config}
        items={data.items}
        otherCategories={data.otherCategories}
        error={data.error}
      />
    </>
  );
}
