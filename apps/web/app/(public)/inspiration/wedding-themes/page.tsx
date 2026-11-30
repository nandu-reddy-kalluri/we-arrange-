import React from "react";
import type { Metadata } from "next";
import {
  buildInspirationCategoryMetadata,
  InspirationCategoryRouteView,
} from "@/features/inspiration/components/InspirationCategoryRouteView";

export const revalidate = 60;
export const metadata: Metadata = buildInspirationCategoryMetadata("wedding-themes");

export default function WeddingThemesPage() {
  return <InspirationCategoryRouteView routeSlug="wedding-themes" />;
}
