"use client";

import { ArrowRight, MessageCircle } from "lucide-react";
import { routePath } from "@/data/paths";

export function HeroActions({ primary, secondary }: { primary: string; secondary: string }) {
  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <a
        href={`${routePath("/products")}#sourcing-order`}
        className="group inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-ember-500 px-7 text-base font-extrabold text-white shadow-[0_18px_40px_rgba(255,74,28,0.35)] transition hover:-translate-y-0.5 hover:bg-ember-600"
      >
        {primary}
        <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
      </a>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("teekay:open-chat"))}
        className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 text-base font-extrabold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20"
      >
        <MessageCircle className="h-5 w-5" />
        {secondary}
      </button>
    </div>
  );
}
