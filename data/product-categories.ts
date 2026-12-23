import { catalogSections } from "@/data/catalog";
import { phoneCaseSections } from "@/data/phone-cases";
import { siteContent } from "@/data/site";

export type CategoryIcon = "phone" | "watch" | "case" | "shirt" | "cap";

export type ProductCategory = {
  /** Matches the section id on the products page. */
  id: string;
  label: string;
  /** e.g. "29 models" or "Custom orders" */
  meta: string;
  /** e.g. "29" or "Custom" */
  badge: string;
  icon: CategoryIcon;
  highlights: string[];
};

const iconFor: Record<string, CategoryIcon> = {
  samsung: "phone",
  "google-pixel": "phone",
  "xiaomi-redmi": "phone",
  watches: "watch"
};

const shortLabel: Record<string, string> = {
  samsung: "Samsung Galaxy",
  "google-pixel": "Google Pixel",
  "xiaomi-redmi": "Xiaomi & Redmi",
  watches: "Smartwatches"
};

const models = (count: number) => `${count} model${count === 1 ? "" : "s"}`;

export function productCategories(): ProductCategory[] {
  const { iphoneProducts, categories } = siteContent.products;
  const extras = categories.filter((item) => item.title !== "iPhones" && item.title !== "Watches");

  return [
    {
      id: "iphones",
      label: "iPhones",
      meta: models(iphoneProducts.length),
      badge: String(iphoneProducts.length),
      icon: "phone",
      highlights: [...iphoneProducts]
        .reverse()
        .slice(0, 4)
        .map((product) => product.name.replace(/^Apple /, ""))
    },
    ...catalogSections.map((section) => ({
      id: section.id,
      label: shortLabel[section.id] ?? section.title,
      meta: models(section.products.length),
      badge: String(section.products.length),
      icon: iconFor[section.id] ?? (section.kind === "watch" ? "watch" : "phone"),
      highlights: section.products.slice(0, 4).map((product) => product.name)
    })),
    ...phoneCaseSections.map((section) => ({
      id: section.id,
      label: section.title,
      meta: `${section.cases.length} designs`,
      badge: String(section.cases.length),
      icon: "case" as CategoryIcon,
      highlights: section.cases.slice(0, 4).map((item) => item.name)
    })),
    ...extras.map((item) => ({
      id: item.title.toLowerCase().replaceAll(" ", "-"),
      label: item.title,
      meta: "Custom orders",
      badge: "Custom",
      icon: (item.title === "Caps" ? "cap" : "shirt") as CategoryIcon,
      highlights: [...item.items]
    }))
  ];
}

export function totalModelCount() {
  return (
    siteContent.products.iphoneProducts.length +
    catalogSections.reduce((sum, section) => sum + section.products.length, 0)
  );
}
