"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { InspirationCardItem } from "@/types/inspiration-types";
import type { InspirationItem } from "@/mock-data/inspiration";
import { isPreOptimizedR2Image } from "@/services/cms/inspirationAdapter";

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

  const innerContent = (
    <>
      {/* Compact Image Container so 2 rows x 4 columns (8 cards) fit cleanly in view */}
      <div className="relative w-full aspect-[5/4] overflow-hidden bg-stone-100">
        {!isLoaded && (
          <div className="absolute inset-0 bg-gradient-to-r from-stone-100 via-[#F7F4EE] to-stone-100 animate-pulse z-0 pointer-events-none" />
        )}
        <Image
          src={item.imageUrl}
          alt={item.title}
          fill
          unoptimized={isPreOptimizedR2Image(item.imageUrl)}
          quality={75}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
          onLoad={() => setIsLoaded(true)}
          onError={() => setIsLoaded(true)}
          className={`object-cover object-[50%_20%] transition-all duration-700 ease-out group-hover:scale-110 ${
            isLoaded ? "opacity-100 blur-0 scale-100" : "opacity-0 blur-[4px] scale-[1.02]"
          }`}
        />

        {/* Soft elegant vignette overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-500 pointer-events-none" />

        {/* Content Overlay */}
        <div className="absolute inset-0 p-2.5 md:p-3.5 flex flex-col justify-end z-10">
          <div className="mb-1.5">
            <span className="inline-block bg-white/20 backdrop-blur-md border border-white/30 px-2 py-0.5 rounded-full shadow-sm text-[7px] md:text-[8px] font-black uppercase tracking-widest text-white">
              {categoryLabel}
            </span>
          </div>
          <h3 className="font-serif text-[12px] md:text-[15px] font-bold text-white leading-snug line-clamp-2 drop-shadow-md transition-colors duration-300">
            {item.title}
          </h3>

          <div className="flex items-center gap-1.5 mt-2 opacity-0 group-hover:opacity-100 transform translate-y-3 group-hover:translate-y-0 transition-all duration-300">
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#E8D8BC]">
              Explore Details
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#E8D8BC]" />
          </div>
        </div>
      </div>
    </>
  );

  const className =
    "group relative flex flex-col bg-neutral-100 rounded-2xl md:rounded-[20px] overflow-hidden cursor-pointer shadow-sm hover:shadow-[0_15px_35px_rgba(200,161,101,0.2)] hover:-translate-y-1 transition-all duration-500 w-full h-full";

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
