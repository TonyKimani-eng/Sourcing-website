import { Shirt, Smartphone, SmartphoneNfc, Watch } from "lucide-react";
import type { CategoryIcon as CategoryIconName } from "@/data/product-categories";

function CapIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 15c0-5 3.6-9 8-9s8 4 8 9" />
      <path d="M3 15h18c0 1.7-2.2 3-5 3H8c-2.8 0-5-1.3-5-3Z" />
      <path d="M11 6V4.5" />
    </svg>
  );
}

export function CategoryIcon({ name, className = "h-4 w-4" }: { name: CategoryIconName; className?: string }) {
  if (name === "watch") return <Watch aria-hidden="true" className={className} />;
  if (name === "case") return <SmartphoneNfc aria-hidden="true" className={className} />;
  if (name === "shirt") return <Shirt aria-hidden="true" className={className} />;
  if (name === "cap") return <CapIcon className={className} />;
  return <Smartphone aria-hidden="true" className={className} />;
}
