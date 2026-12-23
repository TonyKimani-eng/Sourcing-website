"use client";

import { Check, ChevronDown, ShoppingBag, Smartphone } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/Auth";
import { assetPath } from "@/data/paths";
import type { PhoneCaseBrand, PhoneCaseListing, PhoneCaseStyle } from "@/data/phone-cases";

const PAGE_SIZE = 20;

type Sort = "featured" | "low" | "high";

const formatKes = (price: number) => `KSh ${price.toLocaleString("en-KE")}`;

const unique = <T,>(values: T[]) => Array.from(new Set(values));

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-black transition ${
        active
          ? "border-navy-950 bg-navy-950 text-white"
          : "border-slate-200 bg-white text-navy-950 hover:border-teal-500 hover:text-teal-600"
      }`}
    >
      {children}
    </button>
  );
}

function PhoneCaseCard({ listing, phoneModel }: { listing: PhoneCaseListing; phoneModel: string }) {
  const { addItem } = useCart();
  const [ownModel, setOwnModel] = useState(listing.models[0]);
  const [justAdded, setJustAdded] = useState(false);
  const model = phoneModel || ownModel;

  useEffect(() => {
    if (!justAdded) return undefined;
    const timer = window.setTimeout(() => setJustAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_24px_rgba(3,20,38,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(3,20,38,0.14)]">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Image
          src={assetPath(listing.image)}
          alt={`${listing.name} for ${listing.brand}`}
          fill
          sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="truncate text-[11px] font-bold text-teal-600 sm:text-xs">
          {listing.brand} · {listing.style}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-black leading-5 text-navy-950 sm:text-base sm:leading-5">
          {listing.name}
        </h3>
        <p className="mt-2 text-lg font-black leading-tight text-ember-500 sm:text-xl">{formatKes(listing.price)}</p>
        <div className="mt-auto pt-3">
          {phoneModel ? (
            <p className="flex h-9 items-center gap-1.5 text-xs font-bold text-slate-500">
              <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-600" />
              <span className="truncate">For {phoneModel}</span>
            </p>
          ) : (
            <span className="relative block">
              <select
                aria-label={`Phone model for ${listing.name}`}
                value={ownModel}
                onChange={(event) => setOwnModel(event.target.value)}
                className="h-9 w-full appearance-none truncate rounded-lg border border-slate-200 bg-[#f8fbff] pl-2.5 pr-7 text-xs font-bold text-navy-950 outline-none transition focus:border-teal-500 sm:text-sm"
              >
                {listing.models.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
            </span>
          )}
          <button
            type="button"
            aria-label={`Add ${listing.name} to cart`}
            onClick={() => {
              addItem({ productName: listing.name, storage: model, color: "", unitPrice: listing.price, quantity: 1 });
              setJustAdded(true);
            }}
            className={`mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-black text-white transition active:scale-[0.98] ${
              justAdded ? "bg-teal-600" : "bg-navy-950 hover:bg-ember-500"
            }`}
          >
            {justAdded ? (
              <Check aria-hidden="true" className="h-4 w-4" />
            ) : (
              <ShoppingBag aria-hidden="true" className="h-4 w-4" />
            )}
            {justAdded ? "Added" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function PhoneCaseShop({ listings }: { listings: PhoneCaseListing[] }) {
  const [phoneModel, setPhoneModel] = useState("");
  const [brand, setBrand] = useState<PhoneCaseBrand | "">("");
  const [style, setStyle] = useState<PhoneCaseStyle | "">("");
  const [sort, setSort] = useState<Sort>("featured");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const brands = useMemo(() => unique(listings.map((item) => item.brand)), [listings]);
  const styles = useMemo(() => unique(listings.map((item) => item.style)), [listings]);
  const modelsByBrand = useMemo(
    () =>
      brands.map((name) => ({
        brand: name,
        models: unique(listings.filter((item) => item.brand === name).flatMap((item) => item.models)).sort((a, b) =>
          b.localeCompare(a, "en", { numeric: true })
        )
      })),
    [brands, listings]
  );

  const results = useMemo(() => {
    const matches = listings.filter(
      (item) =>
        (!phoneModel || item.models.includes(phoneModel)) &&
        (!brand || item.brand === brand) &&
        (!style || item.style === style)
    );
    if (sort === "featured") return matches;
    return matches.sort((a, b) => (sort === "low" ? a.price - b.price : b.price - a.price));
  }, [brand, listings, phoneModel, sort, style]);

  const isFiltered = Boolean(phoneModel || brand || style);
  const restart = () => setVisible(PAGE_SIZE);
  const clear = () => {
    setPhoneModel("");
    setBrand("");
    setStyle("");
    restart();
  };

  return (
    <section id="phone-cases" className="scroll-mt-12 border-t border-slate-100 bg-white py-8 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_90%_10%,rgba(245,200,95,0.22),transparent_22rem),linear-gradient(135deg,#061f3d,#031426)] p-5 text-white sm:p-8 lg:grid-cols-[1fr_22rem] lg:items-center lg:gap-10">
          <div>
            <h2 className="text-3xl font-black leading-tight sm:text-4xl">Phone cases worth showing off</h2>
            <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-white/70 sm:text-base">
              {listings.length} designs from China suppliers, with shipping included in the price. We confirm the colour
              and fit with you before ordering.
            </p>
          </div>
          <label className="block">
            <span className="flex items-center gap-2 text-sm font-black text-gold-400">
              <Smartphone aria-hidden="true" className="h-4 w-4" />
              Which phone do you have?
            </span>
            <span className="relative mt-2 block">
              <select
                value={phoneModel}
                onChange={(event) => {
                  setPhoneModel(event.target.value);
                  setBrand("");
                  restart();
                }}
                className="h-12 w-full appearance-none rounded-xl bg-white pl-4 pr-10 text-base font-black text-navy-950 outline-none focus-visible:ring-4 focus-visible:ring-gold-400/50"
              >
                <option value="">Show cases for every phone</option>
                {modelsByBrand.map((group) => (
                  <optgroup label={group.brand} key={group.brand}>
                    {group.models.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-950"
              />
            </span>
          </label>
        </div>

        <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          <Chip active={!brand && !style} onClick={() => { setBrand(""); setStyle(""); restart(); }}>
            All styles
          </Chip>
          {brands.length > 1 && !phoneModel
            ? brands.map((name) => (
                <Chip key={name} active={brand === name} onClick={() => { setBrand(brand === name ? "" : name); restart(); }}>
                  {name}
                </Chip>
              ))
            : null}
          {styles.map((name) => (
            <Chip key={name} active={style === name} onClick={() => { setStyle(style === name ? "" : name); restart(); }}>
              {name}
            </Chip>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p aria-live="polite" className="flex flex-wrap items-center gap-x-3 text-sm font-bold text-slate-500">
            <span>
              {results.length} {results.length === 1 ? "design" : "designs"}
              {phoneModel ? ` for ${phoneModel}` : ""}
            </span>
            {isFiltered ? (
              <button type="button" onClick={clear} className="font-black text-teal-600 underline underline-offset-4">
                Clear
              </button>
            ) : null}
          </p>
          <select
            aria-label="Sort phone cases"
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="h-10 rounded-lg bg-transparent text-right text-sm font-black text-navy-950 outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
          >
            <option value="featured">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>

        {results.length ? (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {results.slice(0, visible).map((listing) => (
              <PhoneCaseCard listing={listing} phoneModel={phoneModel} key={listing.name} />
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl bg-[#f8fbff] px-6 py-12 text-center">
            <p className="text-lg font-black text-navy-950">No {style || "matching"} cases for this phone yet</p>
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Try another style, or <a href="#sourcing-order" className="font-black text-teal-600 underline underline-offset-4">ask us to find one</a>.
            </p>
          </div>
        )}

        {results.length > visible ? (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setVisible((count) => count + PAGE_SIZE)}
              className="inline-flex min-h-12 items-center rounded-full border-2 border-navy-950 px-7 text-sm font-black text-navy-950 transition hover:bg-navy-950 hover:text-white"
            >
              Show more cases ({results.length - visible} left)
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
