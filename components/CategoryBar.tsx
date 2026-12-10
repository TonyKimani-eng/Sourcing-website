"use client";

import { ChevronLeft, ChevronRight, ClipboardList, LayoutGrid, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/CategoryIcon";
import type { ProductCategory } from "@/data/product-categories";

export function CategoryBar({ categories, totalModels }: { categories: ProductCategory[]; totalModels: number }) {
  const railRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(categories[0]?.id ?? "");
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const updateArrows = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setCanLeft(rail.scrollLeft > 4);
    setCanRight(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    updateArrows();
    rail?.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      rail?.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows]);

  // Scrollspy: highlight the category whose section is under the sticky header.
  useEffect(() => {
    const sections = categories
      .map((category) => document.getElementById(category.id))
      .filter((section): section is HTMLElement => section !== null);
    if (!sections.length) return;

    const onScroll = () => {
      const headerBottom = railRef.current?.closest("section")?.getBoundingClientRect().bottom ?? 120;
      const line = headerBottom + 120;
      let current = sections[0].id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [categories]);

  // Keep the active chip in view.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail || !activeId) return;
    const chip = rail.querySelector<HTMLElement>(`[data-category="${activeId}"]`);
    if (chip) rail.scrollTo({ left: chip.offsetLeft - 40, behavior: "smooth" });
  }, [activeId]);

  useEffect(() => {
    if (!isPanelOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsPanelOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isPanelOpen]);

  const nudge = (dir: number) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: dir * rail.clientWidth * 0.7, behavior: "smooth" });
  };

  const closePanel = () => setIsPanelOpen(false);

  return (
    <div className="relative border-t border-white/10">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          aria-expanded={isPanelOpen}
          aria-controls="all-products-panel"
          onClick={() => setIsPanelOpen((open) => !open)}
          className={`my-2 inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-black transition sm:px-4 ${
            isPanelOpen ? "bg-white text-navy-950" : "bg-gold-400 text-navy-950 hover:bg-white"
          }`}
        >
          {isPanelOpen ? <X aria-hidden="true" className="h-4 w-4" /> : <LayoutGrid aria-hidden="true" className="h-4 w-4" />}
          <span className="hidden sm:inline">All products</span>
          <span className="sm:hidden">All</span>
          <span className="rounded-full bg-navy-950 px-1.5 text-[11px] leading-5 text-gold-400">{categories.length}</span>
        </button>

        <div className="relative min-w-0 flex-1">
          <div
            ref={railRef}
            role="navigation"
            aria-label="Product categories"
            className="flex gap-2 overflow-x-auto scroll-smooth py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category) => {
              const isActive = category.id === activeId;
              return (
                <a
                  key={category.id}
                  href={`#${category.id}`}
                  data-category={category.id}
                  aria-current={isActive ? "true" : undefined}
                  className={`group inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-black transition ${
                    isActive
                      ? "border-ember-500 bg-ember-500 text-white shadow-[0_6px_20px_rgba(255,74,28,0.35)]"
                      : "border-white/15 bg-white/5 text-white/85 hover:border-gold-400 hover:text-gold-400"
                  }`}
                >
                  <CategoryIcon name={category.icon} className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">{category.label}</span>
                  <span
                    className={`whitespace-nowrap rounded-full px-1.5 text-[11px] font-bold leading-5 ${
                      isActive ? "bg-white/20 text-white" : "bg-white/10 text-white/60 group-hover:text-gold-400"
                    }`}
                  >
                    {category.badge}
                  </span>
                </a>
              );
            })}
            <a
              href="#sourcing-order"
              className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-dashed border-teal-400/60 px-3.5 text-sm font-black text-teal-400 transition hover:border-gold-400 hover:text-gold-400"
            >
              <ClipboardList aria-hidden="true" className="h-4 w-4" />
              <span className="whitespace-nowrap">Something else? Request it</span>
            </a>
          </div>

          <div
            className={`pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-navy-950 to-transparent transition-opacity ${
              canLeft ? "opacity-100" : "opacity-0"
            }`}
          />
          <div
            className={`pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-navy-950 via-navy-950/80 to-transparent transition-opacity ${
              canRight ? "opacity-100" : "opacity-0"
            }`}
          />
          <button
            type="button"
            aria-label="Scroll categories left"
            tabIndex={canLeft ? 0 : -1}
            onClick={() => nudge(-1)}
            className={`absolute left-0 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-navy-950 shadow-lg transition hover:bg-gold-400 sm:flex ${
              canLeft ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Scroll categories right"
            tabIndex={canRight ? 0 : -1}
            onClick={() => nudge(1)}
            className={`absolute right-0 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-navy-950 shadow-lg transition hover:bg-gold-400 ${
              canRight ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <ChevronRight aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isPanelOpen ? (
        <div
          id="all-products-panel"
          className="menu-in absolute inset-x-0 top-full max-h-[calc(100vh-8rem)] overflow-y-auto border-t border-white/10 bg-navy-950 text-white shadow-[0_30px_60px_rgba(3,20,38,0.45)]"
        >
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <p className="text-sm font-black uppercase tracking-wide text-gold-400">
                {categories.length} categories · {totalModels}+ models in stock
              </p>
              <button
                type="button"
                onClick={closePanel}
                className="text-sm font-black text-white/60 transition hover:text-gold-400"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
              {categories.map((category) => (
                <a
                  key={category.id}
                  href={`#${category.id}`}
                  onClick={closePanel}
                  className="group rounded-lg border border-white/10 bg-white/5 p-3 transition hover:border-gold-400 hover:bg-white/10 sm:p-4"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-teal-400 group-hover:bg-gold-400 group-hover:text-navy-950">
                      <CategoryIcon name={category.icon} className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-black leading-tight sm:text-base">{category.label}</span>
                      <span className="block text-xs font-bold text-white/55">{category.meta}</span>
                    </span>
                  </div>
                  <ul className="mt-3 hidden gap-1 text-xs font-semibold text-white/70 sm:grid">
                    {category.highlights.map((item) => (
                      <li className="truncate" key={item}>
                        {item}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-black text-gold-400">
                    View all
                    <ChevronRight aria-hidden="true" className="h-3 w-3" />
                  </span>
                </a>
              ))}
              <a
                href="#sourcing-order"
                onClick={closePanel}
                className="flex flex-col justify-between rounded-lg border border-dashed border-teal-400/50 p-3 transition hover:border-gold-400 sm:p-4"
              >
                <span>
                  <span className="block font-black text-teal-400">Don&apos;t see your product?</span>
                  <span className="mt-1 hidden text-xs font-semibold leading-5 text-white/70 sm:block">
                    Electronics, fashion, home goods and more. Tell us what you need and we&apos;ll source it from China.
                  </span>
                </span>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-black text-gold-400">
                  Place a sourcing order
                  <ChevronRight aria-hidden="true" className="h-3 w-3" />
                </span>
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
