import type { ReactNode } from "react";

export function IconBadge({
  children,
  className = ""
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 ring-1 ring-teal-100 [&>svg]:h-7 [&>svg]:w-7 ${className}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}
