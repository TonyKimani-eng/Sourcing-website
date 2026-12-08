export function SectionHeader({
  eyebrow,
  title,
  description,
  inverse = false,
  align = "center"
}: {
  eyebrow: string;
  title: string;
  description?: string;
  inverse?: boolean;
  align?: "center" | "left";
}) {
  return (
    <div data-reveal className={`mb-12 max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p
        className={`inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] ${
          inverse ? "text-gold-400" : "text-teal-600"
        }`}
      >
        <span className={`h-px w-6 ${inverse ? "bg-gold-400" : "bg-teal-500"}`} />
        {eyebrow}
        {align === "center" ? <span className={`h-px w-6 ${inverse ? "bg-gold-400" : "bg-teal-500"}`} /> : null}
      </p>
      <h2
        className={`mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15] ${
          inverse ? "text-white" : "text-navy-950"
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p className={`mt-4 text-base leading-7 sm:text-lg ${inverse ? "text-white/[0.72]" : "text-slate-600"}`}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
