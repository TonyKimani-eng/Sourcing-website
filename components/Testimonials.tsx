"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, MapPin, ShieldCheck, Smartphone } from "lucide-react";
import { Container } from "@/components/Container";
import {
  subscribeToPublishedTestimonials,
  Testimonial
} from "@/lib/testimonials";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="tracking-[0.12em] text-gold-500" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (index < rating ? "★" : "☆")).join("")}
    </span>
  );
}

export function Testimonials() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  useEffect(
    () => subscribeToPublishedTestimonials(setTestimonials, () => setTestimonials([])),
    []
  );

  return (
    <section id="reviews" className="border-y border-slate-200/80 bg-white py-16 sm:py-20">
      <Container>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-teal-600">
              {testimonials.length ? "From delivered orders" : "Why customers trust us"}
            </p>
            <h2 className="mt-2 text-2xl font-black text-navy-950 sm:text-3xl">
              {testimonials.length ? "What customers say" : "Verified, transparent, local"}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-slate-500">
            Reviews open only after Teekay marks an order delivered and the customer confirms receipt.
          </p>
        </div>

        <div className="mt-7 grid gap-4 lg:grid-cols-3">
          {!testimonials.length
            ? [
                {
                  icon: ShieldCheck,
                  title: "Reviews from real deliveries only",
                  text: "Customers can only leave a review after their goods arrive and they confirm receipt, so every review here is from a real order."
                },
                {
                  icon: Smartphone,
                  title: "Pay by M-Pesa, confirmed by us",
                  text: "You get a clear quote first. After you pay, we confirm the M-Pesa code and update your order in your account."
                },
                {
                  icon: MapPin,
                  title: "Collect in Nairobi CBD",
                  text: "Pick up arrived goods from our Moi Avenue shop. We notify you as soon as your item is ready."
                }
              ].map(({ icon: Icon, title, text }, index) => (
                <article
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${index * 100}ms` }}
                  className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-soft"
                  key={title}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold text-navy-950">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </article>
              ))
            : null}
          {testimonials.slice(0, 3).map((testimonial) => (
            <article
              data-reveal
              className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-soft"
              key={testimonial.id}
            >
              <div className="flex items-center justify-between gap-3 text-sm">
                <Stars rating={testimonial.rating} />
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-teal-700">
                  <BadgeCheck className="h-4 w-4 text-teal-500" />
                  Verified delivery
                </span>
              </div>
              <p className="mt-4 text-sm font-semibold leading-6 text-navy-950">
                “{testimonial.message}”
              </p>
              {testimonial.photoUrl ? (
                <img
                  src={testimonial.photoUrl}
                  alt={`Photo shared by ${testimonial.reviewerName}`}
                  loading="lazy"
                  className="mt-4 max-h-64 w-full rounded-lg border border-slate-200 object-cover"
                />
              ) : null}
              <div className="mt-5 flex items-end justify-between gap-3 border-t border-slate-200 pt-4">
                <div>
                  <p className="text-sm font-black text-navy-950">{testimonial.reviewerName}</p>
                  <p className="mt-1 text-xs font-bold text-slate-500">{testimonial.orderLabel}</p>
                </div>
                <span className="shrink-0 text-xs font-bold text-slate-400">
                  {testimonial.createdAtText}
                </span>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
