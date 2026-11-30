import type {
  InspirationCardItem,
  InspirationCategorySummary,
  InspirationDetailItem,
  InspirationOtherCategoryLink,
  InspirationSubsectionConfig,
} from "@/types/inspiration-types";

export interface DbInspirationCategoryRow {
  category_id: number;
  category_name: string;
  slug: string;
  sort_order?: number | null;
  status?: string | null;
}

export interface DbInspirationGalleryRow {
  gallery_id: number;
  inspiration_id: number;
  media_type: string;
  media_url: string;
  is_cover?: boolean | null;
  sort_order?: number | null;
}

export interface DbInspirationRecord {
  inspiration_id: number;
  category_id: number | null;
  title: string;
  description: string | null;
  image_url: string | null;
  video_url?: string | null;
  status: string;
  created_at?: string;
  updated_at?: string;
  category?: {
    category_id: number;
    category_name: string;
    slug: string;
  } | null;
  gallery?: DbInspirationGalleryRow[];
}

export interface DbInspirationCategorySummaryRow extends DbInspirationCategoryRow {
  count: number;
  cover_image: string | null;
  sub_traditions: string[];
}

export const DB_TO_ROUTE_CATEGORY_SLUG: Record<string, string> = {
  "real-weddings": "real-weddings",
  "bridal-wear": "bridal-wear",
  "groom-wear": "groom-wear",
  "wedding-decor": "decor",
  "wedding-jewellery": "jewellery",
  "wedding-makeup": "makeup",
  "wedding-hairstyles": "hairstyles",
  "wedding-mehendi": "mehendi",
  "wedding-photography": "photography",
};

export const ROUTE_TO_DB_CATEGORY_SLUG: Record<string, string> = {
  "real-weddings": "real-weddings",
  "bridal-wear": "bridal-wear",
  "bridal-fashion": "bridal-wear",
  "groom-wear": "groom-wear",
  "groom-fashion": "groom-wear",
  decor: "wedding-decor",
  "wedding-decor": "wedding-decor",
  jewellery: "wedding-jewellery",
  "wedding-jewellery": "wedding-jewellery",
  makeup: "wedding-makeup",
  "wedding-makeup": "wedding-makeup",
  hairstyles: "wedding-hairstyles",
  "wedding-hairstyles": "wedding-hairstyles",
  mehendi: "wedding-mehendi",
  "wedding-mehendi": "wedding-mehendi",
  photography: "wedding-photography",
  "wedding-photography": "wedding-photography",
};

export const SUB_TRADITION_LABELS: Record<string, string> = {
  bengali: "Bengali",
  christian_indian: "Christian Indian",
  gujarati: "Gujarati",
  hindi_north_punjabi: "North Indian & Punjabi",
  hindu_general: "Classic Hindu",
  jain_parsi_buddhist: "Jain, Parsi & Buddhist",
  kannada_coorg: "Kannada & Coorg",
  malayalam_kerala: "Malayalam & Kerala",
  marathi: "Marathi",
  muslim_nikah: "Muslim Nikah",
  rajasthani_kashmiri_northeast: "Rajasthani, Kashmiri & Northeast",
  sikh_anand_karaj: "Sikh Anand Karaj",
  tamil: "Tamil",
  telugu: "Telugu",
};

const LABEL_TO_SUB_TRADITION: Record<string, string> = Object.fromEntries(
  Object.entries(SUB_TRADITION_LABELS).map(([raw, label]) => [label.toLowerCase(), raw])
);

interface CategoryEditorialCopy {
  title: string;
  eyebrow: string;
  subtitle: string;
  description: string;
  fallbackHeroImage: string;
}

