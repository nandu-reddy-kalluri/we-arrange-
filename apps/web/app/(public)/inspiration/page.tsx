import React from "react";
import { Metadata } from "next";
import { InspirationClientPage } from "@/features/inspiration/components/InspirationClientPage";
import { loadInspirationHomeData } from "@/services/cms/inspirationLoader";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Wedding Inspiration Gallery | YouMarriageWeArrange",
  description:
    "Explore our curated collection of Indian wedding inspiration across bridal wear, groom wear, wedding decor, jewellery, makeup, hairstyles, mehendi, photography, and real weddings.",
  keywords: [
    "wedding inspiration",
    "bridal wear",
    "wedding decor",
    "wedding jewellery",
    "wedding mehendi",
    "real weddings",
    "wedding photography",
  ],
  alternates: {
    canonical: "https://www.youmarriagewearrange.com/inspiration",
  },
  openGraph: {
    title: "Wedding Inspiration Gallery | YouMarriageWeArrange",
    description:
      "Discover curated bridal wear, decor layouts, jewellery, mehendi, hairstyles, photography, and real weddings.",
    type: "website",
    url: "https://www.youmarriagewearrange.com/inspiration",
    images: ["/images/editorial/royal_wedding.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wedding Inspiration Gallery",
    description:
      "Discover curated bridal wear, decor layouts, jewellery, mehendi, hairstyles, photography, and real weddings.",
  },
};

export default async function InspirationPage() {
  const homeData = await loadInspirationHomeData();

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
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <main>
        <InspirationClientPage
          initialCategories={homeData.categories}
          initialItems={homeData.items}
          initialTotal={homeData.total}
          initialTotalPages={homeData.totalPages}
          pageSize={homeData.pageSize}
          initialError={homeData.error}
        />
      </main>
    </>
  );
}
