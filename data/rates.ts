/**
 * Single source of truth for Teekay's public rates.
 * Change a number here and every page (hero stats, pricing cards,
 * CBM guide, cost analyzer and sourcing form) updates together.
 */
export const rates = {
  airUsdPerKg: 13,
  seaKesPerCbm: 70_000,
  sourcingFeeKes: 5_000,
  airDays: "7-10 days",
  seaDays: "35-40 days"
} as const;

export function formatKesShort(value: number) {
  return value >= 1000 && value % 1000 === 0 ? `${value / 1000}k KES` : `KES ${value.toLocaleString("en-KE")}`;
}

export function formatKesFull(value: number) {
  return `KES ${Math.round(value).toLocaleString("en-KE")}`;
}
