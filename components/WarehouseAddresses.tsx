import { MapPin, Phone, Store, Warehouse } from "lucide-react";
import { Container } from "@/components/Container";
import { CopyButton } from "@/components/CopyButton";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/data/site";

export function WarehouseAddresses() {
  return (
    <section id="warehouses" className="bg-white py-20 sm:py-28">
      <Container>
        <SectionHeader
          eyebrow="Warehouses and pick-up"
          title="Send cargo from China and collect in Nairobi"
          description="Use the sea or air warehouse details after confirming your shipment method, then collect arrived goods from our Nairobi pick-up point."
        />
        <div className="grid gap-5 lg:grid-cols-2">
          {siteContent.warehouses.map((warehouse) => (
            <article
              data-reveal
              className="min-w-0 rounded-2xl border border-gold-400/30 bg-[#fbfdff] p-6 shadow-soft sm:p-7"
              key={warehouse.title}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400/20 text-gold-600">
                  <Warehouse className="h-5 w-5" />
                </span>
                <p className="text-sm font-extrabold uppercase tracking-wide text-teal-600">{warehouse.title}</p>
              </div>
              <div className="mt-6 space-y-5 text-navy-950">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="flex items-center gap-2 text-sm font-bold text-slate-500">
                      <MapPin className="h-4 w-4" /> Address
                    </p>
                    <CopyButton text={warehouse.address} label="Copy address" />
                  </div>
                  <p className="mt-1 break-words text-base font-extrabold leading-7 sm:text-lg sm:leading-8">{warehouse.address}</p>
                </div>
                <div>
                  <p className="flex items-center gap-2 text-sm font-bold text-slate-500">
                    <Phone className="h-4 w-4" /> Contact
                  </p>
                  <p className="mt-1 break-words text-base font-extrabold leading-7 sm:text-lg sm:leading-8">{warehouse.contact}</p>
                </div>
              </div>
            </article>
          ))}
          <article
            data-reveal
            style={{ ["--reveal-delay" as string]: "100ms" }}
            className="relative min-w-0 overflow-hidden rounded-2xl border border-teal-500/30 bg-navy-950 p-6 text-white shadow-soft sm:p-7"
          >
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-teal-500/10" />
            <div className="relative flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-gold-400">
                <Store className="h-5 w-5" />
              </span>
              <p className="text-sm font-extrabold uppercase tracking-wide text-gold-400">{siteContent.kenyaPickup.title}</p>
            </div>
            <div className="relative mt-6 space-y-5">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-white/60">
                  <MapPin className="h-4 w-4" /> Pick-up address
                </p>
                <p className="mt-1 break-words text-base font-extrabold leading-7 sm:text-lg sm:leading-8">
                  {siteContent.kenyaPickup.address}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-white/60">
                  <Phone className="h-4 w-4" /> Contacts
                </p>
                <p className="mt-1 break-words text-base font-extrabold leading-7 sm:text-lg sm:leading-8">
                  {siteContent.kenyaPickup.contact}
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Imperial Chambers, Moi Avenue, Nairobi")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold-400 px-5 text-sm font-extrabold text-navy-950 transition hover:bg-white"
              >
                <MapPin className="h-4 w-4" /> Open in Google Maps
              </a>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}
