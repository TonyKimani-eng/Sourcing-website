import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AuthButtons, PurchaseLink } from "@/components/Auth";
import { Container } from "@/components/Container";
import { IphoneProductCard } from "@/components/IphoneProductCard";
import { CatalogSection } from "@/components/CatalogSection";
import { PhoneCaseSection } from "@/components/PhoneCaseSection";
import { CategoryBar } from "@/components/CategoryBar";
import { CategoryIcon } from "@/components/CategoryIcon";
import { SourcingOrderForm } from "@/components/SourcingOrderForm";
import { PhotoCredits } from "@/components/PhotoCredits";
import { catalogSections } from "@/data/catalog";
import { phoneCaseSections } from "@/data/phone-cases";
import { productCategories, totalModelCount } from "@/data/product-categories";
import { assetPath } from "@/data/paths";
import { siteContent } from "@/data/site";
import { CustomerChat } from "@/components/CustomerChat";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: `Products | ${siteContent.brand.name}`,
  description:
    "Shop refurbished iPhones, Samsung Galaxy, Google Pixel and Xiaomi phones, phone cases, smartwatches, t-shirts and caps sourced from trusted China suppliers."
};

export default function ProductsPage() {
  const { brand, products } = siteContent;
  const categories = productCategories();
  const totalModels = totalModelCount();

  return (
    <main className="min-h-screen bg-[#f8fbff] text-navy-950">
      <section className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/95 text-white shadow-soft backdrop-blur">
        <Container className="py-0">
          <header className="flex min-h-16 items-center justify-between gap-4">
            <Link href="/" className="flex min-w-0 items-center gap-3">
              <Image
                src={assetPath(brand.logo)}
                alt={`${brand.name} logo`}
                width={48}
                height={48}
                className="h-10 w-10 shrink-0 rounded-full bg-white object-contain"
                priority
              />
              <span className="min-w-0 text-sm font-black leading-tight sm:text-base">
                Teekay Products
              </span>
            </Link>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link href="/" className="hidden text-sm font-black text-white/70 transition hover:text-gold-400 sm:inline">
                Home
              </Link>
              <a
                href="#sourcing-order"
                className="hidden min-h-10 items-center rounded-full border border-white/15 px-4 text-sm font-black text-white/85 transition hover:border-gold-400 hover:text-gold-400 md:inline-flex"
              >
                Sourcing order
              </a>
              <AuthButtons compact />
            </div>
          </header>
        </Container>
        <CategoryBar categories={categories} totalModels={totalModels} />
      </section>

      <section className="relative overflow-hidden bg-navy-950 py-6 text-white sm:py-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(255,74,28,0.18),transparent_24rem),radial-gradient(circle_at_86%_30%,rgba(17,169,157,0.18),transparent_28rem)]" />
        <Container>
          <div className="relative max-w-4xl">
              <p className="inline-flex border-l-4 border-ember-500 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase leading-5 text-gold-400 sm:text-xs">
                {products.eyebrow}
              </p>
              <h1 className="mt-3 text-2xl font-black leading-tight sm:text-4xl">
                Supplier-backed product catalog
              </h1>
              <p className="mt-2 text-sm font-bold leading-6 text-white/70 sm:text-base">
                {categories.length} categories and {totalModels}+ models, from phones and smartwatches to apparel. Pick a
                category to jump straight to it.
              </p>
          </div>
          <div className="relative mt-5 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {categories.map((category) => (
              <a
                key={category.id}
                href={`#${category.id}`}
                className="group flex min-w-0 items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.06] p-2.5 transition hover:-translate-y-0.5 hover:border-gold-400 hover:bg-white/10 sm:gap-3 sm:p-3"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-teal-400 transition group-hover:bg-gold-400 group-hover:text-navy-950 sm:h-10 sm:w-10">
                  <CategoryIcon name={category.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[13px] font-black leading-tight sm:text-base">{category.label}</span>
                  <span className="block truncate text-xs font-semibold text-white/55">
                    {category.meta}
                    <span className="hidden sm:inline"> · {category.highlights[0]}</span>
                  </span>
                </span>
              </a>
            ))}
            <a
              href="#sourcing-order"
              className="group flex min-w-0 items-center gap-2.5 rounded-lg border border-dashed border-teal-400/50 p-2.5 transition hover:-translate-y-0.5 hover:border-gold-400 sm:gap-3 sm:p-3"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ember-500 text-lg font-black text-white sm:h-10 sm:w-10">
                +
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-black leading-tight text-teal-400 sm:text-base">Anything else</span>
                <span className="block truncate text-xs font-semibold text-white/55">Request any product</span>
              </span>
            </a>
          </div>
        </Container>
      </section>

      <section id="iphones" className="scroll-mt-12 bg-[#f8fbff] py-8 sm:py-12">
        <Container>
          <div className="mb-5 border-l-4 border-ember-500 pl-4">
            <div>
              <p className="text-sm font-black uppercase text-ember-500">iPhones</p>
              <h2 className="mt-1 text-2xl font-black text-navy-950 sm:text-3xl">
                Factory refurbished iPhones, 100% battery
              </h2>
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {products.iphoneProducts.map((product) => (
              <IphoneProductCard product={product} key={product.name} />
            ))}
          </div>
        </Container>
      </section>

      {catalogSections.map((section) => (
        <CatalogSection section={section} key={section.id} />
      ))}

      {phoneCaseSections.map((section) => (
        <PhoneCaseSection section={section} key={section.id} />
      ))}

      <section className="bg-white py-10 sm:py-14">
        <Container>
          <div className="mb-7 border-l-4 border-teal-500 pl-4">
            <p className="text-sm font-black uppercase text-teal-600">More categories</p>
            <h2 className="mt-1 text-2xl font-black text-navy-950 sm:text-3xl">
              Other supplier-ready products
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {products.categories.filter((product) => product.title !== "iPhones" && product.title !== "Watches").map((product) => (
              <article
                id={product.title.toLowerCase().replaceAll(" ", "-")}
                className="relative scroll-mt-12 overflow-hidden rounded-lg border border-slate-100 bg-[#fbfdff] p-6 shadow-soft transition hover:-translate-y-1 hover:border-teal-500/30"
                key={product.title}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 to-gold-400" />
                <p className="text-sm font-black uppercase text-teal-600">{product.tag}</p>
                <h2 className="mt-3 text-2xl font-black text-navy-950">{product.title}</h2>
                <p className="mt-3 leading-7 text-slate-600">{product.description}</p>
                <div className="mt-5 grid gap-2">
                  {product.items.map((item) => (
                    <div className="flex items-center gap-3" key={item}>
                      <span className="h-2.5 w-2.5 rounded-full bg-ember-500" />
                      <span className="text-sm font-bold text-navy-950">{item}</span>
                    </div>
                  ))}
                </div>
                <PurchaseLink
                  href="#online-chat"
                  inquiry={{
                    productName: product.title,
                    productCategory: product.title
                  }}
                  className="mt-6 inline-flex min-h-11 items-center rounded-full bg-ember-500 px-5 text-sm font-black text-white transition hover:bg-navy-950"
                >
                  Ask about {product.title}
                </PurchaseLink>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <SourcingOrderForm />
      <PhotoCredits />
      <Footer onHome={false} />
      <CustomerChat />
    </main>
  );
}
