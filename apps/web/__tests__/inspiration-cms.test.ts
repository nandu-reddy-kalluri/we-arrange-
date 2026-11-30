import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildCategoryConfigFromDb,
  buildInspirationSlug,
  extractGalleryUrls,
  extractInspirationIdFromSlug,
  formatSubTraditionLabel,
  mapDbInspirationToCardItem,
  mapDbInspirationToDetailItem,
  resolveDbCategorySlug,
  resolveRouteCategorySlug,
  resolveSubTraditionQueryValue,
  type DbInspirationRecord,
} from "@/services/cms/inspirationAdapter";
import {
  getPublicInspirationByIdOrSlug,
  listPublicCmsResource,
  listPublicInspirationCategories,
} from "@/services/cms/cmsService";
import { createMockSupabaseClient } from "./helpers/mockSupabase";

const dbClientsMock = vi.hoisted(() => ({
  createPublicAnonClient: vi.fn(),
}));

vi.mock("@we-arrange/database/clients", () => dbClientsMock);

import { GET as cmsResourceGet } from "@/app/api/cms/[resource]/route";

const SAMPLE_CATEGORIES = [
  { category_id: 1, category_name: "Real Weddings", slug: "real-weddings", sort_order: 1, status: "Active" },
  { category_id: 2, category_name: "Bridal Wear", slug: "bridal-wear", sort_order: 2, status: "Active" },
  { category_id: 4, category_name: "Wedding Decor", slug: "wedding-decor", sort_order: 4, status: "Active" },
];

const SAMPLE_INSPIRATIONS: DbInspirationRecord[] = [
  {
    inspiration_id: 101,
    category_id: 4,
    title: "Telugu Floral Mandap Pavilion",
    description: "telugu",
    image_url: "https://wedding-decor-images.youmarriagewearrange.com/mandap-101.webp",
    video_url: null,
    status: "Active",
  },
  {
    inspiration_id: 102,
    category_id: 2,
    title: "Royal Punjabi Red Bridal Lehenga",
    description: "hindi_north_punjabi",
    image_url: "https://bridal-wear-images.youmarriagewearrange.com/lehenga-102.webp",
    video_url: null,
    status: "Active",
  },
];

