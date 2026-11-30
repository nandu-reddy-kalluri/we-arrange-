"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import type { InspirationCardItem } from "@/types/inspiration-types";
import type { InspirationItem } from "@/mock-data/inspiration";
import { isPreOptimizedR2Image, cleanInspirationTitle } from "@/services/cms/inspirationAdapter";

type CardItem = InspirationCardItem | InspirationItem;

interface InspirationCardProps {
  item: CardItem;
  onClick?: () => void;
}

export function InspirationCard({ item, onClick }: InspirationCardProps) {
  const [isLoaded, setIsLoaded] = React.useState(false);
  const href = `/inspiration/${item.category}/${item.slug}`;
  const categoryLabel =
    "categoryName" in item && item.categoryName
      ? item.categoryName
      : item.category.replace(/-/g, " ");

  const rawTitle = "title" in item ? item.title : "";
  const displayTitle = cleanInspirationTitle(rawTitle);
  const subTradition = "subTraditionLabel" in item ? item.subTraditionLabel : null;

  const innerContent = (
    <>
      {/* 4:5 Portrait Image Container - Pure, vibrant, un-darkened luxury photography */}
      <div className="relative w-full aspect-[4/5] overflow-hidden bg-stone-100">
        {!isLoaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-stone-100 via-[#F7F4EE] to-stone-100 animate-pulse z-0 pointer-events-none" />
        )}
        <Image
          src={item.imageUrl}
          alt={displayTitle}
          fill
          unoptimized={isPreOptimizedR2Image(item.imageUrl)}
          quality={85}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          onLoad={() => setIsLoaded(true)}
          onError={() => setIsLoaded(true)}
          className={`object-cover object-[50%_25%] transition-all duration-700 ease-out group-hover:scale-105 ${
            isLoaded ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-[4px] scale-[1.02]"
          }`}
        />

        {/* Floating Category Tag */}
        <div className="absolute top-2.5 left-2.5 z-10">
          <span className="inline-block bg-white/90 backdrop-blur-md border border-[#E8D8BC]/60 px-2.5 py-0.5 rounded-full shadow-xs text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-[#8B263E]">
            {categoryLabel}
          </span>
        </div>

        {/* Subtle hover vignette hint */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 pointer-events-none" />
      </div>

      {/* Editorial Card Footer on Clean White */}
      <div className="p-3 sm:p-4 flex flex-col flex-grow bg-white">
        {subTradition ? (
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#C8A165] mb-1 truncate block flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#C8A165] shrink-0" />
            <span className="truncate">{subTradition}</span>
          </span>
        ) : (
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#C8A165] mb-1 truncate block">
            {categoryLabel}
          </span>
        )}

        <h3 className="font-serif text-[13px] sm:text-[14px] font-bold text-neutral-900 leading-snug line-clamp-2 group-hover:text-[#8B263E] transition-colors mb-3">
          {displayTitle}
        </h3>

        <div className="flex items-center justify-between pt-2.5 border-t border-neutral-100 mt-auto">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-neutral-400 group-hover:text-[#8B263E] transition-colors">
            View Inspiration
          </span>
          <div className="w-6 h-6 rounded-full bg-[#FAF7F2] group-hover:bg-[#8B263E] text-[#8B263E] group-hover:text-white flex items-center justify-center transition-all duration-300">
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </>
  );

  const className =
    "group relative flex flex-col bg-white rounded-2xl md:rounded-[20px] border border-[#E8D8BC]/50 overflow-hidden cursor-pointer shadow-sm hover:shadow-[0_12px_32px_rgba(200,161,101,0.18)] hover:-translate-y-1 transition-all duration-300 w-full h-full";

  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick();
          }
        }}
        className={className}
      >
        {innerContent}
      </div>
    );
  }

  return (
    <Link href={href} className={className}>
      {innerContent}
    </Link>
  );
}
