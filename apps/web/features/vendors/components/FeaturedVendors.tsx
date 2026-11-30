"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Heart, MapPin, CheckCircle, ChevronLeft, ChevronRight, X, Star, Trophy, Zap, Check, ChevronDown, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Vendor, vendorCategories } from "@/mock-data/vendors";
import { getVendorFallbackImage } from "@/services/catalog/catalogMappers";
import { FilterState } from "./VendorFilters";
import { useSavedStore } from "@/store/useSavedStore";

interface FeaturedVendorsProps {
  vendors: Vendor[];
  totalCount?: number;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onResetFilters: () => void;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  onPrefetchNext?: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const handleVendorImgError =
  (category?: string) => (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = getVendorFallbackImage(category);
  };

const formatPrice = (lakhs: number) => {
  if (!Number.isFinite(lakhs) || lakhs <= 0) {
    return "Price on Request";
  }
  const rupees = lakhs * 100000;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(rupees);
};

// Skeleton Loader Grid Card
function GridCardSkeleton() {
  return (
    <div className="bg-white rounded-[22px] border border-gray-150 p-4 flex flex-col justify-between gap-4 max-w-[340px] w-full mx-auto shadow-sm animate-pulse">
      <div className="h-[220px] bg-gray-100 rounded-t-[22px] w-full" />
      <div className="flex-grow flex flex-col gap-3">
        <div className="h-4 bg-gray-100 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-3 bg-gray-100 rounded w-2/3" />
        <div className="flex gap-2 mt-2">
          <div className="h-6 bg-gray-100 rounded-full w-12" />
          <div className="h-6 bg-gray-100 rounded-full w-16" />
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-gray-50 mt-3">
          <div className="h-4 bg-gray-100 rounded w-1/4" />
          <div className="flex gap-2">
            <div className="h-10 bg-gray-100 rounded-full w-20" />
            <div className="h-10 bg-gray-100 rounded-full w-20" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Skeleton Loader List Card
function ListCardSkeleton() {
  return (
    <div className="bg-white border border-gray-150 rounded-[22px] p-4 flex flex-col sm:flex-row gap-4 shadow-sm w-full animate-pulse">
      <div className="h-[180px] w-full sm:w-[240px] bg-gray-100 rounded-[18px]" />
      <div className="flex-grow flex flex-col justify-between gap-3">
        <div>
          <div className="h-4 bg-gray-100 rounded w-1/2 mb-2" />
          <div className="h-3 bg-gray-100 rounded w-1/4 mb-2" />
          <div className="h-3 bg-gray-100 rounded w-1/3" />
        </div>
        <div className="flex justify-between items-center pt-3 border-t border-gray-50">
          <div className="h-4 bg-gray-100 rounded w-1/5" />
          <div className="flex gap-2">
            <div className="h-9 bg-gray-100 rounded-full w-20" />
            <div className="h-9 bg-gray-100 rounded-full w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}

// Lightweight Sort Select dropdown for Toolbar
function ToolbarSortSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = [
    { label: "Recommended", value: "popularity" },
    { label: "Most Reviewed", value: "most-reviewed" },
    { label: "Highest Rated", value: "top-rated" },
    { label: "Price Low → High", value: "low-to-high" },
    { label: "Price High → Low", value: "high-to-low" },
    { label: "Newest", value: "newest" },
  ];

  const selectedOption = options.find((o) => o.value === value) || options[0];

  return (
    <div ref={containerRef} className={`relative ${isOpen ? "z-50" : "z-20"}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="px-3.5 py-1.5 border border-gray-200 bg-white hover:border-[#C5A880] rounded-lg text-xs font-bold text-neutral-charcoal flex items-center gap-2 transition-all cursor-pointer select-none shadow-xs"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span>Sort: {selectedOption.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 4, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-1 bg-white border border-[#C5A880]/30 rounded-xl shadow-[0_12px_32px_rgba(0,0,0,0.14)] overflow-hidden py-1 w-48 z-50"
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold hover:bg-[#FAF9F6] transition-colors flex items-center justify-between cursor-pointer ${
                  value === opt.value ? "text-[#8B263E] bg-[#FAF9F6] font-bold" : "text-neutral-charcoal"
                }`}
              >
                <span>{opt.label}</span>
                {value === opt.value && <Check className="w-3.5 h-3.5 text-[#8B263E]" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function FeaturedVendors({
  vendors,
  totalCount,
  filters,
  setFilters,
  onResetFilters,
  isLoading = false,
  error = null,
  onRetry,
  page = 1,
  totalPages = 1,
  onPageChange,
  onPrefetchNext,
  searchQuery,
  setSearchQuery,
}: FeaturedVendorsProps) {
  const router = useRouter();

  // View mode switcher: grid vs list layout
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Quick chips toggling handlers
  const handleToggleVerifiedChip = () => {
    setFilters((prev) => ({ ...prev, isVerified: !prev.isVerified }));
  };
  const handleToggleTopRatedChip = () => {
    setFilters((prev) => ({ ...prev, rating: prev.rating === "4.5" ? "" : "4.5" }));
  };
  const handleToggleBridesChoiceChip = () => {
    setFilters((prev) => ({ ...prev, budgetTier: prev.budgetTier === "Luxury" ? "" : "Luxury" }));
  };
  const handleToggleFastResponseChip = () => {
    setFilters((prev) => ({ ...prev, experience: prev.experience === "10" ? "" : "10" }));
  };

  const { isVendorSaved, toggleSaveVendor } = useSavedStore();
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleSaveVendor(id);
  };

  const handleCardClick = (slug: string) => {
    router.push(`/vendors/${slug}`);
  };

  // Compile active chips to display clearable tags
  const activeChips = React.useMemo(() => {
    const chips: { label: string; key: keyof FilterState; resetValue: FilterState[keyof FilterState] }[] = [];
    if (filters.category) {
      const catName = vendorCategories.find(c => c.slug === filters.category)?.name || filters.category;
      chips.push({ label: catName, key: "category", resetValue: "" });
    }
    if (filters.city) {
      chips.push({ label: filters.city, key: "city", resetValue: "" });
    }
    if (filters.budgetTier) {
      chips.push({ label: `${filters.budgetTier} Segment`, key: "budgetTier", resetValue: "" });
    }
    if (filters.rating) {
      chips.push({ label: `${filters.rating}★ & Above`, key: "rating", resetValue: "" });
    }
    if (filters.minPrice !== 0 || filters.maxPrice !== 10) {
      chips.push({ label: `₹${filters.minPrice}L–₹${filters.maxPrice}L`, key: "minPrice", resetValue: 0 });
    }
    if (filters.experience) {
      chips.push({ label: `${filters.experience}+ Yrs Exp`, key: "experience", resetValue: "" });
    }
    if (filters.availability) {
      chips.push({ label: filters.availability, key: "availability", resetValue: "" });
    }
    if (filters.spaceType) {
      chips.push({ label: filters.spaceType, key: "spaceType", resetValue: "" });
    }
    if (filters.isVerified) {
      chips.push({ label: "Verified Only", key: "isVerified", resetValue: false });
    }
    return chips;
  }, [filters]);

  const handleRemoveChip = (key: keyof FilterState, resetValue: FilterState[keyof FilterState]) => {
    if (key === "minPrice") {
      setFilters((prev) => ({ ...prev, minPrice: 0, maxPrice: 10 }));
    } else {
      setFilters((prev) => ({ ...prev, [key]: resetValue }));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Top Quick Filters row with Icons */}
      <div className="flex flex-wrap gap-2 py-1">
        <button
          onClick={handleToggleVerifiedChip}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full border text-[10px] font-extrabold transition-all cursor-pointer ${
            filters.isVerified
              ? "bg-[#C5A880] border-[#C5A880] text-white shadow-sm"
              : "bg-white border-gray-200 text-neutral-charcoal hover:border-[#C5A880]"
          }`}
        >
          <Check className="w-3 h-3" />
          <span>Verified</span>
        </button>

        <button
          onClick={handleToggleTopRatedChip}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full border text-[10px] font-extrabold transition-all cursor-pointer ${
            filters.rating === "4.5"
              ? "bg-[#C5A880] border-[#C5A880] text-white shadow-sm"
              : "bg-white border-gray-200 text-neutral-charcoal hover:border-[#C5A880]"
          }`}
        >
          <Star className="w-3 h-3" />
          <span>Top Rated</span>
        </button>

        <button
          onClick={handleToggleBridesChoiceChip}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full border text-[10px] font-extrabold transition-all cursor-pointer ${
            filters.budgetTier === "Luxury"
              ? "bg-[#C5A880] border-[#C5A880] text-white shadow-sm"
              : "bg-white border-gray-200 text-neutral-charcoal hover:border-[#C5A880]"
          }`}
        >
          <Trophy className="w-3 h-3" />
          <span>Bride&apos;s Choice</span>
        </button>

        <button
          onClick={handleToggleFastResponseChip}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-full border text-[10px] font-extrabold transition-all cursor-pointer ${
            filters.experience === "10"
              ? "bg-[#C5A880] border-[#C5A880] text-white shadow-sm"
              : "bg-white border-gray-200 text-neutral-charcoal hover:border-[#C5A880]"
          }`}
        >
          <Zap className="w-3 h-3" />
          <span>Fast Response</span>
        </button>
      </div>

      {/* 3. Lightweight Toolbar - Segmented View Mode & Sort drop */}
      <div className="relative z-30 flex flex-col sm:flex-row justify-between items-start sm:items-center py-2.5 border-t border-b border-gray-100 gap-4">
        
        {/* Simple text info */}
        <div>
          <span className="text-[11px] font-extrabold text-neutral-charcoal">
            {totalCount && totalCount > 0 && vendors.length > 0
              ? `Showing ${(page - 1) * 20 + 1}–${(page - 1) * 20 + vendors.length} of ${totalCount.toLocaleString("en-IN")} Wedding Vendors`
              : `${(totalCount ?? vendors.length).toLocaleString("en-IN")} Wedding Vendors`}
          </span>
          <span className="text-[9px] text-[#C5A880] font-bold block mt-0.5 uppercase tracking-wider">
            {filters.city ? `Live Directory • ${filters.city}` : "Live Directory • All Cities"}
          </span>
        </div>

        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          
          {/* Segmented layout selector: Grid vs List with sliding background */}
          <div className="relative flex items-center bg-gray-100 rounded-lg p-1 text-[10px] font-black uppercase tracking-wider select-none shrink-0 h-[32px]">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1 rounded-md relative z-10 transition-colors cursor-pointer ${
                viewMode === "grid" ? "text-neutral-charcoal" : "text-neutral-muted"
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-3 py-1 rounded-md relative z-10 transition-colors cursor-pointer ${
                viewMode === "list" ? "text-neutral-charcoal" : "text-neutral-muted"
              }`}
            >
              List
            </button>
            {/* Sliding Pill */}
            <motion.div
              className="absolute top-1 bottom-1 bg-white rounded-md shadow-sm z-0"
              animate={{
                left: viewMode === "grid" ? 4 : 48,
                width: viewMode === "grid" ? 44 : 44,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            />
          </div>

          {/* Singular Toolbar Sort dropdown */}
          <ToolbarSortSelect
            value={filters.sortBy}
            onChange={(val) => setFilters((prev) => ({ ...prev, sortBy: val }))}
          />

        </div>
      </div>

      {/* 4. Active chips tags underneath toolbar */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1 pb-1">
          <span className="text-[9px] font-extrabold uppercase text-neutral-muted tracking-wider">
            Selected:
          </span>
          {activeChips.map((chip) => (
            <div
              key={chip.key}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#C5A880]/30 bg-[#FAF9F6] text-neutral-charcoal text-[9px] font-bold shadow-sm"
            >
              <span>{chip.label}</span>
              <button
                onClick={() => handleRemoveChip(chip.key, chip.resetValue)}
                className="w-3.5 h-3.5 rounded-full flex items-center justify-center bg-[#8B263E]/10 hover:bg-[#8B263E] text-[#8B263E] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-1.5 h-1.5" />
              </button>
            </div>
          ))}
          <button
            onClick={onResetFilters}
            className="text-[9px] font-extrabold text-[#8B263E] hover:underline cursor-pointer ml-1"
          >
            Clear All
          </button>
        </div>
      )}

      {/* 5. Listing Grid / List layout cards */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800 flex flex-wrap items-center justify-between gap-3">
          <span>{error}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-1.5 rounded-full bg-red-700 text-white text-xs font-bold uppercase tracking-wider hover:bg-red-800 transition-colors cursor-pointer"
            >
              Retry
            </button>
          )}
        </div>
      )}
      {isLoading ? (
        <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
          {[...Array(6)].map((_, i) => (
            viewMode === "grid" ? <GridCardSkeleton key={i} /> : <ListCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          {/* Empty state when no vendors match */}
          {vendors.length === 0 ? (
            <div className="py-20 px-4 text-center bg-white border border-[#C5A880]/20 rounded-[24px] flex flex-col items-center justify-center gap-4 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[300px] bg-[#C5A880]/5 rounded-full blur-3xl pointer-events-none" />
              <div className="w-16 h-16 rounded-full bg-[#FAF9F6] border border-[#C5A880]/20 flex items-center justify-center mb-2 z-10 text-[#C5A880]">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-serif text-2xl font-bold text-[#2D2D2D] z-10">We couldn&apos;t find the perfect match yet.</h4>
              <p className="text-sm text-neutral-500 max-w-md leading-relaxed z-10">
                Try broadening your search, or let our concierge team find the right vendor for you.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-4 z-10">
                <button
                  onClick={onResetFilters}
                  className="px-6 py-2.5 rounded-full border border-gray-200 hover:border-[#C5A880] text-neutral-600 hover:text-neutral-900 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  Clear Filters
                </button>
                <button
                  onClick={onResetFilters}
                  className="px-6 py-2.5 rounded-full border border-[#C5A880] text-[#C5A880] hover:bg-[#FAF9F6] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  Browse All Vendors
                </button>
                <button
                  onClick={() => router.push("/customer/bookings")}
                  className="px-6 py-2.5 rounded-full bg-[#8B263E] hover:bg-[#6e1c2f] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
                >
                  Ask Our Concierge
                </button>
              </div>
            </div>
          ) : (
            <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
              {vendors.map((vendor, index) => {
                const isWishlisted = isMounted ? isVendorSaved(vendor.id) : false;
                
                {/* GRID VIEW CARD */}
                if (viewMode === "grid") {
                  return (
                    <motion.div
                      key={vendor.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: index * 0.02 }}
                      onClick={() => handleCardClick(vendor.slug)}
                      className="cv-auto group bg-[#FAF9F6] rounded-[22px] overflow-hidden border border-[#C5A880]/20 shadow-[0_4px_24px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(197,168,128,0.1)] hover:-translate-y-2 hover:border-[#C5A880]/40 transition-all duration-350 flex flex-col justify-between max-w-[340px] mx-auto w-full cursor-pointer relative"
                    >
                      {/* Image */}
                      <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100 shrink-0 rounded-t-[22px]">
                        <Image
                          src={vendor.imageUrl || getVendorFallbackImage(vendor.category)}
                          alt={vendor.name}
                          fill
                          priority={index < 4}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 340px"
                          quality={75}
                          className="object-cover transition-transform duration-750 ease-out group-hover:scale-105"
                          onError={handleVendorImgError(vendor.category)}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                        
                        {/* Category tag */}
                        <div className="absolute top-3 left-3 bg-white/30 backdrop-blur-md border border-white/20 px-2.5 py-1 rounded-full text-[8px] font-black uppercase text-white tracking-widest shadow-sm z-10">
                          {vendor.category}
                        </div>

                        {/* Heart wishlist button */}
                        <motion.button
                          whileHover={{ scale: 1.1, rotate: 12 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => toggleWishlist(vendor.id, e)}
                          className="absolute top-3 right-3 w-8 h-8 bg-white/30 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center shadow-md text-white hover:text-[#8B263E] transition-all duration-300 z-10 cursor-pointer"
                        >
                          <Heart className={`w-3.5 h-3.5 transition-colors duration-300 ${isWishlisted ? "text-[#8B263E] fill-[#8B263E]" : ""}`} />
                        </motion.button>

                        {/* Verified badge */}
                        {vendor.isVerified && (
                          <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-gradient-to-r from-[#8B263E] to-[#C5A880] px-2 py-0.5 rounded-md text-[8px] font-black uppercase text-white tracking-widest shadow-sm z-10">
                            <CheckCircle className="w-2.5 h-2.5 text-white" />
                            Verified
                          </div>
                        )}
                      </div>

                      {/* Details Content */}
                      <div className="p-4 flex-grow flex flex-col justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-[18px] font-bold text-[#2D2D2D] leading-snug group-hover:text-[#8B263E] transition-colors duration-300 line-clamp-2 overflow-hidden text-ellipsis h-[52px]">
                            {vendor.name}
                          </h3>

                          {/* Ratings and reviews inline */}
                          <div className="flex items-center justify-between mt-1 text-[11px] font-bold">
                            {vendor.rating > 0 ? (
                              <div className="flex items-center gap-1 text-neutral-charcoal">
                                <span className="text-[#C5A880]">★</span>
                                <span>{vendor.rating.toFixed(1)}</span>
                                {vendor.reviewsCount > 0 && (
                                  <span className="text-gray-400 font-normal">({vendor.reviewsCount} Reviews)</span>
                                )}
                              </div>
                            ) : (
                              <span className="text-[10px] uppercase tracking-wider text-neutral-muted capitalize">
                                {vendor.category}
                              </span>
                            )}

                            <div className="flex items-center gap-0.5 text-neutral-muted font-bold">
                              <MapPin className="w-3 h-3 text-[#C5A880] shrink-0" />
                              <span>{vendor.city}</span>
                            </div>
                          </div>

                          {/* Category-specific Data or Tags */}
                          <div className="text-[10px] font-bold text-[#8B263E] flex items-center gap-1 mt-2.5">
                            {vendor.tags && vendor.tags.length > 0 ? (
                              <>
                                <span>{vendor.tags[0]}</span>
                                {vendor.tags[1] && (
                                  <>
                                    <span className="text-gray-300 font-light">•</span>
                                    <span>{vendor.tags[1]}</span>
                                  </>
                                )}
                                {vendor.tags.length > 2 && (
                                  <>
                                    <span className="text-gray-300 font-light">•</span>
                                    <span className="text-neutral-muted font-extrabold uppercase tracking-wide text-[8px]">
                                      +{vendor.tags.length - 2} More
                                    </span>
                                  </>
                                )}
                              </>
                            ) : (
                              <>
                                {vendor.category === "catering" ? (
                                  <><span>Veg & Non-Veg</span><span className="text-gray-300 font-light">•</span><span>Live Counters</span></>
                                ) : vendor.category === "mehendi" ? (
                                  <><span>Bridal Mehendi</span><span className="text-gray-300 font-light">•</span><span>Guest Mehendi</span></>
                                ) : vendor.category === "decor" ? (
                                  <><span>Floral Decor</span><span className="text-gray-300 font-light">•</span><span>Lighting</span></>
                                ) : vendor.category === "photography" ? (
                                  <><span>Candid</span><span className="text-gray-300 font-light">•</span><span>Traditional</span></>
                                ) : (
                                  <><span>Bridal Services</span><span className="text-gray-300 font-light">•</span><span>Pre-wedding</span></>
                                )}
                              </>
                            )}
                          </div>
                        </div>

                        {/* Pricing and Action row */}
                        <div className="pt-2.5 border-t border-gray-100 flex flex-col xs:flex-row items-start xs:items-center justify-between mt-auto gap-3">
                          <div>
                            <span className="text-[7.5px] uppercase font-black text-neutral-muted block tracking-widest">Starts From</span>
                            <span className="text-[13px] font-black text-[#8B263E]">{formatPrice(vendor.priceStart)}</span>
                          </div>
                          
                          <div className="flex w-full xs:w-auto gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(`/vendors/${vendor.slug}#contact`);
                              }}
                              className="w-full xs:w-auto h-9 px-4 rounded-full text-[9px] font-black uppercase tracking-wider text-white bg-gradient-to-r from-[#8B263E] to-[#A33B54] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(139,38,62,0.25)] transition-all duration-300 cursor-pointer"
                            >
                              Enquire
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                {/* LIST VIEW CARD */}
                return (
                  <motion.div
                    key={vendor.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.02 }}
                    onClick={() => handleCardClick(vendor.slug)}
                    className="group bg-[#FAF9F6] border border-[#C5A880]/20 rounded-[22px] overflow-hidden p-4 shadow-sm hover:border-[#C5A880]/40 transition-colors flex flex-col sm:flex-row gap-4 w-full cursor-pointer relative"
                  >
                    {/* Left image part */}
                    <div className="relative h-[180px] w-full sm:w-[240px] rounded-[18px] overflow-hidden shrink-0 bg-gray-150">
                      <Image
                        src={vendor.imageUrl || getVendorFallbackImage(vendor.category)}
                        alt={vendor.name}
                        fill
                        priority={index === 0}
                        sizes="(max-width: 640px) 100vw, 240px"
                        quality={75}
                        className="object-cover transition-transform duration-750 ease-out group-hover:scale-105"
                        onError={handleVendorImgError(vendor.category)}
                      />
                      <div className="absolute top-2 left-2 bg-white/30 backdrop-blur-md border border-white/20 px-2 py-0.5 rounded-full text-[8px] font-black uppercase text-white tracking-widest">
                        {vendor.category}
                      </div>
                      
                      <motion.button
                        whileHover={{ scale: 1.1, rotate: 12 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => toggleWishlist(vendor.id, e)}
                        className="absolute top-2 right-2 w-7.5 h-7.5 bg-white/30 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center text-white hover:text-[#8B263E] transition-colors cursor-pointer"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "text-[#8B263E] fill-[#8B263E]" : ""}`} />
                      </motion.button>
                    </div>

                    {/* Right details content part */}
                    <div className="flex-grow flex flex-col justify-between gap-3 min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-[18px] font-bold text-[#2D2D2D] leading-snug group-hover:text-[#8B263E] transition-colors truncate">
                            {vendor.name}
                          </h3>
                          {vendor.isVerified && (
                            <span className="flex items-center gap-0.5 bg-gradient-to-r from-[#8B263E] to-[#C5A880] text-white text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded shrink-0">
                              <CheckCircle className="w-2.5 h-2.5 text-white" />
                              Verified
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-4 text-[11px] font-bold mt-1 text-neutral-muted">
                          {vendor.rating > 0 && (
                            <>
                              <span className="text-neutral-charcoal">
                                ★ {vendor.rating.toFixed(1)}
                                {vendor.reviewsCount > 0 && (
                                  <span className="text-gray-400 font-normal"> ({vendor.reviewsCount} Reviews)</span>
                                )}
                              </span>
                              <span>•</span>
                            </>
                          )}
                          <span className="flex items-center gap-0.5"><MapPin className="w-3.5 h-3.5 text-[#C5A880]" /> {vendor.city}</span>
                        </div>

                        {/* Category-specific Data or Tags */}
                        <div className="text-[10px] font-bold text-[#8B263E] flex items-center gap-1 mt-3">
                          {vendor.tags && vendor.tags.length > 0 ? (
                            <>
                              <span>{vendor.tags[0]}</span>
                              {vendor.tags[1] && (
                                <>
                                  <span className="text-gray-300 font-light">•</span>
                                  <span>{vendor.tags[1]}</span>
                                </>
                              )}
                              {vendor.tags.length > 2 && (
                                <>
                                  <span className="text-gray-300 font-light">•</span>
                                  <span className="text-neutral-muted font-extrabold uppercase tracking-wide text-[8px]">
                                    +{vendor.tags.length - 2} More
                                  </span>
                                </>
                              )}
                            </>
                          ) : (
                            <>
                              {vendor.category === "catering" ? (
                                <><span>Veg & Non-Veg</span><span className="text-gray-300 font-light">•</span><span>Live Counters</span></>
                              ) : vendor.category === "mehendi" ? (
                                <><span>Bridal Mehendi</span><span className="text-gray-300 font-light">•</span><span>Guest Mehendi</span></>
                              ) : vendor.category === "decor" ? (
                                <><span>Floral Decor</span><span className="text-gray-300 font-light">•</span><span>Lighting</span></>
                              ) : vendor.category === "photography" ? (
                                <><span>Candid</span><span className="text-gray-300 font-light">•</span><span>Traditional</span></>
                              ) : (
                                <><span>Bridal Services</span><span className="text-gray-300 font-light">•</span><span>Pre-wedding</span></>
                              )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* Pricing and Actions bottom part */}
                      <div className="pt-2 border-t border-gray-100 flex flex-col xs:flex-row items-start xs:items-center justify-between mt-auto gap-3">
                        <div>
                          <span className="text-[7.5px] uppercase font-black text-neutral-muted block tracking-widest">Starts From</span>
                          <span className="text-xs font-black text-[#8B263E]">{formatPrice(vendor.priceStart)}</span>
                        </div>

                        <div className="flex w-full xs:w-auto gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/vendors/${vendor.slug}#contact`);
                            }}
                            className="w-full xs:w-auto h-9 px-4 rounded-full text-[9px] font-black uppercase tracking-wider text-white bg-gradient-to-r from-[#8B263E] to-[#A33B54] hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(139,38,62,0.25)] transition-all duration-300 cursor-pointer"
                          >
                            Enquire
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {totalPages > 1 && onPageChange && (
            <div className="flex items-center justify-center gap-3 pt-6">
              <button
                type="button"
                onClick={() => onPageChange(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-gray-200 bg-white text-xs font-bold text-neutral-charcoal disabled:opacity-40 hover:border-[#C5A880] cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Previous
              </button>
              <span className="text-xs font-semibold text-neutral-600 px-2">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                onMouseEnter={onPrefetchNext}
                onFocus={onPrefetchNext}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full border border-gray-200 bg-white text-xs font-bold text-neutral-charcoal disabled:opacity-40 hover:border-[#C5A880] cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