describe("Inspiration DB adapter, CMS service & public API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps category slugs, sub-traditions, deterministic slugs, and gallery URLs cleanly", () => {
    expect(resolveDbCategorySlug("decor")).toBe("wedding-decor");
    expect(resolveDbCategorySlug("bridal-fashion")).toBe("bridal-wear");
    expect(resolveDbCategorySlug("groom-fashion")).toBe("groom-wear");
    expect(resolveDbCategorySlug("photography")).toBe("wedding-photography");
    expect(resolveRouteCategorySlug("wedding-jewellery")).toBe("jewellery");
    expect(resolveRouteCategorySlug("real-weddings")).toBe("real-weddings");

    expect(formatSubTraditionLabel("hindi_north_punjabi")).toBe("North Indian & Punjabi");
    expect(formatSubTraditionLabel("telugu")).toBe("Telugu");
    expect(formatSubTraditionLabel("custom_regional_style")).toBe("Custom Regional Style");
    expect(resolveSubTraditionQueryValue("North Indian & Punjabi")).toBe("hindi_north_punjabi");
    expect(resolveSubTraditionQueryValue("Tamil")).toBe("tamil");

    const slug = buildInspirationSlug("Telugu Floral Mandap Pavilion!", 101);
    expect(slug).toBe("telugu-floral-mandap-pavilion-101");
    expect(extractInspirationIdFromSlug(slug)).toBe(101);
    expect(extractInspirationIdFromSlug("101")).toBe(101);
    expect(extractInspirationIdFromSlug("invalid-slug")).toBeNull();

    const galleryUrls = extractGalleryUrls({
      image_url: "https://wedding-decor-images.youmarriagewearrange.com/cover.webp",
      gallery: [
        {
          gallery_id: 2,
          inspiration_id: 101,
          media_type: "image",
          media_url: "https://wedding-decor-images.youmarriagewearrange.com/detail-2.webp",
          is_cover: false,
          sort_order: 2,
        },
        {
          gallery_id: 1,
          inspiration_id: 101,
          media_type: "image",
          media_url: "https://wedding-decor-images.youmarriagewearrange.com/cover.webp",
          is_cover: true,
          sort_order: 1,
        },
      ],
    });
    expect(galleryUrls).toEqual([
      "https://wedding-decor-images.youmarriagewearrange.com/cover.webp",
      "https://wedding-decor-images.youmarriagewearrange.com/detail-2.webp",
    ]);

    const card = mapDbInspirationToCardItem({
      ...SAMPLE_INSPIRATIONS[0],
      category: SAMPLE_CATEGORIES[2],
      gallery: [
        {
          gallery_id: 1,
          inspiration_id: 101,
          media_type: "image",
          media_url: "https://wedding-decor-images.youmarriagewearrange.com/mandap-101.webp",
          is_cover: true,
          sort_order: 1,
        },
      ],
    });
    expect(card).toMatchObject({
      id: "101",
      category: "decor",
      categoryName: "Wedding Decor",
      subTradition: "telugu",
      subTraditionLabel: "Telugu",
      slug: "telugu-floral-mandap-pavilion-101",
    });

    const detail = mapDbInspirationToDetailItem({
      ...SAMPLE_INSPIRATIONS[0],
      category: SAMPLE_CATEGORIES[2],
      gallery: [],
    });
    expect(detail.subCategory).toBe("Telugu");
    expect(detail.designerOrVendor).toBeUndefined();
    expect(detail.budgetRange).toBeUndefined();
    expect(detail.colorPalette).toBeUndefined();

    const populatedConfig = buildCategoryConfigFromDb("decor", SAMPLE_CATEGORIES[2], [detail], 1);
    expect(populatedConfig.categories).toEqual(["All", "Telugu"]);
    expect(populatedConfig.stats[0]).toEqual({ label: "Curated Ideas", value: 1 });

    const emptyConfig = buildCategoryConfigFromDb("wedding-themes", null, [], 0);
    expect(emptyConfig.stats).toEqual([]);
    expect(emptyConfig.categories).toEqual(["All"]);
  });

  it("filters inspirations by Active status, category alias, subTradition, sanitized q, and attaches gallery", async () => {
    let capturedFilters: Array<{ method: string; args: unknown[] }> = [];
    let galleryQueried = false;

    const client = createMockSupabaseClient({
      onQuery: (table, _op, state) => {
        if (table === "inspiration_categories") {
          return { data: SAMPLE_CATEGORIES, error: null };
        }
        if (table === "inspirations") {
          capturedFilters = state.filters;
          return { data: [SAMPLE_INSPIRATIONS[0]], error: null, count: 1 };
        }
        if (table === "inspiration_gallery") {
          galleryQueried = true;
          return {
            data: [
              {
                gallery_id: 501,
                inspiration_id: 101,
                media_type: "image",
                media_url: "https://wedding-decor-images.youmarriagewearrange.com/mandap-101.webp",
                is_cover: true,
                sort_order: 1,
              },
            ],
            error: null,
          };
        }
        return { data: [], error: null };
      },
    });

    const res = await listPublicCmsResource(client, "inspirations", {
      category: "decor",
      subTradition: "Telugu",
      q: "mandap,()",
      includeGallery: true,
      page: 1,
      limit: 24,
    });

    expect(res.meta.total).toBe(1);
    expect(galleryQueried).toBe(true);
    expect(capturedFilters).toContainEqual({ method: "in", args: ["status", ["Active", "Published"]] });
    expect(capturedFilters).toContainEqual({ method: "eq", args: ["category_id", 4] });
    expect(capturedFilters).toContainEqual({ method: "ilike", args: ["description", "telugu"] });
    expect(capturedFilters).toContainEqual({
      method: "order",
      args: ["inspiration_id", { ascending: true }],
    });
    const orFilter = capturedFilters.find((f) => f.method === "or");
    expect(String(orFilter?.args[0])).toContain("title.ilike.%mandap%");
    expect(String(orFilter?.args[0])).not.toContain("()");

    const item = res.items[0] as DbInspirationRecord;
    expect(item.category?.category_name).toBe("Wedding Decor");
    expect(item.gallery?.length).toBe(1);

    // Unknown category should return empty without querying inspirations
    const emptyRes = await listPublicCmsResource(client, "inspirations", {
      category: "wedding-themes",
    });
    expect(emptyRes.items).toEqual([]);
    expect(emptyRes.meta.total).toBe(0);
  });

  it("aggregates active categories with real counts and loads detail + related records", async () => {
    const client = createMockSupabaseClient({
      onQuery: (table, _op, state) => {
        if (table === "inspiration_categories") {
          return { data: SAMPLE_CATEGORIES, error: null };
        }
        if (table === "inspirations") {
          const eqId = state.filters.find((f) => f.method === "eq" && f.args[0] === "inspiration_id");
          if (eqId) return { data: SAMPLE_INSPIRATIONS[0], error: null };
          const neqId = state.filters.find((f) => f.method === "neq" && f.args[0] === "inspiration_id");
          if (neqId) return { data: [SAMPLE_INSPIRATIONS[1]], error: null };
          return { data: SAMPLE_INSPIRATIONS, error: null };
        }
        if (table === "inspiration_gallery") {
          return {
            data: [
              {
                gallery_id: 501,
                inspiration_id: 101,
                media_type: "image",
                media_url: "https://wedding-decor-images.youmarriagewearrange.com/mandap-101.webp",
                is_cover: true,
                sort_order: 1,
              },
            ],
            error: null,
          };
        }
        return { data: [], error: null };
      },
    });

    const cats = await listPublicInspirationCategories(client);
    const decorCat = cats.find((c) => c.slug === "wedding-decor");
    const realCat = cats.find((c) => c.slug === "real-weddings");
    expect(decorCat?.count).toBe(1);
    expect(decorCat?.sub_traditions).toEqual(["telugu"]);
    expect(realCat?.count).toBe(0);

    const detail = await getPublicInspirationByIdOrSlug(
      client,
      "telugu-floral-mandap-pavilion-101",
      "decor"
    );
    expect(detail?.item.inspiration_id).toBe(101);
    expect(detail?.item.gallery?.length).toBe(1);
    expect(detail?.related.length).toBe(1);

    // Mismatched category should return null
    const wrongCategory = await getPublicInspirationByIdOrSlug(
      client,
      "telugu-floral-mandap-pavilion-101",
      "bridal-wear"
    );
    expect(wrongCategory).toBeNull();
  });

  it("public CMS route serves inspirations and inspiration-categories via public anon client", async () => {
    const client = createMockSupabaseClient({
      onQuery: (table) => {
        if (table === "inspiration_categories") return { data: SAMPLE_CATEGORIES, error: null };
        if (table === "inspirations") return { data: SAMPLE_INSPIRATIONS, error: null, count: 2 };
        if (table === "inspiration_gallery") return { data: [], error: null };
        return { data: [], error: null };
      },
    });
    dbClientsMock.createPublicAnonClient.mockReturnValue(client);

    const req = new NextRequest(
      "http://localhost/api/cms/inspirations?category=decor&includeGallery=true&page=1&limit=10"
    );
    const res = await cmsResourceGet(req, { params: Promise.resolve({ resource: "inspirations" }) });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("s-maxage=60");
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.data.length).toBe(2);

    const catRes = await cmsResourceGet(
      new NextRequest("http://localhost/api/cms/inspiration-categories"),
      { params: Promise.resolve({ resource: "inspiration-categories" }) }
    );
    expect(catRes.status).toBe(200);

    const badRes = await cmsResourceGet(new NextRequest("http://localhost/api/cms/unknown-xyz"), {
      params: Promise.resolve({ resource: "unknown-xyz" }),
    });
    expect(badRes.status).toBe(404);
  });
});
