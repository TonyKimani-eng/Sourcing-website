import { Container } from "@/components/Container";
import { catalogImageCredits } from "@/data/catalog-image-credits";
import { catalogProductImages } from "@/data/catalog-images";

const linkClass = "underline hover:text-teal-600";

export function PhotoCredits() {
  const credits = catalogImageCredits
    .filter((credit) => catalogProductImages[credit.product] === credit.file)
    .sort((a, b) => a.product.localeCompare(b.product));

  if (!credits.length) return null;

  return (
    <section className="border-t border-slate-100 bg-white py-6">
      <Container>
        <details>
          <summary className="cursor-pointer text-sm font-black text-slate-500 hover:text-teal-600">Photo credits</summary>
          <p className="mt-2 text-xs text-slate-500">
            Some product photos are from Wikimedia Commons and are used under the licences below.
          </p>
          <ul className="mt-3 grid gap-1 text-xs leading-5 text-slate-500 sm:grid-cols-2">
            {credits.map((credit) => (
              <li key={credit.product}>
                <span className="font-bold text-navy-950">{credit.product}</span>: photo by{" "}
                <a href={credit.pageUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {credit.author || "unknown author"}
                </a>
                ,{" "}
                {credit.licenceUrl ? (
                  <a href={credit.licenceUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {credit.licence}
                  </a>
                ) : (
                  credit.licence
                )}
              </li>
            ))}
          </ul>
        </details>
      </Container>
    </section>
  );
}