const CATEGORY_COPY_BY_ROUTE: Record<string, CategoryEditorialCopy> = {
  "real-weddings": {
    title: "Real Weddings",
    eyebrow: "TRUE STORIES • AUTHENTIC CELEBRATIONS",
    subtitle: "Authentic Celebrations",
    description:
      "Discover real Indian weddings across traditions, rituals, and timeless moments captured in celebration.",
    fallbackHeroImage: "/images/editorial/hero_venue.png",
  },
  "bridal-wear": {
    title: "Bridal Wear",
    eyebrow: "ELEGANT ATTIRE • BREATHTAKING TROUSSEAU",
    subtitle: "Bridal Trousseau",
    description:
      "Explore handcrafted bridal lehengas, heritage silk sarees, bridal drapes, and traditional wedding ensembles.",
    fallbackHeroImage: "/images/editorial/insp_bridal.png",
  },
  "groom-wear": {
    title: "Groom Wear",
    eyebrow: "DAPPER LOOKS • ROYAL ELEGANCE",
    subtitle: "Regal Menswear",
    description:
      "Browse classic sherwanis, traditional veshtis, bandhgalas, and heritage attire styled for Indian grooms.",
    fallbackHeroImage: "/images/editorial/insp_groom.png",
  },
  decor: {
    title: "Wedding Decor",
    eyebrow: "VISUAL SPLENDOR • BESPOKE SETTINGS",
    subtitle: "Visual Styling Details",
    description:
      "From sacred mandaps and floral arches to warm lighting and stage backdrops, discover wedding decor across traditions.",
    fallbackHeroImage: "/images/editorial/vendor_decoration.png",
  },
  jewellery: {
    title: "Wedding Jewellery",
    eyebrow: "TIMELESS HEIRLOOMS • SPARKLE & SHINE",
    subtitle: "Bridal Ornaments",
    description:
      "Admire temple gold sets, polki chokers, heirloom necklaces, and traditional bridal ornaments.",
    fallbackHeroImage: "/images/editorial/insp_jewelry.png",
  },
  makeup: {
    title: "Wedding Makeup",
    eyebrow: "GLOWING RADIANCE • FLAWLESS BEAUTY",
    subtitle: "Bridal Beauty Looks",
    description:
      "Explore radiant bridal makeup styles across Indian wedding traditions, from timeless classic to modern glam.",
    fallbackHeroImage: "/images/editorial/vendor_makeup.png",
  },
  hairstyles: {
    title: "Wedding Hairstyles",
    eyebrow: "CROWNING GLORY • ARTISTIC BRAIDS & BUNS",
    subtitle: "Floral Braids & Buns",
    description:
      "Discover gajra braids, floral buns, traditional plaits, and elegant bridal hairstyling ideas.",
    fallbackHeroImage: "/images/editorial/insp_bridal.png",
  },
  mehendi: {
    title: "Wedding Mehendi",
    eyebrow: "SACRED SYMBOLS • INTRICATE HENNA",
    subtitle: "Intricate Henna Art",
    description:
      "Browse bridal mehendi artistry featuring intricate motifs, heritage patterns, and contemporary designs.",
    fallbackHeroImage: "/images/editorial/vendor_makeup.png",
  },
  photography: {
    title: "Wedding Photography",
    eyebrow: "STORIES IN MOTION • ETERNAL FRAMES",
    subtitle: "Timeless Visual Memories",
    description:
      "Explore candid portraits, ceremony frames, couple photography, and storytelling shots from Indian weddings.",
    fallbackHeroImage: "/images/editorial/vendor_photography.png",
  },
  "wedding-themes": {
    title: "Wedding Themes & Concepts",
    eyebrow: "CURATED AESTHETICS • UNFORGETTABLE VIBES",
    subtitle: "Define Your Aesthetic",
    description:
      "Curated wedding themes and styling concepts. Explore our populated inspiration collections below.",
    fallbackHeroImage: "/images/editorial/royal_wedding.png",
  },
  "color-palettes": {
    title: "Wedding Color Palettes",
    eyebrow: "HARMONIOUS TONES • VISUAL IDENTITY",
    subtitle: "Color Combinations",
    description:
      "Curated wedding color palettes and seasonal tones. Explore our populated inspiration collections below.",
    fallbackHeroImage: "/images/editorial/minimal_wedding.png",
  },
  invitations: {
    title: "Wedding Invitations & Stationery",
    eyebrow: "FIRST IMPRESSIONS • ARTFUL KEEPSAKES",
    subtitle: "Wedding Stationery",
    description:
      "Curated wedding invitation suites and stationery ideas. Explore our populated inspiration collections below.",
    fallbackHeroImage: "/images/editorial/insp_invitation.png",
  },
};

export function resolveDbCategorySlug(input: string): string {
  const normalized = input.trim().toLowerCase();
  return ROUTE_TO_DB_CATEGORY_SLUG[normalized] ?? normalized;
}

export function resolveRouteCategorySlug(dbSlug: string): string {
  const normalized = dbSlug.trim().toLowerCase();
  return DB_TO_ROUTE_CATEGORY_SLUG[normalized] ?? normalized;
}

// Imported R2 inspiration assets are already pre-optimized WebP served via Cloudflare CDN;
// bypass /_next/image server proxying to avoid concurrent upstream 500/504 timeouts.
export function isPreOptimizedR2Image(url: string | null | undefined): boolean {
  if (!url) return false;
  return url.includes(".youmarriagewearrange.com/");
}

