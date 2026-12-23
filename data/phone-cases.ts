export type PhoneCase = {
  name: string;
  /** Supplier unit cost in RMB. Where the supplier quotes a range, this is the top of it. */
  rmb: number;
  image: string;
  models: string[];
};

export type PhoneCaseSection = {
  id: string;
  title: string;
  description: string;
  cases: PhoneCase[];
};

const KES_PER_RMB = 20;
const CASE_MARGIN = 0.3;
const CASE_MIN_PROFIT_KES = 500;
const CASE_SHIPPING_KES = 500;

/**
 * Supplier cost + profit + KSh 500 shipping per case, rounded up to the next KSh 10.
 * Profit is 30% of the cost, but never less than KSh 500.
 */
export function phoneCasePriceKes(rmb: number) {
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

const iphoneCases: PhoneCase[] = [
  { name: "Embossed Floral Zipper Wallet Case", rmb: 28.38, image: image("iphone-zipper-wallet"), models: iphones(18, 12) },
  { name: "3D Candy Heart Glow Case", rmb: 17.9, image: image("iphone-candy-heart"), models: iphones(15, 13) },
  { name: "Plaid Puppy Bow Case", rmb: 13.89, image: image("iphone-plaid-puppy"), models: iphones(18, 15) },
  { name: "Burgundy Leopard Luxe Case", rmb: 10.62, image: image("iphone-burgundy-leopard"), models: iphones(18, 14) },
  { name: "Crystal Tulip Rhinestone Case", rmb: 16.69, image: image("iphone-crystal-tulip"), models: iphones(16, 13) },
  { name: "Painted Flower Garden Case", rmb: 15.89, image: image("iphone-painted-flower"), models: iphones(15, 14) },
  { name: "Seashell Butterfly Case", rmb: 20.03, image: image("iphone-seashell-butterfly"), models: iphones(17, 15) },
  { name: "Golden Snake Plated Case", rmb: 14.02, image: image("iphone-golden-snake"), models: ["iPhone 17 Pro"] },
  { name: "Plated Leopard Print Case", rmb: 13.09, image: image("iphone-plated-leopard"), models: iphones(18, 13) },
  { name: "Marble Case with Wrist Chain", rmb: 8.95, image: image("iphone-marble-chain"), models: [...iphones(14, 12), "iPhone XS"] },
  { name: "Glitter Magnetic Case", rmb: 18.56, image: image("iphone-glitter-magnetic"), models: [...iphones(18, 13), "iPhone Air"] },
  { name: "Love Mirror Diamond Case", rmb: 12.02, image: image("iphone-love-mirror"), models: iphones(16, 11) },
  { name: "Rose Rhinestone Case", rmb: 10.22, image: image("iphone-rose-rhinestone"), models: iphones(18, 14) },
  { name: "Ditsy Blue Floral Matte Case", rmb: 12.02, image: image("iphone-blue-floral"), models: iphones(17, 13) },
  { name: "Pink Bow & Hearts Case", rmb: 6.61, image: image("iphone-pink-bow-hearts"), models: iphones(17, 13) },
  { name: "Black Bow Pearl Clear Case", rmb: 5.88, image: image("iphone-black-bow"), models: iphones(16, 11) },
  { name: "Bow Bunny Double-Layer Case", rmb: 13.16, image: image("iphone-bow-bunny"), models: iphones(15, 13) },
  { name: "Laser Pink Hearts Case", rmb: 3.81, image: image("iphone-laser-hearts"), models: [...iphones(15, 11), "iPhone XS Max", "iPhone XS", "iPhone XR", "iPhone X"] },
  { name: "Holographic Leopard & Hearts Case", rmb: 13.02, image: image("iphone-holographic-leopard"), models: iphones(13, 11) },
  { name: "Glitter Case with Mirror Stand", rmb: 11.22, image: image("iphone-mirror-stand"), models: iphones(18, 16) },
  { name: "Mirror Case with Satin Wrist Strap", rmb: 14.76, image: image("iphone-satin-strap"), models: iphones(16, 11) },
  { name: "Embossed Rose Silicone Case", rmb: 7.48, image: image("iphone-embossed-rose"), models: iphones(16, 13) },
  { name: "Embroidered Cat Leather Case", rmb: 12.96, image: image("iphone-embroidered-cat"), models: iphones(17, 11) },
  { name: "Peeking Cat Leather Case", rmb: 14.09, image: image("iphone-peeking-cat"), models: ["iPhone 16 Pro Max", "iPhone 16"] },
  { name: "Rainbow Wave Case", rmb: 5.68, image: image("iphone-rainbow-wave"), models: iphones(17, 14) }
];

export const phoneCaseSections: PhoneCaseSection[] = [
  {
    id: "iphone-cases",
    title: "iPhone Cases",
    description:
      "Stylish cases sourced from China suppliers. Prices include shipping. Choose your phone model, and we confirm the colour and fit with you before ordering.",
    cases: iphoneCases
  }
];
