"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface InspirationPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  ariaLabel?: string;
}

export function InspirationPagination({
  page,
  totalPages,
  onPageChange,
  ariaLabel = "Inspiration pagination",
}: InspirationPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={ariaLabel} className="mt-12 flex items-center justify-center gap-3">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
        className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold bg-white border border-[#C5A880]/40 text-neutral-700 disabled:opacity-40 hover:bg-[#FAF5ED] cursor-pointer disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Previous</span>
      </button>
      <span className="text-xs font-bold text-neutral-600 px-3">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold bg-white border border-[#C5A880]/40 text-neutral-700 disabled:opacity-40 hover:bg-[#FAF5ED] cursor-pointer disabled:cursor-not-allowed transition-colors"
      >
        <span>Next</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
}
