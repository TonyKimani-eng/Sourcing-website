import { routePath } from "@/data/paths";

/** Link for a main-menu item, from the home page or from another page. */
export function navHref(item: string, onHome: boolean) {
  if (item === "Products") return routePath("/products");
  const anchor = `#${item.toLowerCase().replaceAll(" ", "-")}`;
  return onHome ? anchor : `${routePath("/")}${anchor}`;
}
