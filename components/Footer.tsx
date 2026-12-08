import Image from "next/image";
import { Clock, MapPin, Phone } from "lucide-react";
import { navHref } from "@/data/nav";
import { WhatsAppIcon, whatsAppLink } from "@/components/WhatsAppIcon";
import { assetPath } from "@/data/paths";
import { formatKesShort, rates } from "@/data/rates";
import { siteContent } from "@/data/site";

export function Footer({ onHome = true }: { onHome?: boolean }) {
  const { brand, nav, kenyaPickup, meta } = siteContent;
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-navy-950 text-white">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ember-500 via-gold-400 to-teal-500" />
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 pb-10 pt-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1fr] lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <Image
              src={assetPath(brand.logo)}
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 rounded-full bg-white object-contain p-0.5"
            />
            <p className="text-lg font-extrabold leading-tight">{brand.name}</p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/65">{meta.description}</p>
          <a
            href={whatsAppLink(brand.phone, "Hi Teekay, I'd like help importing from China.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-extrabold text-white transition hover:-translate-y-0.5"
          >
            <WhatsAppIcon /> Chat on WhatsApp
          </a>
        </div>

        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-400">Explore</p>
          <ul className="mt-4 grid gap-2 text-sm">
            {nav.map((item) => (
              <li key={item}>
                <a href={navHref(item, onHome)} className="text-white/70 transition hover:text-gold-400">
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-400">Contact</p>
          <ul className="mt-4 grid gap-4 text-sm text-white/75">
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              <a href={`tel:${brand.phone}`} className="transition hover:text-gold-400">
                {brand.phone.replace(/^\+254(\d{3})(\d{3})(\d{3})$/, "+254 $1 $2 $3")}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              <span className="leading-6">{kenyaPickup.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
              <span className="leading-6">Pick-up: {kenyaPickup.contact}</span>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-gold-400">Rates at a glance</p>
          <dl className="mt-4 grid gap-3 text-sm">
            {[
              ["Air freight", `${rates.airUsdPerKg} USD / kg`, rates.airDays],
              ["Sea freight", `${formatKesShort(rates.seaKesPerCbm)} / CBM`, rates.seaDays],
              ["Sourcing fee", formatKesShort(rates.sourcingFeeKes), "per order"]
            ].map(([label, value, note]) => (
              <div key={label} className="flex items-center justify-between gap-4 rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
                <dt className="text-white/65">{label}</dt>
                <dd className="text-right">
                  <span className="block font-extrabold text-white">{value}</span>
                  <span className="flex items-center justify-end gap-1 text-[11px] text-white/50">
                    <Clock className="h-3 w-3" /> {note}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {year} {brand.name}. All rights reserved.</p>
          <p>China → Kenya · Air &amp; sea freight · Product sourcing</p>
        </div>
      </div>
    </footer>
  );
}
