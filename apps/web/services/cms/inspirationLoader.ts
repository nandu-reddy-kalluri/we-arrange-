import { unstable_noStore as noStore } from "next/cache";
import { createPublicAnonClient } from "@we-arrange/database/clients";
import {
  getPublicInspirationByIdOrSlug,
  listPublicCmsResource,
  listPublicInspirationCategories,
  listPublicInspirationsForCategory,
} from "@/services/cms/cmsService";
import {
  buildCategoryConfigFromDb,
  buildOtherCategoryLinks,
  type DbInspirationRecord,
  mapDbCategorySummary,
  mapDbInspirationToCardItem,
  mapDbInspirationToDetailItem,
} from "@/services/cms/inspirationAdapter";
import type {
  InspirationCardItem,
  InspirationCategorySummary,
  InspirationDetailItem,
  InspirationOtherCategoryLink,
  InspirationSubsectionConfig,
} from "@/types/inspiration-types";

export const INITIAL_INSPIRATION_PAGE_SIZE = 24;

export interface InspirationHomeData {
  categories: InspirationCategorySummary[];
  items: InspirationCardItem[];
  total: number;
  totalPages: number;
  pageSize: number;
  error: string | null;
}

export interface InspirationCategoryPageData {
  config: InspirationSubsectionConfig;
  items: InspirationDetailItem[];
  otherCategories: InspirationOtherCategoryLink[];
  hasCategoryInDb: boolean;
  error: string | null;
}

export interface InspirationDetailPageData {
  item: InspirationDetailItem;
  relatedItems: InspirationDetailItem[];
}

export async function loadInspirationHomeData(): Promise<InspirationHomeData> {
  try {
    const supabase = createPublicAnonClient();
    const [rawCategories, listRes] = await Promise.all([
      listPublicInspirationCategories(supabase),
      listPublicCmsResource(supabase, "inspirations", {
        page: 1,
        limit: INITIAL_INSPIRATION_PAGE_SIZE,
        includeGallery: true,
      }),
    ]);

    const categories = rawCategories
      .map(mapDbCategorySummary)
      .filter((cat) => cat.count > 0);
    const items = (listRes.items as DbInspirationRecord[]).map(mapDbInspirationToCardItem);

    return {
      categories,
      items,
      total: listRes.meta.total,
      totalPages: listRes.meta.totalPages,
      pageSize: INITIAL_INSPIRATION_PAGE_SIZE,
      error: null,
    };
  } catch (err) {
    noStore();
    const message =
      err instanceof Error ? err.message : "Unable to load inspirations right now.";
    return {
      categories: [],
      items: [],
      total: 0,
      totalPages: 0,
      pageSize: INITIAL_INSPIRATION_PAGE_SIZE,
      error: message,
    };
  }
}

export async function loadInspirationCategoryPageData(
  routeSlug: string
): Promise<InspirationCategoryPageData> {
  try {
    const supabase = createPublicAnonClient();
    const [{ category, items: rawItems }, rawCategories] = await Promise.all([
      listPublicInspirationsForCategory(supabase, routeSlug),
      listPublicInspirationCategories(supabase),
    ]);

    const items = rawItems.map(mapDbInspirationToDetailItem);
    const config = buildCategoryConfigFromDb(routeSlug, category, items, items.length);
    const categorySummaries = rawCategories.map(mapDbCategorySummary);
    const otherCategories = buildOtherCategoryLinks(categorySummaries, routeSlug, 6);

    return {
      config,
      items,
      otherCategories,
      hasCategoryInDb: Boolean(category) && items.length > 0,
      error: null,
    };
  } catch (err) {
    noStore();
    const message =
      err instanceof Error ? err.message : "Unable to load this inspiration collection right now.";
    return {
      config: buildCategoryConfigFromDb(routeSlug, null, [], 0),
      items: [],
      otherCategories: [],
      hasCategoryInDb: false,
      error: message,
    };
  }
}

export async function loadInspirationDetailPageData(
  slug: string,
  expectedRouteSlug: string
): Promise<InspirationDetailPageData | null> {
  try {
    const supabase = createPublicAnonClient();
    const res = await getPublicInspirationByIdOrSlug(supabase, slug, expectedRouteSlug);
    if (!res) return null;

    return {
      item: mapDbInspirationToDetailItem(res.item),
      relatedItems: res.related.map(mapDbInspirationToDetailItem),
    };
  } catch {
    return null;
  }
}
