import React from "react";
import type { Metadata } from "next";
import {
  buildInspirationDetailMetadata,
  InspirationDetailRouteView,
} from "@/features/inspiration/components/InspirationDetailRouteView";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return buildInspirationDetailMetadata("real-weddings", slug);
}

export default async function RealWeddingDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <InspirationDetailRouteView routeSlug="real-weddings" slug={slug} />;
}
