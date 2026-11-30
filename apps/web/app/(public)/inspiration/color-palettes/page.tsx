import React from "react";
import type { Metadata } from "next";
import {
  buildInspirationCategoryMetadata,
  InspirationCategoryRouteView,
} from "@/features/inspiration/components/InspirationCategoryRouteView";

export const revalidate = 60;
export const metadata: Metadata = buildInspirationCategoryMetadata("color-palettes");

export default function ColorPalettesPage() {
  return <InspirationCategoryRouteView routeSlug="color-palettes" />;
}
