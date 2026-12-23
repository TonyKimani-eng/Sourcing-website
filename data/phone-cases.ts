export const phoneCaseStyles = ["Glam & Glitter", "Floral", "Cute", "Animal Print", "Statement"] as const;

export type PhoneCaseStyle = (typeof phoneCaseStyles)[number];
export type PhoneCaseBrand = "iPhone" | "Samsung";

type PhoneCase = {
  name: string;
  brand: PhoneCaseBrand;
  style: PhoneCaseStyle;
  /** Supplier unit cost in RMB. Where the supplier quotes a range, this is the top of it. */
  rmb: number;
  image: string;
  models: string[];
};

/** What the page shows. Supplier cost stays out, so it never reaches the browser. */
export type PhoneCaseListing = Omit<PhoneCase, "rmb"> & { price: number };

const KES_PER_RMB = 20;
const CASE_MARGIN = 0.3;
const CASE_MIN_PROFIT_KES = 500;
const CASE_SHIPPING_KES = 500;

/**
 * Supplier cost + profit + KSh 500 shipping per case, rounded up to the next KSh 10.
 * Profit is 30% of the cost, but never less than KSh 500.
 */
function phoneCasePriceKes(rmb: number) {
  const cost = rmb * KES_PER_RMB;
  const profit = Math.max(CASE_MIN_PROFIT_KES, cost * CASE_MARGIN);
  return Math.ceil((cost + profit + CASE_SHIPPING_KES) / 10) * 10;
}

/** Newest first. The 18 series only has Pro models so far. */
const iphones = (newest: number, oldest: number): string[] => {
  const models: string[] = [];
  for (let series = newest; series >= oldest; series -= 1) {
    models.push(`iPhone ${series} Pro Max`, `iPhone ${series} Pro`);
    if (series < 18) models.push(`iPhone ${series}`);
  }
  return models;
};

const image = (file: string) => `/catalog/cases/${file}.jpg`;

const phoneCases: PhoneCase[] = [
  { name: "Seashell Butterfly Case", brand: "iPhone", style: "Glam & Glitter", rmb: 20.03, image: image("iphone-seashell-butterfly"), models: iphones(17, 15) },
  { name: "3D Candy Heart Glow Case", brand: "iPhone", style: "Cute", rmb: 17.9, image: image("iphone-candy-heart"), models: iphones(15, 13) },
  { name: "Plaid Puppy Bow Case", brand: "iPhone", style: "Cute", rmb: 13.89, image: image("iphone-plaid-puppy"), models: iphones(18, 15) },
  { name: "Burgundy Leopard Luxe Case", brand: "iPhone", style: "Animal Print", rmb: 10.62, image: image("iphone-burgundy-leopard"), models: iphones(18, 14) },
  { name: "Crystal Tulip Rhinestone Case", brand: "iPhone", style: "Glam & Glitter", rmb: 16.69, image: image("iphone-crystal-tulip"), models: iphones(16, 13) },
  { name: "Painted Flower Garden Case", brand: "iPhone", style: "Floral", rmb: 15.89, image: image("iphone-painted-flower"), models: iphones(15, 14) },
  { name: "Golden Snake Plated Case", brand: "iPhone", style: "Animal Print", rmb: 14.02, image: image("iphone-golden-snake"), models: ["iPhone 17 Pro"] },
  { name: "Plated Leopard Print Case", brand: "iPhone", style: "Animal Print", rmb: 13.09, image: image("iphone-plated-leopard"), models: iphones(18, 13) },
  { name: "Embossed Floral Zipper Wallet Case", brand: "iPhone", style: "Floral", rmb: 28.38, image: image("iphone-zipper-wallet"), models: iphones(18, 12) },
  { name: "Marble Case with Wrist Chain", brand: "iPhone", style: "Statement", rmb: 8.95, image: image("iphone-marble-chain"), models: [...iphones(14, 12), "iPhone XS"] },
  { name: "Glitter Magnetic Case", brand: "iPhone", style: "Glam & Glitter", rmb: 18.56, image: image("iphone-glitter-magnetic"), models: [...iphones(18, 13), "iPhone Air"] },
  { name: "Love Mirror Diamond Case", brand: "iPhone", style: "Glam & Glitter", rmb: 12.02, image: image("iphone-love-mirror"), models: iphones(16, 11) },
  { name: "Rose Rhinestone Case", brand: "iPhone", style: "Glam & Glitter", rmb: 10.22, image: image("iphone-rose-rhinestone"), models: iphones(18, 14) },
  { name: "Ditsy Blue Floral Matte Case", brand: "iPhone", style: "Floral", rmb: 12.02, image: image("iphone-blue-floral"), models: iphones(17, 13) },
  { name: "Pink Bow & Hearts Case", brand: "iPhone", style: "Cute", rmb: 6.61, image: image("iphone-pink-bow-hearts"), models: iphones(17, 13) },
  { name: "Black Bow Pearl Clear Case", brand: "iPhone", style: "Cute", rmb: 5.88, image: image("iphone-black-bow"), models: iphones(16, 11) },
  { name: "Bow Bunny Double-Layer Case", brand: "iPhone", style: "Cute", rmb: 13.16, image: image("iphone-bow-bunny"), models: iphones(15, 13) },
  { name: "Laser Pink Hearts Case", brand: "iPhone", style: "Cute", rmb: 3.81, image: image("iphone-laser-hearts"), models: [...iphones(15, 11), "iPhone XS Max", "iPhone XS", "iPhone XR", "iPhone X"] },
  { name: "Holographic Leopard & Hearts Case", brand: "iPhone", style: "Animal Print", rmb: 13.02, image: image("iphone-holographic-leopard"), models: iphones(13, 11) },
  { name: "Glitter Case with Mirror Stand", brand: "iPhone", style: "Glam & Glitter", rmb: 11.22, image: image("iphone-mirror-stand"), models: iphones(18, 16) },
  { name: "Mirror Case with Satin Wrist Strap", brand: "iPhone", style: "Statement", rmb: 14.76, image: image("iphone-satin-strap"), models: iphones(16, 11) },
  { name: "Embossed Rose Silicone Case", brand: "iPhone", style: "Floral", rmb: 7.48, image: image("iphone-embossed-rose"), models: iphones(16, 13) },
  { name: "Embroidered Cat Leather Case", brand: "iPhone", style: "Cute", rmb: 12.96, image: image("iphone-embroidered-cat"), models: iphones(17, 11) },
  { name: "Peeking Cat Leather Case", brand: "iPhone", style: "Cute", rmb: 14.09, image: image("iphone-peeking-cat"), models: ["iPhone 16 Pro Max", "iPhone 16"] },
  { name: "Rainbow Wave Case", brand: "iPhone", style: "Statement", rmb: 5.68, image: image("iphone-rainbow-wave"), models: iphones(17, 14) }
];

export const phoneCaseListings: PhoneCaseListing[] = phoneCases.map(({ rmb, ...item }) => ({
  ...item,
  price: phoneCasePriceKes(rmb)
}));
