"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Share2, Sparkles, Tag, Check } from "lucide-react";
import Image from "next/image";
import type { InspirationCardItem } from "@/types/inspiration-types";
import { isPreOptimizedR2Image, cleanInspirationTitle } from "@/services/cms/inspirationAdapter";

interface InspirationDetailModalProps {
  item: InspirationCardItem | null;
  onClose: () => void;
}

export function InspirationDetailModal({ item, onClose }: InspirationDetailModalProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const displayTitle = useMemo(() => {
    return item ? cleanInspirationTitle(item.title) : "";
  }, [item]);

  const gallery = useMemo(() => {
    if (!item) return [];
    return item.gallery && item.gallery.length > 0 ? item.gallery : [item.imageUrl];
  }, [item]);

  useEffect(() => {
    setActiveImageIndex(0);
    setCopied(false);
  }, [item?.id]);

  // Prevent body scroll and add Escape key listener when open
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (item) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const activeImage = gallery[activeImageIndex] ?? item.imageUrl;
  const detailHref = `/inspiration/${item.category}/${item.slug}`;
  const tags = Array.from(
    new Set([item.categoryName, item.subTraditionLabel].filter(Boolean))
  );

  const handleShare = async () => {
    try {
      const shareUrl = `${window.location.origin}${detailHref}`;
      if (navigator.share) {
        await navigator.share({ title: item.title, url: shareUrl });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore cancelled share sheets
    }
  };

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center md:p-12">
          {/* Backdrop (Desktop Only) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer hidden md:block"
            onClick={onClose}
          />

          {/* DESKTOP MODAL LAYOUT */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-5xl bg-white rounded-[24px] overflow-hidden shadow-2xl hidden md:flex flex-row max-h-[90vh] z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inspiration modal"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-neutral-900 hover:bg-neutral-100 transition-colors shadow-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Image Section */}
            <div className="w-[55%] relative bg-neutral-100 shrink-0 min-h-[480px] flex flex-col">
              <div className="relative flex-1 min-h-[420px]">
                <Image
                  src={activeImage}
                  alt={item.title}
                  fill
                  unoptimized={isPreOptimizedR2Image(activeImage)}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  quality={85}
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-[#8B263E] shadow-sm">
                    {item.categoryName}
                  </span>
                </div>
              </div>

              {gallery.length > 1 && (
                <div className="flex items-center gap-2 p-3 bg-neutral-950/90 overflow-x-auto">
                  {gallery.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative w-14 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                        idx === activeImageIndex
                          ? "border-[#C8A165] opacity-100"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={url}
                        alt={`${item.title} photo ${idx + 1}`}
                        fill
                        unoptimized={isPreOptimizedR2Image(url)}
                        sizes="56px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Details Section */}
            <div className="w-[45%] p-10 flex flex-col overflow-y-auto bg-[#FBF9F6]">
              <div className="flex-grow">
                <h2 className="font-serif text-3xl font-bold text-neutral-900 leading-tight mb-4">
                  {displayTitle}
                </h2>

                <p className="text-sm text-neutral-600 leading-relaxed mb-8">
                  {item.description}
                </p>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-8">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                      Collection
                    </span>
                    <span className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-[#C8A165] shrink-0" />
                      {item.categoryName}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                      Tradition
                    </span>
                    <span className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#C8A165] shrink-0" />
                      {item.subTraditionLabel}
                    </span>
                  </div>
                </div>

                {/* Tags */}
                <div className="mb-8">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block mb-3">
                    Tags & Styles
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 bg-white border border-[#C8A165]/30 rounded-full text-[11px] font-semibold text-[#8B263E]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-6 border-t border-[#E8D8BC]/50 flex gap-3 mt-auto">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share inspiration link"
                  className="w-full bg-[#8B263E] text-white py-3.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#6e1c2f] transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Share2 className="w-4 h-4" />}
                  <span>{copied ? "Link Copied to Clipboard" : "Share Inspiration"}</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* MOBILE FULL-SCREEN DOCUMENT FLOW LAYOUT */}
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="absolute inset-0 w-full h-full bg-white z-10 md:hidden flex flex-col overflow-y-auto"
          >
            {/* 1. Header (Sticky) */}
            <div className="sticky top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-3 flex items-center justify-between safe-area-top">
              <span className="text-xs font-bold uppercase tracking-widest text-neutral-800">
                {item.categoryName}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close inspiration modal"
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-neutral-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 2. Image (Stable container) */}
            <div className="relative w-full aspect-[4/3] bg-neutral-100 shrink-0">
              <Image
                src={activeImage}
                alt={item.title}
                fill
                unoptimized={isPreOptimizedR2Image(activeImage)}
                sizes="100vw"
                quality={85}
                className="object-cover"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex items-center gap-2 px-4 py-3 bg-neutral-50 border-b border-gray-100 overflow-x-auto">
                {gallery.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 ${
                      idx === activeImageIndex ? "border-[#8B263E]" : "border-transparent opacity-70"
                    }`}
                  >
                    <Image
                      src={url}
                      alt={`${item.title} photo ${idx + 1}`}
                      fill
                      unoptimized={isPreOptimizedR2Image(url)}
                      sizes="48px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* 3. Content Flow */}
            <div className="p-5 flex flex-col gap-5">
              <div className="inline-block self-start bg-[#FAF5ED] border border-[#E8D8BC] px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-[#8B263E]">
                {item.categoryName}
              </div>

              <h2 className="font-serif text-2xl font-bold text-neutral-900 leading-tight">
                {displayTitle}
              </h2>

              <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-100">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                    Collection
                  </span>
                  <span className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-[#C8A165] shrink-0" />
                    {item.categoryName}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                    Tradition
                  </span>
                  <span className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#C8A165] shrink-0" />
                    {item.subTraditionLabel}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 block mb-2">
                  Tags & Styles
                </span>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 bg-[#FAF7F2] border border-[#E8D8BC]/50 rounded-full text-[11px] font-bold text-[#8B263E]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2 pb-10">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share inspiration link"
                  className="w-full bg-[#8B263E] text-white py-3.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#6e1c2f] transition-colors shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Share2 className="w-4 h-4" />}
                  <span>{copied ? "Link Copied to Clipboard" : "Share Inspiration"}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