export function formatSubTraditionLabel(raw: string | null | undefined): string {
  if (!raw || !raw.trim()) return "Traditional";
  const key = raw.trim().toLowerCase();
  if (SUB_TRADITION_LABELS[key]) return SUB_TRADITION_LABELS[key];
  return key
    .split(/[_\-\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function resolveSubTraditionQueryValue(input: string): string {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();
  if (SUB_TRADITION_LABELS[lower]) return lower;
  if (LABEL_TO_SUB_TRADITION[lower]) return LABEL_TO_SUB_TRADITION[lower];
  return lower;
}

export function findMatchingSubTraditionKeys(searchTerm: string): string[] {
  const q = searchTerm.trim().toLowerCase();
  if (!q) return [];
  return Object.entries(SUB_TRADITION_LABELS)
    .filter(([raw, label]) => raw.includes(q) || label.toLowerCase().includes(q))
    .map(([raw]) => raw);
}

function slugifySegment(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildInspirationSlug(title: string, inspirationId: number): string {
  const base = slugifySegment(title).slice(0, 80).replace(/-+$/g, "") || "inspiration";
  return `${base}-${inspirationId}`;
}

export function extractInspirationIdFromSlug(slugOrId: string): number | null {
  const trimmed = slugOrId.trim();
  if (/^\d+$/.test(trimmed)) {
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  const match = trimmed.match(/-(\d+)$/);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function getCategoryEditorialCopy(routeOrDbSlug: string, fallbackName?: string): CategoryEditorialCopy {
  const routeSlug = resolveRouteCategorySlug(routeOrDbSlug);
  const preset = CATEGORY_COPY_BY_ROUTE[routeSlug];
  if (preset) return preset;
  const title = fallbackName?.trim() || formatSubTraditionLabel(routeSlug);
  return {
    title,
    eyebrow: `CURATED INSPIRATION • ${title.toUpperCase()}`,
    subtitle: title,
    description: `Explore curated ${title.toLowerCase()} wedding inspiration.`,
    fallbackHeroImage: "/images/editorial/royal_wedding.png",
  };
}

export function extractGalleryUrls(
  row: Pick<DbInspirationRecord, "image_url" | "gallery">,
  fallbackImage?: string
): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();

  const pushUrl = (raw?: string | null) => {
    const trimmed = raw?.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    urls.push(trimmed);
  };

  if (Array.isArray(row.gallery) && row.gallery.length > 0) {
    const sorted = [...row.gallery].sort((a, b) => {
      const coverDiff = Number(Boolean(b.is_cover)) - Number(Boolean(a.is_cover));
      if (coverDiff !== 0) return coverDiff;
      const orderDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
      if (orderDiff !== 0) return orderDiff;
      return a.gallery_id - b.gallery_id;
    });
    for (const entry of sorted) {
      pushUrl(entry.media_url);
    }
  }

  pushUrl(row.image_url);

  if (urls.length === 0 && fallbackImage) {
    pushUrl(fallbackImage);
  }

  return urls;
}

export function mapDbCategorySummary(row: DbInspirationCategorySummaryRow): InspirationCategorySummary {
  const routeSlug = resolveRouteCategorySlug(row.slug);
  const copy = getCategoryEditorialCopy(routeSlug, row.category_name);
  return {
    categoryId: row.category_id,
    name: row.category_name,
    dbSlug: row.slug,
    routeSlug,
    eyebrow: copy.eyebrow,
    subtitle: copy.subtitle,
    description: copy.description,
    count: row.count,
    coverImage: row.cover_image?.trim() || copy.fallbackHeroImage,
    subTraditions: row.sub_traditions.map((s) => formatSubTraditionLabel(s)),
  };
}

export function cleanInspirationTitle(rawTitle: string): string {
  if (!rawTitle) return "";

  // 1. Strip scraping source prefixes (e.g. "pinterest: ", "instagram: ", etc.)
  let cleaned = rawTitle.replace(/^(?:pinterest|instagram|unsplash|source|tumblr|google)\s*[:|-]\s*/i, "").trim();

  // 2. Clean extra spaces and trailing punctuation
  cleaned = cleaned.replace(/\s+/g, " ").replace(/[-|:]+$/, "").trim();

  // 3. Indian wedding / couture dictionary
  const termMap: Record<string, string> = {
    polki: "Polki",
    kundan: "Kundan",
    mehendi: "Mehendi",
    mehndi: "Mehndi",
    lehenga: "Lehenga",
    saree: "Saree",
    sari: "Sari",
    sherwani: "Sherwani",
    vaddanam: "Vaddanam",
    kasu: "Kasu",
    mala: "Mala",
    palakka: "Palakka",
    nagapadam: "Nagapadam",
    aad: "Aad",
    borla: "Borla",
    rakhdi: "Rakhdi",
    mathapatti: "Mathapatti",
    maang: "Maang",
    tikka: "Tikka",
    nath: "Nath",
    thushi: "Thushi",
    choker: "Choker",
    jhumka: "Jhumka",
    jhumkas: "Jhumkas",
    kadas: "Kadas",
    kada: "Kada",
    jadau: "Jadau",
    damini: "Damini",
    passa: "Passa",
    jhoomar: "Jhoomar",
    mangalsutra: "Mangalsutra",
    mandap: "Mandap",
    haldi: "Haldi",
    sangeet: "Sangeet",
    telugu: "Telugu",
    tamil: "Tamil",
    kerala: "Kerala",
    kannada: "Kannada",
    hindu: "Hindu",
    muslim: "Muslim",
    sikh: "Sikh",
    punjabi: "Punjabi",
    marathi: "Marathi",
    gujarati: "Gujarati",
    rajasthani: "Rajasthani",
    bengali: "Bengali",
    kodava: "Kodava",
    coorg: "Coorg",
    kashmiri: "Kashmiri",
    northeast: "Northeast",
    christian: "Christian",
  };

  const minorWords = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "so", "the", "to", "up", "yet", "with"]);

  const words = cleaned.split(" ");
  const titleCased = words
    .map((w, index) => {
      const lower = w.toLowerCase();
      if (termMap[lower]) {
        return termMap[lower];
      }
      if (index > 0 && index < words.length - 1 && minorWords.has(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");

  return titleCased || rawTitle;
}

export function mapDbInspirationToCardItem(row: DbInspirationRecord): InspirationCardItem {
  const dbCategorySlug = row.category?.slug ?? "inspiration";
  const routeSlug = resolveRouteCategorySlug(dbCategorySlug);
  const copy = getCategoryEditorialCopy(routeSlug, row.category?.category_name);
  const categoryName = row.category?.category_name ?? copy.title;
  const subTradition = row.description?.trim() || null;
  const subTraditionLabel = formatSubTraditionLabel(subTradition);
  const gallery = extractGalleryUrls(row, copy.fallbackHeroImage);
  const imageUrl = row.image_url?.trim() || gallery[0] || copy.fallbackHeroImage;
  const cleanedTitle = cleanInspirationTitle(row.title);

  return {
    id: String(row.inspiration_id),
    inspirationId: row.inspiration_id,
    title: cleanedTitle,
    description: `${subTraditionLabel} ${categoryName.toLowerCase()} inspiration.`,
    imageUrl,
    slug: buildInspirationSlug(cleanedTitle, row.inspiration_id),
    category: routeSlug,
    categoryName,
    dbCategorySlug,
    subTradition,
    subTraditionLabel,
    gallery,
    videoUrl: row.video_url ?? null,
  };
}

export function mapDbInspirationToDetailItem(row: DbInspirationRecord): InspirationDetailItem {
  const card = mapDbInspirationToCardItem(row);
  const tags = Array.from(new Set([card.categoryName, card.subTraditionLabel].filter(Boolean)));

  return {
    id: card.id,
    slug: card.slug,
    categorySlug: card.category,
    categoryName: card.categoryName,
    title: card.title,
    shortDescription: `${card.subTraditionLabel} ${card.categoryName.toLowerCase()} inspiration curated for your celebration.`,
    description: `${card.title} — ${card.subTraditionLabel} tradition ${card.categoryName.toLowerCase()} inspiration.`,
    heroImage: card.imageUrl,
    gallery: card.gallery,
    tags,
    subCategory: card.subTraditionLabel,
    attributes: {
      Category: card.categoryName,
      Tradition: card.subTraditionLabel,
      "Gallery Photos": String(card.gallery.length),
    },
  };
}

export function buildCategoryConfigFromDb(
  routeSlug: string,
  categoryRow: DbInspirationCategoryRow | null,
  items: InspirationDetailItem[],
  totalCount?: number
): InspirationSubsectionConfig {
  const copy = getCategoryEditorialCopy(routeSlug, categoryRow?.category_name);
  const distinctSubCategories = Array.from(
    new Set(items.map((item) => item.subCategory).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const itemCount = totalCount ?? items.length;
  const totalPhotos = items.reduce((acc, item) => acc + Math.max(item.gallery.length, 1), 0);

  return {
    slug: routeSlug,
    title: categoryRow?.category_name ?? copy.title,
    eyebrow: copy.eyebrow,
    description: copy.description,
    heroImage: items[0]?.heroImage ?? copy.fallbackHeroImage,
    categories: distinctSubCategories.length > 0 ? ["All", ...distinctSubCategories] : ["All"],
    stats:
      itemCount > 0
        ? [
            { label: "Curated Ideas", value: itemCount },
            { label: "Wedding Traditions", value: distinctSubCategories.length },
            { label: "Gallery Photos", value: totalPhotos },
          ]
        : [],
  };
}

export function buildOtherCategoryLinks(
  categories: InspirationCategorySummary[],
  currentRouteSlug: string,
  limit = 6
): InspirationOtherCategoryLink[] {
  return categories
    .filter((cat) => cat.count > 0 && cat.routeSlug !== currentRouteSlug)
    .slice(0, limit)
    .map((cat) => ({
      title: cat.name,
      link: `/inspiration/${cat.routeSlug}`,
      img: cat.coverImage,
      count: cat.count,
    }));
}
