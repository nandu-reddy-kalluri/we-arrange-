import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InspirationDetailPageClient } from "./InspirationDetailPageClient";
import { loadInspirationDetailPageData } from "@/services/cms/inspirationLoader";
import { getCategoryEditorialCopy } from "@/services/cms/inspirationAdapter";

export async function buildInspirationDetailMetadata(
  routeSlug: string,
  slug: string
): Promise<Metadata> {
  const data = await loadInspirationDetailPageData(slug, routeSlug);
  if (!data) {
    const copy = getCategoryEditorialCopy(routeSlug);
    return { title: `${copy.title} | YouMarriageWeArrange` };
  }

  const { item } = data;
  const canonicalUrl = `https://www.youmarriagewearrange.com/inspiration/${routeSlug}/${item.slug}`;

  return {
    title: `${item.title} - ${item.categoryName} | YouMarriageWeArrange`,
    description: item.shortDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: item.title,
      description: item.shortDescription,
      images: [item.heroImage],
    },
    twitter: {
      card: "summary_large_image",
      title: item.title,
      description: item.shortDescription,
    },
  };
}

export async function InspirationDetailRouteView({
  routeSlug,
  slug,
}: {
  routeSlug: string;
  slug: string;
}) {
  const data = await loadInspirationDetailPageData(slug, routeSlug);
  if (!data) {
    notFound();
  }

  const { item, relatedItems } = data;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: item.title,
    description: item.shortDescription,
    image: item.gallery.length > 0 ? item.gallery : [item.heroImage],
    author: {
      "@type": "Organization",
      name: "YouMarriageWeArrange",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <InspirationDetailPageClient item={item} relatedItems={relatedItems} />
    </>
  );
}
