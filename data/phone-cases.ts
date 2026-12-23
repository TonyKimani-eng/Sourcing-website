export const phoneCaseStyles = ["Glam & Glitter", "Floral", "Cute", "Animal Print", "Leather & Wallet", "Statement"] as const;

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

/** Every size in each iPhone series. The 18 series only has Pro models so far. */
const iphones = (...series: number[]) =>
  series.flatMap((n) => [`iPhone ${n} Pro Max`, `iPhone ${n} Pro`, ...(n < 18 ? [`iPhone ${n}`] : [])]);

const galaxy = (...models: string[]) => models.map((model) => `Galaxy ${model}`);

const image = (file: string) => `/catalog/cases/${file}.jpg`;

/** In "Featured" order. */
const phoneCases: PhoneCase[] = [
  { name: "Butterfly Crystal Handbag Case", brand: "iPhone", style: "Glam & Glitter", rmb: 14.6, image: image("iphone-butterfly-crystal-handbag"), models: iphones(17, 16, 15, 14) },
  { name: "Crystal Garden Bow Case", brand: "Samsung", style: "Glam & Glitter", rmb: 14.5, image: image("samsung-crystal-garden-bow"), models: galaxy("S26 Ultra", "S25", "Note 20", "A15") },
  { name: "Seashell Butterfly Case", brand: "iPhone", style: "Glam & Glitter", rmb: 20.03, image: image("iphone-seashell-butterfly"), models: iphones(17, 16, 15) },
  { name: "Oil Painted Blossom Case", brand: "Samsung", style: "Floral", rmb: 12.45, image: image("samsung-oil-painted-blossom"), models: galaxy("S25 Ultra", "S23+") },
  { name: "Glitter Christmas Tree Charm Case", brand: "iPhone", style: "Statement", rmb: 14, image: image("iphone-glitter-christmas-tree-charm"), models: iphones(18, 17, 16) },
  { name: "Black Crystal Mirror Case", brand: "Samsung", style: "Glam & Glitter", rmb: 15, image: image("samsung-black-crystal-mirror"), models: galaxy("S26 Ultra", "S25", "Note 20", "A27") },
  { name: "3D Candy Heart Glow Case", brand: "iPhone", style: "Cute", rmb: 17.9, image: image("iphone-candy-heart"), models: iphones(15, 14, 13) },
  { name: "Rhinestone Butterfly Glitter Case", brand: "Samsung", style: "Glam & Glitter", rmb: 9.5, image: image("samsung-rhinestone-butterfly-glitter"), models: galaxy("S26", "S25 Ultra", "A26") },
  { name: "Pearl Pavé Case", brand: "iPhone", style: "Glam & Glitter", rmb: 15, image: image("iphone-pearl-pave"), models: iphones(18, 17) },
  { name: "Midnight Bouquet Glass Case", brand: "Samsung", style: "Floral", rmb: 4.8, image: image("samsung-midnight-bouquet-glass"), models: galaxy("S26", "S25+", "S24 Ultra", "S23") },
  { name: "Plaid Puppy Bow Case", brand: "iPhone", style: "Cute", rmb: 13.89, image: image("iphone-plaid-puppy"), models: iphones(18, 17, 16, 15) },
  { name: "Botanical Wallet Case with Strap", brand: "Samsung", style: "Leather & Wallet", rmb: 15, image: image("samsung-botanical-wallet-with-strap"), models: galaxy("S25 Ultra", "S24 FE", "A16") },
  { name: "Pearl Butterfly Shell Case", brand: "iPhone", style: "Glam & Glitter", rmb: 7.5, image: image("iphone-pearl-butterfly-shell"), models: iphones(17, 16, 15) },
  { name: "Quilted Diamond Glitter Case", brand: "Samsung", style: "Glam & Glitter", rmb: 10.5, image: image("samsung-quilted-diamond-glitter"), models: galaxy("S26 Ultra", "S24+") },
  { name: "Burgundy Leopard Luxe Case", brand: "iPhone", style: "Animal Print", rmb: 10.62, image: image("iphone-burgundy-leopard"), models: iphones(18, 17, 16, 15, 14) },
  { name: "Molten Pleat Plated Case", brand: "Samsung", style: "Statement", rmb: 9.8, image: image("samsung-molten-pleat-plated"), models: galaxy("S25 Ultra", "S24+", "S23") },
  { name: "Crocodile Texture Leather Case", brand: "iPhone", style: "Leather & Wallet", rmb: 11, image: image("iphone-crocodile-texture-leather"), models: iphones(18, 17) },
  { name: "Crocodile Leather Stand Case", brand: "Samsung", style: "Leather & Wallet", rmb: 32, image: image("samsung-crocodile-leather-stand"), models: galaxy("S25 Ultra", "S24", "S23 Ultra") },
  { name: "Crystal Tulip Rhinestone Case", brand: "iPhone", style: "Glam & Glitter", rmb: 16.69, image: image("iphone-crystal-tulip"), models: iphones(16, 15, 14, 13) },
  { name: "3D Pink Flower Stand Case", brand: "Samsung", style: "Cute", rmb: 13, image: image("samsung-3d-pink-flower-stand"), models: galaxy("S26+", "S25 Ultra") },
  { name: "Crystal Ribbon Bow Case", brand: "iPhone", style: "Cute", rmb: 11, image: image("iphone-crystal-ribbon-bow"), models: iphones(18, 17, 16, 15, 14) },
  { name: "Dark Orchid Glass Case", brand: "Samsung", style: "Floral", rmb: 6, image: image("samsung-dark-orchid-glass"), models: galaxy("S26", "S25+", "S21") },
  { name: "Painted Flower Garden Case", brand: "iPhone", style: "Floral", rmb: 15.89, image: image("iphone-painted-flower"), models: iphones(15, 14) },
  { name: "Genuine Lychee Leather Case", brand: "Samsung", style: "Leather & Wallet", rmb: 30, image: image("samsung-genuine-lychee-leather"), models: galaxy("S26 Ultra", "S25 Ultra", "S24+") },
  { name: "Wavy Heart Stand Case", brand: "iPhone", style: "Cute", rmb: 19.6, image: image("iphone-wavy-heart-stand"), models: iphones(18, 17, 16, 15) },
  { name: "Starlight Rhinestone Case", brand: "Samsung", style: "Glam & Glitter", rmb: 12, image: image("samsung-starlight-rhinestone"), models: galaxy("S26 Ultra", "S26", "S25 Ultra") },
  { name: "Golden Snake Plated Case", brand: "iPhone", style: "Animal Print", rmb: 14.02, image: image("iphone-golden-snake"), models: ["iPhone 17 Pro"] },
  { name: "Moonlight Kittens Case", brand: "Samsung", style: "Cute", rmb: 4.5, image: image("samsung-moonlight-kittens"), models: galaxy("S26 Ultra", "S25+", "S24", "A57", "A37") },
  { name: "Pearl Vanity Mirror Case", brand: "iPhone", style: "Glam & Glitter", rmb: 12.5, image: image("iphone-pearl-vanity-mirror"), models: iphones(17, 16, 15, 14, 13, 12, 11) },
  { name: "Black Serpent Case", brand: "Samsung", style: "Animal Print", rmb: 3.51, image: image("samsung-black-serpent"), models: galaxy("S25", "S24 Ultra", "S21") },
  { name: "Plated Leopard Print Case", brand: "iPhone", style: "Animal Print", rmb: 13.09, image: image("iphone-plated-leopard"), models: iphones(18, 17, 16, 15, 14, 13) },
  { name: "Metal Frame Magnetic Case", brand: "Samsung", style: "Statement", rmb: 40, image: image("samsung-metal-frame-magnetic"), models: galaxy("S26", "S25 Ultra", "S24+", "Note 20") },
  { name: "Woven Pearl Lattice Case", brand: "iPhone", style: "Statement", rmb: 9.5, image: image("iphone-woven-pearl-lattice"), models: iphones(17, 16, 15, 14, 13) },
  { name: "Cherry Blossom Night Case", brand: "Samsung", style: "Floral", rmb: 7, image: image("samsung-cherry-blossom-night"), models: galaxy("S26", "S25 Ultra", "S23", "A36", "A17", "A16", "A07") },
  { name: "Embossed Floral Zipper Wallet Case", brand: "iPhone", style: "Leather & Wallet", rmb: 28.38, image: image("iphone-zipper-wallet"), models: iphones(18, 17, 16, 15, 14, 13, 12) },
  { name: "Golden Crystal Bow Case", brand: "Samsung", style: "Glam & Glitter", rmb: 9.99, image: image("samsung-golden-crystal-bow"), models: galaxy("S26", "S25 Ultra", "A56", "A16") },
  { name: "Blue Rose Crystal Case with Strap", brand: "iPhone", style: "Glam & Glitter", rmb: 11.99, image: image("iphone-blue-rose-crystal-with-strap"), models: iphones(17, 16) },
  { name: "Supercar Plated Leather Case", brand: "Samsung", style: "Statement", rmb: 25, image: image("samsung-supercar-plated-leather"), models: galaxy("S25 Ultra", "S25+", "S25") },
  { name: "Marble Case with Wrist Chain", brand: "iPhone", style: "Statement", rmb: 8.95, image: image("iphone-marble-chain"), models: [...iphones(14, 13, 12), "iPhone XS"] },
  { name: "Golden Magnolia Marble Case", brand: "Samsung", style: "Floral", rmb: 4.5, image: image("samsung-golden-magnolia-marble"), models: galaxy("S26+", "S25 Ultra", "S24", "A16") },
  { name: "Metallic Pearl Mosaic Case", brand: "iPhone", style: "Glam & Glitter", rmb: 15, image: image("iphone-metallic-pearl-mosaic"), models: iphones(18, 17, 16) },
  { name: "Wristband Stand Case", brand: "Samsung", style: "Statement", rmb: 18, image: image("samsung-wristband-stand"), models: galaxy("S25 Ultra") },
  { name: "Glitter Magnetic Case", brand: "iPhone", style: "Glam & Glitter", rmb: 18.56, image: image("iphone-glitter-magnetic"), models: [...iphones(18, 17, 16, 15, 14, 13), "iPhone Air"] },
  { name: "Plated Aura Magnetic Case", brand: "Samsung", style: "Statement", rmb: 10, image: image("samsung-plated-aura-magnetic"), models: galaxy("S26 Ultra", "S26", "S25 Ultra") },
  { name: "Tweed Card Holder Case", brand: "iPhone", style: "Statement", rmb: 13, image: image("iphone-tweed-card-holder"), models: iphones(18, 17, 16, 15, 14) },
  { name: "Silver Bow Ripple Case", brand: "Samsung", style: "Cute", rmb: 5.8, image: image("samsung-silver-bow-ripple"), models: galaxy("S25 Ultra", "S24+") },
  { name: "Love Mirror Diamond Case", brand: "iPhone", style: "Glam & Glitter", rmb: 12.02, image: image("iphone-love-mirror"), models: iphones(16, 15, 14, 13, 12, 11) },
  { name: "360 Ring Leather Stand Case", brand: "Samsung", style: "Leather & Wallet", rmb: 40, image: image("samsung-360-ring-leather-stand"), models: galaxy("S26 Ultra", "S25", "S24+") },
  { name: "Sunset Glass Case", brand: "iPhone", style: "Statement", rmb: 11, image: image("iphone-sunset-glass"), models: iphones(17, 16, 15, 14, 13) },
  { name: "Glitter Magnetic Ring Stand Case", brand: "Samsung", style: "Glam & Glitter", rmb: 8, image: image("samsung-glitter-magnetic-ring-stand"), models: galaxy("S25 Ultra", "S24", "A56", "A16", "A07") },
  { name: "Rose Rhinestone Case", brand: "iPhone", style: "Glam & Glitter", rmb: 10.22, image: image("iphone-rose-rhinestone"), models: iphones(18, 17, 16, 15, 14) },
  { name: "Carbon Weave Magnetic Case", brand: "Samsung", style: "Statement", rmb: 18, image: image("samsung-carbon-weave-magnetic"), models: galaxy("S26 Ultra", "S25 Ultra", "S23 Ultra") },
  { name: "3D Flower Crystal Case with Pearl Strap", brand: "iPhone", style: "Glam & Glitter", rmb: 15.9, image: image("iphone-3d-flower-crystal-with-pearl-strap"), models: iphones(18, 17, 16, 15) },
  { name: "Folk Flower Glass Case", brand: "Samsung", style: "Floral", rmb: 6.5, image: image("samsung-folk-flower-glass"), models: galaxy("S26", "S25 Ultra", "S23", "A70", "A16") },
  { name: "Ditsy Blue Floral Matte Case", brand: "iPhone", style: "Floral", rmb: 12.02, image: image("iphone-blue-floral"), models: iphones(17, 16, 15, 14, 13) },
  { name: "Butterfly Wing Wallet Case", brand: "Samsung", style: "Leather & Wallet", rmb: 12, image: image("samsung-butterfly-wing-wallet"), models: galaxy("S25 Ultra", "S24", "M35", "A16") },
  { name: "Queen Bow Mirror Case", brand: "iPhone", style: "Cute", rmb: 9.7, image: image("iphone-queen-bow-mirror"), models: iphones(18, 17) },
  { name: "Ditsy Floral Magnetic Card Case", brand: "Samsung", style: "Floral", rmb: 19, image: image("samsung-ditsy-floral-magnetic-card"), models: galaxy("S26", "S25 Ultra", "A17") },
  { name: "Pink Bow & Hearts Case", brand: "iPhone", style: "Cute", rmb: 6.61, image: image("iphone-pink-bow-hearts"), models: iphones(17, 16, 15, 14, 13) },
  { name: "Mulberry Leather Hidden Stand Case", brand: "Samsung", style: "Leather & Wallet", rmb: 18.3, image: image("samsung-mulberry-leather-hidden-stand"), models: galaxy("S26 Ultra", "S25 Edge") },
  { name: "Spinning Record Stand Case", brand: "iPhone", style: "Statement", rmb: 7.48, image: image("iphone-spinning-record-stand"), models: iphones(17, 16) },
  { name: "Butterfly Silhouette Case", brand: "Samsung", style: "Statement", rmb: 5, image: image("samsung-butterfly-silhouette"), models: galaxy("S26 Ultra", "S25", "S24", "A72", "A16") },
  { name: "Bow Bunny Double-Layer Case", brand: "iPhone", style: "Cute", rmb: 13.16, image: image("iphone-bow-bunny"), models: iphones(15, 14, 13) },
  { name: "Mermaid Pearl Clear Case", brand: "Samsung", style: "Glam & Glitter", rmb: 6, image: image("samsung-mermaid-pearl-clear"), models: galaxy("S25 Ultra", "S24", "S23") },
  { name: "Lace Pearl Diamond Case", brand: "iPhone", style: "Glam & Glitter", rmb: 12, image: image("iphone-lace-pearl-diamond"), models: iphones(17, 16, 15, 14, 13) },
  { name: "Embossed Butterfly Vine Wallet Case", brand: "Samsung", style: "Leather & Wallet", rmb: 11, image: image("samsung-embossed-butterfly-vine-wallet"), models: galaxy("S26 Ultra", "S25", "A37", "A17") },
  { name: "Holographic Leopard & Hearts Case", brand: "iPhone", style: "Animal Print", rmb: 13.02, image: image("iphone-holographic-leopard"), models: iphones(13, 12, 11) },
  { name: "Cotton Candy Gradient Case", brand: "Samsung", style: "Statement", rmb: 6, image: image("samsung-cotton-candy-gradient"), models: galaxy("S26 Ultra", "S25 Ultra", "S24") },
  { name: "Pearl Love Mirror Case", brand: "iPhone", style: "Glam & Glitter", rmb: 12, image: image("iphone-pearl-love-mirror"), models: iphones(18, 17) },
  { name: "Diamond Halo Magnetic Case", brand: "Samsung", style: "Glam & Glitter", rmb: 8.5, image: image("samsung-diamond-halo-magnetic"), models: galaxy("S26 Ultra", "S25", "S24") },
  { name: "Glitter Case with Mirror Stand", brand: "iPhone", style: "Glam & Glitter", rmb: 11.22, image: image("iphone-mirror-stand"), models: iphones(18, 17, 16) },
  { name: "Embossed Heart Cat Wallet Case", brand: "Samsung", style: "Leather & Wallet", rmb: 12, image: image("samsung-embossed-heart-cat-wallet"), models: galaxy("S25 Ultra", "A17") },
  { name: "Pony Charm Shell Case", brand: "iPhone", style: "Cute", rmb: 11.5, image: image("iphone-pony-charm-shell"), models: iphones(17, 16, 15) },
  { name: "Gold Vein Marble Case", brand: "Samsung", style: "Statement", rmb: 5, image: image("samsung-gold-vein-marble"), models: galaxy("S25 Ultra", "S24", "A72", "A16") },
  { name: "Mirror Case with Satin Wrist Strap", brand: "iPhone", style: "Statement", rmb: 14.76, image: image("iphone-satin-strap"), models: iphones(16, 15, 14, 13, 12, 11) },
  { name: "Rhinestone Mirror Stand Case", brand: "Samsung", style: "Glam & Glitter", rmb: 10.5, image: image("samsung-rhinestone-mirror-stand"), models: galaxy("S26 Ultra", "S25", "S24", "A55") },
  { name: "Burgundy Vanity Stand Case", brand: "iPhone", style: "Glam & Glitter", rmb: 13, image: image("iphone-burgundy-vanity-stand"), models: iphones(18, 17) },
  { name: "Stitched Vintage Leather Case", brand: "Samsung", style: "Leather & Wallet", rmb: 14.4, image: image("samsung-stitched-vintage-leather"), models: galaxy("S25 Ultra", "S24 Ultra", "S23 Ultra", "S22 Ultra") },
  { name: "Embossed Rose Silicone Case", brand: "iPhone", style: "Floral", rmb: 7.48, image: image("iphone-embossed-rose"), models: iphones(16, 15, 14, 13) },
  { name: "Pink Daisy Smile Case", brand: "Samsung", style: "Floral", rmb: 3.7, image: image("samsung-pink-daisy-smile"), models: galaxy("S25", "S24 Ultra", "S23", "Note 20", "A56", "A55") },
  { name: "Smoky Crystal Flower Case", brand: "iPhone", style: "Floral", rmb: 6.2, image: image("iphone-smoky-crystal-flower"), models: iphones(17, 16, 15, 14) },
  { name: "Embossed Vine Wallet Case with Strap", brand: "Samsung", style: "Leather & Wallet", rmb: 12, image: image("samsung-embossed-vine-wallet-with-strap"), models: galaxy("S25", "S24 Ultra", "S24 FE", "A56") },
  { name: "Embroidered Cat Leather Case", brand: "iPhone", style: "Cute", rmb: 12.96, image: image("iphone-embroidered-cat"), models: iphones(17, 16, 15, 14, 13, 12, 11) },
  { name: "Midnight Sparkle Case", brand: "Samsung", style: "Glam & Glitter", rmb: 7.99, image: image("samsung-midnight-sparkle"), models: galaxy("S25 Ultra", "A57", "A37") },
  { name: "Black Quilted Diamond Case", brand: "iPhone", style: "Glam & Glitter", rmb: 11.5, image: image("iphone-black-quilted-diamond"), models: iphones(17, 16, 15, 14) },
  { name: "Camel Leather Magnetic Case", brand: "Samsung", style: "Leather & Wallet", rmb: 10, image: image("samsung-camel-leather-magnetic"), models: galaxy("S25 Ultra", "S24+", "S23") },
  { name: "Peeking Cat Leather Case", brand: "iPhone", style: "Cute", rmb: 14.09, image: image("iphone-peeking-cat"), models: ["iPhone 16 Pro Max", "iPhone 16"] },
  { name: "Tan Leather Deer Case", brand: "Samsung", style: "Leather & Wallet", rmb: 6.8, image: image("samsung-tan-leather-deer"), models: galaxy("S26 Ultra", "S25", "A56", "A34", "A18") },
  { name: "Jade Aura Case", brand: "iPhone", style: "Statement", rmb: 9.5, image: image("iphone-jade-aura"), models: iphones(17, 16, 15) },
  { name: "Confetti Glitter Case", brand: "Samsung", style: "Glam & Glitter", rmb: 5, image: image("samsung-confetti-glitter"), models: galaxy("S25 Ultra", "S24", "S23 FE", "A16", "A14") },
  { name: "Pearl & Crystal Couture Case", brand: "iPhone", style: "Glam & Glitter", rmb: 17, image: image("iphone-pearl-crystal-couture"), models: iphones(18, 17, 16, 15, 14) },
  { name: "Butterfly Trio Plated Case", brand: "Samsung", style: "Glam & Glitter", rmb: 10, image: image("samsung-butterfly-trio-plated"), models: galaxy("S26 Ultra", "S25", "A26") },
  { name: "Heart Mirror Glitter Case", brand: "iPhone", style: "Glam & Glitter", rmb: 10.5, image: image("iphone-heart-mirror-glitter"), models: iphones(17, 16, 14, 13, 12) },
  { name: "Pearl Rose Crystal Case", brand: "iPhone", style: "Glam & Glitter", rmb: 11.5, image: image("iphone-pearl-rose-crystal"), models: iphones(17, 16, 13) },
  { name: "Sky Blue Leopard Case", brand: "iPhone", style: "Animal Print", rmb: 5.8, image: image("iphone-sky-blue-leopard"), models: iphones(18, 17, 16, 15, 14, 13) },
  { name: "Crystal Compact Mirror Case", brand: "iPhone", style: "Glam & Glitter", rmb: 13, image: image("iphone-crystal-compact-mirror"), models: iphones(17, 16, 15, 14, 13) },
  { name: "Strawberry Mocha Case", brand: "iPhone", style: "Statement", rmb: 7.6, image: image("iphone-strawberry-mocha"), models: iphones(17, 16, 15) },
  { name: "Rainbow Aura Gradient Case", brand: "iPhone", style: "Statement", rmb: 8, image: image("iphone-rainbow-aura-gradient"), models: iphones(17) },
  { name: "Mecha Magnetic Stand Case", brand: "iPhone", style: "Statement", rmb: 9.5, image: image("iphone-mecha-magnetic-stand"), models: iphones(18, 17) },
  { name: "Polka Dot Bow Case", brand: "iPhone", style: "Cute", rmb: 4, image: image("iphone-polka-dot-bow"), models: [...iphones(17, 16, 13, 12), "iPhone XS"] }
];

export const phoneCaseListings: PhoneCaseListing[] = phoneCases.map(({ rmb, ...item }) => ({
  ...item,
  price: phoneCasePriceKes(rmb)
}));
