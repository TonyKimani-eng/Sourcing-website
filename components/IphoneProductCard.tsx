"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useCart } from "@/components/Auth";
import { assetPath } from "@/data/paths";

type StorageOption = {
  storage: string;
  price: number;
};

type IphoneProductCardProps = {
  product: {
    name: string;
    brand: string;
    image?: string;
    storageOptions: StorageOption[];
    colorOptions?: string[];
  };
  /** "model" shows a phone-model dropdown instead of storage buttons. */
  optionType?: "storage" | "model";
};

function formatKes(price: number) {
  return `KSh ${Math.round(price).toLocaleString("en-KE")}`;
}

function formatStorage(storage: string) {
  const normalized = storage.toUpperCase();
  return /GB|TB|MM|\//.test(normalized) ? normalized : normalized.endsWith("T") ? normalized : `${normalized}GB`;
}

function ProductPhoto({ src, alt, name }: { src?: string; alt: string; name: string }) {
  return (
    <div className="relative h-56 overflow-hidden bg-slate-100">
      {src ? (
        <>
          <Image
            src={assetPath(src)}
            alt={alt}
            fill
            sizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/25 via-transparent to-transparent" />
        </>
      ) : (
        <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,rgba(17,169,157,0.18),transparent_60%),linear-gradient(160deg,#0a2d55,#031426)] px-6 text-center text-white">
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold-400/10" />
          <div className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-ember-500/10" />
          <span className="relative flex h-20 w-12 items-center justify-center rounded-[14px] border-2 border-white/30 bg-white/5 shadow-[inset_0_0_0_3px_rgba(255,255,255,0.04)]">
            <span className="absolute top-1.5 h-1 w-4 rounded-full bg-white/30" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gold-400">TK</span>
          </span>
          <span className="relative mt-4 line-clamp-2 text-base font-black leading-tight">{name}</span>
          <span className="relative mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white/55">Photo on request</span>
        </div>
      )}
    </div>
  );
}

export function IphoneProductCard({ product, optionType = "storage" }: IphoneProductCardProps) {
  const { addItem } = useCart();
  const isModelChoice = optionType === "model";
  const optionLabel = (option: StorageOption) => (isModelChoice ? option.storage : formatStorage(option.storage));
  const [selectedStorage, setSelectedStorage] = useState(product.storageOptions[0]?.storage ?? "");
  const [selectedColor, setSelectedColor] = useState(product.colorOptions?.[0] ?? "");
  const [showColorOptions, setShowColorOptions] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return undefined;
    const timer = window.setTimeout(() => setJustAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const selectedOption = useMemo(
    () =>
      product.storageOptions.find((option) => option.storage === selectedStorage) ??
      product.storageOptions[0],
    [product.storageOptions, selectedStorage]
  );

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-ember-500/30 hover:shadow-[0_24px_60px_rgba(3,20,38,0.14)]">
      <ProductPhoto src={product.image} alt={`${product.name} product photo`} name={product.name} />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-black uppercase text-teal-600">{product.brand}</p>
        <h3 className="mt-2 min-h-14 text-xl font-black leading-tight text-navy-950">
          {product.name}
        </h3>
        <p className="mt-3 text-2xl font-black leading-tight text-ember-500">
          {selectedOption ? formatKes(selectedOption.price) : "Ask for price"}
        </p>
        {isModelChoice ? (
          <label className="mt-4 block">
            <span className="text-xs font-black uppercase text-slate-400">Your phone model</span>
            <select
              value={selectedOption?.storage ?? ""}
              onChange={(event) => setSelectedStorage(event.target.value)}
              className="mt-2 h-10 w-full rounded-full border border-slate-200 bg-[#f8fbff] px-3 text-sm font-black text-navy-950 outline-none transition focus:border-ember-500"
            >
              {product.storageOptions.map((option) => (
                <option value={option.storage} key={option.storage}>
                  {option.storage}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <div className="mt-4">
            <p className="text-xs font-black uppercase text-slate-400">Storage</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.storageOptions.map((option) => {
                const isSelected = option.storage === selectedOption?.storage;

                return (
                  <button
                    type="button"
                    className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm font-black transition ${
                      isSelected
                        ? "border-ember-500 bg-ember-500 text-white"
                        : "border-slate-200 bg-[#f8fbff] text-navy-950 hover:border-ember-500"
                    }`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedStorage(option.storage);
                      setShowColorOptions(Boolean(product.colorOptions?.length));
                    }}
                    key={option.storage}
                  >
                    {optionLabel(option)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {product.colorOptions?.length ? (
          <div className="mt-3">
            <button
              type="button"
              className="inline-flex min-h-8 items-center rounded-full border border-slate-200 bg-[#f8fbff] px-3 text-xs font-black text-navy-950 transition hover:border-teal-600"
              onClick={() => setShowColorOptions((isOpen) => !isOpen)}
            >
              Color: {selectedColor}
            </button>
            {showColorOptions ? (
              <div className="mt-2 flex flex-wrap gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2">
              {product.colorOptions.map((color) => {
                const isSelected = color === selectedColor;

                return (
                  <button
                    type="button"
                    className={`inline-flex min-h-9 items-center rounded-full border px-3 text-xs font-black transition ${
                      isSelected
                        ? "border-teal-600 bg-teal-600 text-white"
                        : "border-slate-200 bg-[#f8fbff] text-navy-950 hover:border-teal-600"
                    }`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedColor(color);
                      setShowColorOptions(false);
                    }}
                    key={color}
                  >
                    {color}
                  </button>
                );
              })}
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="mt-4">
          <p className="text-xs font-black uppercase text-slate-400">Quantity</p>
          <div className="mt-2 inline-flex overflow-hidden rounded-full border border-slate-200 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              className="inline-flex h-9 w-9 items-center justify-center text-lg font-black text-navy-950 transition hover:bg-slate-100"
            >
              -
            </button>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
              className="h-9 w-14 border-x border-slate-200 text-center text-sm font-black text-navy-950 outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((current) => current + 1)}
              className="inline-flex h-9 w-9 items-center justify-center text-lg font-black text-navy-950 transition hover:bg-slate-100"
            >
              +
            </button>
          </div>
        </div>
        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => {
              if (!selectedOption) {
                return;
              }

              addItem({
                productName: product.name,
                storage: optionLabel(selectedOption),
                color: selectedColor,
                unitPrice: selectedOption.price,
                quantity
              });
              setJustAdded(true);
            }}
            className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-black text-white transition active:scale-[0.98] ${
              justAdded ? "bg-teal-600" : "bg-navy-950 hover:bg-ember-500"
            }`}
          >
            {justAdded ? "✓ Added to cart" : "Add to cart"}
          </button>
        </div>
      </div>
    </article>
  );
}
