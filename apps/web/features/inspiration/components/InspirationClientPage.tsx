"use client";

import React, { useState, useRef, useMemo, useEffect, useCallback } from "react";
import { InspirationHero, type InspirationHeroRecommendation } from "./InspirationHero";
import { InspirationCard } from "./InspirationCard";
import { InspirationDetailModal } from "./InspirationDetailModal";
import { InspirationPagination } from "./InspirationPagination";
import { InspirationSkeletonLoader } from "./InspirationSkeletonLoader";
import type {
  InspirationCardItem,
  InspirationCategorySummary,
} from "@/types/inspiration-types";
import {
  type DbInspirationRecord,
  mapDbInspirationToCardItem,
} from "@/services/cms/inspirationAdapter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCcw,
  AlertCircle,
} from "lucide-react";
import { typography, spacing, layout } from "@/styles";

export interface InspirationClientPageProps {
  initialCategories: InspirationCategorySummary[];
  initialItems: InspirationCardItem[];
  initialTotal: number;
  initialTotalPages: number;
  pageSize?: number;
  initialError?: string | null;
}

interface CmsInspirationsApiResponse {
  ok: boolean;
  data?: DbInspirationRecord[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  error?: {
    message?: string;
  };
}

function deduplicateById(items: InspirationCardItem[]): InspirationCardItem[] {
  const seen = new Set<string>();
  const out: InspirationCardItem[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export function InspirationClientPage({
  initialCategories,
  initialItems,
  initialTotal,
  initialTotalPages,
  pageSize = 24,
  initialError = null,
}: InspirationClientPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeTradition, setActiveTradition] = useState("all");
  const [items, setItems] = useState<InspirationCardItem[]>(() => deduplicateById(initialItems));
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(initialTotal);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(initialError);
  const [selectedItem, setSelectedItem] = useState<InspirationCardItem | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const gallerySectionRef = useRef<HTMLDivElement>(null);
  const didMountRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Build horizontal category capsules from real DB categories only
  const categoryCapsules = useMemo(() => {
    const allCapsule = {
      id: "all",
      label: "All Inspirations",
      subtitle: "The Complete Collection",
      bg: initialCategories[0]?.coverImage ?? "/images/editorial/royal_wedding.png",
    };

    const dbCapsules = initialCategories.map((cat) => ({
      id: cat.routeSlug,
      label: cat.name,
      subtitle: cat.subtitle,
      bg: cat.coverImage,
    }));

    return [allCapsule, ...dbCapsules];
  }, [initialCategories]);

  // Dynamic hero search recommendations derived from real DB categories
  const heroRecommendations = useMemo<InspirationHeroRecommendation[]>(() => {
    return initialCategories.map((cat) => ({
      title: cat.name,
      category: "Collection",
      tag: "Browse",
      query: cat.name,
    }));
  }, [initialCategories]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Read initial URL filters (?category=...&q=...&page=...) on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get("category")?.trim().toLowerCase();
    const traditionParam = params.get("tradition")?.trim();
    const qParam = (params.get("q") || params.get("search"))?.trim();
    const pageParam = Number.parseInt(params.get("page") ?? "", 10);

    if (catParam && initialCategories.some((c) => c.routeSlug === catParam || c.dbSlug === catParam)) {
      const matched = initialCategories.find((c) => c.routeSlug === catParam || c.dbSlug === catParam);
      if (matched) setActiveCategory(matched.routeSlug);
    }
    if (traditionParam) {
      setActiveTradition(traditionParam);
    }
    if (qParam) {
      setSearchQuery(qParam);
      setDebouncedQuery(qParam);
    }
    if (Number.isInteger(pageParam) && pageParam > 1) {
      setPage(pageParam);
    }
  }, [initialCategories]);

  // Sync URL query params with current filter & page state
  useEffect(() => {
    if (typeof window === "undefined" || !didMountRef.current) return;
    const params = new URLSearchParams();
    if (activeCategory !== "all") params.set("category", activeCategory);
    if (activeTradition !== "all") params.set("tradition", activeTradition);
    if (debouncedQuery) params.set("q", debouncedQuery);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [activeCategory, activeTradition, debouncedQuery, page]);

  const fetchInspirations = useCallback(
    async (opts: {
      category: string;
      tradition?: string;
      query: string;
      targetPage: number;
    }) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setErrorMessage(null);

      try {
        const params = new URLSearchParams({
          page: String(opts.targetPage),
          limit: String(pageSize),
          includeGallery: "true",
        });
        if (opts.category !== "all") params.set("category", opts.category);
        if (opts.tradition && opts.tradition !== "all") params.set("subTradition", opts.tradition);
        if (opts.query) params.set("q", opts.query);

        const res = await fetch(`/api/cms/inspirations?${params.toString()}`, {
          signal: controller.signal,
        });
        const payload = (await res.json()) as CmsInspirationsApiResponse;

        if (!res.ok || !payload.ok) {
          throw new Error(payload.error?.message || "Failed to load inspirations.");
        }

        const mapped = (payload.data ?? []).map(mapDbInspirationToCardItem);
        setItems(deduplicateById(mapped));
        setPage(payload.meta?.page ?? opts.targetPage);
        setTotal(payload.meta?.total ?? mapped.length);
        setTotalPages(Math.max(1, payload.meta?.totalPages ?? 1));
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        setErrorMessage(
          err instanceof Error ? err.message : "Unable to load inspirations right now."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [pageSize]
  );

  // Refetch when active category, tradition, search query, or page changes after initial SSR
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    // Fast path: restore initial SSR payload if back to default page 1 unfiltered state
    if (
      activeCategory === "all" &&
      activeTradition === "all" &&
      debouncedQuery === "" &&
      page === 1 &&
      initialItems.length > 0 &&
      !initialError
    ) {
      setItems(deduplicateById(initialItems));
      setTotal(initialTotal);
      setTotalPages(Math.max(1, initialTotalPages));
      setErrorMessage(null);
      return;
    }

    void fetchInspirations({
      category: activeCategory,
      tradition: activeTradition,
      query: debouncedQuery,
      targetPage: page,
    });
  }, [
    activeCategory,
    activeTradition,
    debouncedQuery,
    page,
    fetchInspirations,
    initialItems,
    initialTotal,
    initialTotalPages,
    initialError,
  ]);

  const handleCategorySelect = (categoryId: string) => {
    setActiveCategory(categoryId);
    setActiveTradition("all");
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setActiveCategory("all");
    setActiveTradition("all");
    setSearchQuery("");
    setDebouncedQuery("");
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (isLoading || nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    setPage(nextPage);
    if (gallerySectionRef.current) {
      const top = gallerySectionRef.current.getBoundingClientRect().top + window.scrollY - 140;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  const scrollCollections = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -300 : 300,
        behavior: "smooth",
      });
    }
  };

  const selectedCategoryMeta = useMemo(
    () => initialCategories.find((cat) => cat.routeSlug === activeCategory) ?? null,
    [initialCategories, activeCategory]
  );

  const hasActiveFilters =
    activeCategory !== "all" || activeTradition !== "all" || debouncedQuery.length > 0;

  return (
    <div className="min-h-screen bg-[#FBF9F6] pb-16 relative overflow-x-clip">
      {/* Decorative background lights */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#C8A165]/5 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="absolute top-[40%] left-0 w-[600px] h-[600px] bg-[#8B263E]/3 blur-[150px] rounded-full pointer-events-none z-0" />

      {/* Hero Section */}
      <div
        className={`relative ${isSearchDropdownOpen ? "z-50" : "z-30"} overflow-visible transition-[z-index] duration-150`}
      >
        <InspirationHero
          searchQuery={searchQuery}
          setSearchQuery={handleSearchChange}
          onOpenChange={setIsSearchDropdownOpen}
          recommendations={heroRecommendations}
        />
      </div>

      {/* Category Navigation */}
      <div className="relative z-20 border-b border-[#E8D8BC]/30 sticky top-[56px] md:top-[88px] pt-4 md:pt-8 pb-0 mb-4 md:mb-8">
        <div className="absolute inset-0 z-0 bg-[#FBF9F6]/85 backdrop-blur-md" />

        <div className={`${layout.maxWidth} px-0 relative z-10`}>
          <div className="text-center mb-6">
            <span className="text-[10px] font-black uppercase text-[#C8A165] tracking-[0.25em]">
              Browse Collections
            </span>
          </div>

          <div className="relative pb-6">
            {/* Left Edge Fade & Scroll Button */}
            <div className="absolute left-0 top-0 bottom-6 w-16 bg-gradient-to-r from-[#FBF9F6] via-[#FBF9F6]/80 to-transparent z-20 pointer-events-none flex items-center pl-2">
              <button
                type="button"
                onClick={() => scrollCollections("left")}
                className="w-8 h-8 rounded-full bg-white/95 border border-[#C5A880]/30 shadow-md flex items-center justify-center pointer-events-auto hover:bg-[#FAF5ED] text-neutral-700 hover:text-[#8B263E] transition-all hover:scale-105 active:scale-95"
                aria-label="Scroll collections left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Category Capsules */}
            <div
              ref={scrollContainerRef}
              className="flex items-center gap-2 sm:gap-4 px-12 sm:px-16 overflow-x-auto scrollbar-hide"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {categoryCapsules.map((cat) => {
                const isActive = activeCategory === cat.id;

                return (
                  <motion.button
                    layout
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySelect(cat.id)}
                    whileHover={isActive ? undefined : { scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 650, damping: 45, mass: 0.5 }}
                    className={`relative group flex-shrink-0 flex items-center justify-center whitespace-nowrap outline-none transition-colors duration-300 ${
                      isActive
                        ? "h-[60px] px-6 sm:px-8"
                        : "h-12 px-4 text-neutral-500 hover:text-neutral-900"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeCategoryCapsule"
                        className="absolute inset-0 z-0 overflow-hidden bg-neutral-900 shadow-[0_12px_24px_rgba(0,0,0,0.15)]"
                        style={{ borderRadius: 9999 }}
                        transition={{ type: "spring", stiffness: 650, damping: 45, mass: 0.5 }}
                      >
                        <motion.div
                          key={`bg-${cat.id}`}
                          className="absolute inset-0 bg-cover bg-center"
                          initial={{ opacity: 0, scale: 1.15 }}
                          animate={{ opacity: 0.55, scale: 1 }}
                          transition={{
                            opacity: { duration: 0.6, ease: "easeOut" },
                            scale: { duration: 0.6, ease: "easeOut" },
                          }}
                          style={{ backgroundImage: `url(${cat.bg})` }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-br from-[#C8A165]/20 to-transparent z-10" />
                      </motion.div>
                    )}

                    {!isActive && (
                      <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#C8A165] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    )}

                    <div className="relative z-10 flex flex-col items-center justify-center pt-0.5">
                      <motion.span
                        layout="position"
                        className={`text-[11px] uppercase tracking-[0.15em] transition-colors duration-300 ${
                          isActive ? "text-white font-bold" : "font-medium"
                        }`}
                      >
                        {cat.label}
                      </motion.span>

                      <AnimatePresence>
                        {isActive && cat.subtitle && (
                          <motion.span
                            initial={{ opacity: 0, height: 0, y: 5 }}
                            animate={{ opacity: 0.9, height: "auto", y: 0 }}
                            exit={{ opacity: 0, height: 0, y: 5 }}
                            transition={{ duration: 0.25 }}
                            className="text-[9px] font-medium text-[#E8D8BC] uppercase tracking-widest mt-0.5 block"
                          >
                            {cat.subtitle}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Right Edge Fade & Scroll Button */}
            <div className="absolute right-0 top-0 bottom-6 w-16 bg-gradient-to-l from-[#FBF9F6] via-[#FBF9F6]/80 to-transparent z-20 pointer-events-none flex items-center justify-end pr-2">
              <button
                type="button"
                onClick={() => scrollCollections("right")}
                className="w-8 h-8 rounded-full bg-white/95 border border-[#C5A880]/30 shadow-md flex items-center justify-center pointer-events-auto hover:bg-[#FAF5ED] text-neutral-700 hover:text-[#8B263E] transition-all hover:scale-105 active:scale-95"
                aria-label="Scroll collections right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div ref={gallerySectionRef} className={`relative z-10 ${layout.maxWidth} ${spacing.container}`}>
        {/* Active Search Summary Bar */}
        {debouncedQuery.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 px-4 py-3 bg-[#FAF7F2] rounded-2xl border border-[#E8D8BC]/40 inline-flex flex-wrap items-center gap-3"
          >
            <Sparkles className="w-4 h-4 text-[#C8A165]" />
            <span className="text-xs font-semibold text-neutral-700">
              {isLoading
                ? "Searching inspirations..."
                : `Showing ${items.length} of ${total} inspiration${total === 1 ? "" : "s"} matching "${debouncedQuery}"`}
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-[10px] font-bold text-[#8B263E] hover:underline uppercase tracking-wider ml-2"
            >
              Reset Search
            </button>
          </motion.div>
        )}

        {/* Section Heading */}
        <div className="flex flex-col mb-6 pb-4 border-b border-[#E8D8BC]/30">
          <span className="font-sans text-[10px] font-black uppercase text-[#C8A165] tracking-[0.25em] block mb-2">
            {selectedCategoryMeta
              ? selectedCategoryMeta.eyebrow
              : "CURATED GALLERY • REAL INSPIRATION"}
          </span>
          <h2 className={`${typography.sectionTitle} text-neutral-900`}>
            {selectedCategoryMeta ? selectedCategoryMeta.name : "All Wedding Inspirations"}
          </h2>
        </div>

        {/* Sub-Tradition & Style Quick Filter Chips */}
        {selectedCategoryMeta && selectedCategoryMeta.subTraditions.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
            <button
              type="button"
              onClick={() => {
                setActiveTradition("all");
                setPage(1);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                activeTradition === "all"
                  ? "bg-[#8B263E] text-white shadow-xs"
                  : "bg-white border border-[#E8D8BC]/60 text-neutral-600 hover:border-[#8B263E] hover:text-[#8B263E]"
              }`}
            >
              All Styles
            </button>
            {selectedCategoryMeta.subTraditions.map((trad) => {
              const isActive = activeTradition === trad;
              return (
                <button
                  key={trad}
                  type="button"
                  onClick={() => {
                    setActiveTradition(isActive ? "all" : trad);
                    setPage(1);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-[#8B263E] text-white shadow-xs"
                      : "bg-white border border-[#E8D8BC]/60 text-neutral-600 hover:border-[#8B263E] hover:text-[#8B263E]"
                  }`}
                >
                  {trad}
                </button>
              );
            })}
          </div>
        )}

        {/* Content States: Error / Loading / Empty / Grid */}
        {errorMessage ? (
          <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white rounded-3xl border border-[#E8D8BC]/40">
            <div className="w-16 h-16 rounded-full bg-[#FAF5ED] flex items-center justify-center mb-4 border border-[#E8D8BC]/50">
              <AlertCircle className="w-7 h-7 text-[#8B263E]" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-neutral-900 mb-2">
              Unable to load inspirations
            </h3>
            <p className="text-neutral-500 text-sm max-w-md mb-6 font-medium">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={() =>
                void fetchInspirations({
                  category: activeCategory,
                  query: debouncedQuery,
                  targetPage: page,
                })
              }
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-[#8B263E] hover:bg-[#6e1c2f] transition-all shadow-sm"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              Try Again
            </button>
          </div>
        ) : isLoading ? (
          <InspirationSkeletonLoader count={8} />
        ) : items.length === 0 ? (
          <motion.div
            key="no-results"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white rounded-3xl border border-[#E8D8BC]/30"
          >
            <div className="w-16 h-16 rounded-full bg-[#FAF7F2] flex items-center justify-center mb-4 border border-[#E8D8BC]/40">
              <Search className="w-6 h-6 text-[#C8A165]" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-neutral-900 mb-2">
              No matching inspirations found
            </h3>
            <p className="text-neutral-500 text-sm max-w-sm mb-6 font-medium">
              {debouncedQuery
                ? `We couldn't find any inspiration matching "${debouncedQuery}". Try adjusting your keywords or filters.`
                : "No inspirations are currently available for this selection."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-[#8B263E] hover:bg-[#6e1c2f] transition-all duration-200 shadow-sm"
              >
                Clear All Filters
              </button>
            )}
          </motion.div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: Math.min((index % pageSize) * 0.02, 0.14),
                    duration: 0.25,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <InspirationCard item={item} onClick={() => setSelectedItem(item)} />
                </motion.div>
              ))}
            </div>

            <InspirationPagination
              page={page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>

      <InspirationDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}
