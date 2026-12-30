"use client";

import Image from "next/image";
import { useStore } from "@/lib/store";
import { cx } from "@/lib/utils";

const PROMOS = [
  { type: "collection", tag: "À emporter", top: "1 pizza achetée", main: "1 offerte", image: "/img/plats/margherita.png" },
  { type: "delivery", tag: "En livraison", top: "1 pizza achetée", main: "2ème à −50 %", image: "/img/plats/spicy.png" },
  { type: "delivery", tag: "En livraison", top: "2 pizzas achetées", main: "la 3ème offerte", image: "/img/plats/reine.png" },
] as const;

/** The flyer deals as banners above the pizzas. A tap picks take-away or delivery. */
export default function PromoBanners() {
  const on = useStore((s) => s.settings.pizzaDeals && !s.table);
  const s = useStore((st) => st.settings);
  const type = useStore((st) => st.orderType);
  const setType = useStore((st) => st.setOrderType);
  if (!on) return null;
  const list = PROMOS.filter((p) => (p.type === "delivery" ? s.acceptDelivery : s.acceptCollection));
  // The deals that apply to this order come first.
  const sorted = [...list].sort((a, b) => Number(b.type === type) - Number(a.type === type));

  return (
    <ul aria-label="Offres pizzas" className="no-scrollbar -mx-[clamp(1.25rem,4vw,2.5rem)] flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,2.5rem)] pb-6 md:mx-0 md:gap-5 md:px-0 md:pb-10">
      {sorted.map((p) => (
        <li key={p.main} className="w-[82%] shrink-0 snap-start sm:w-[46%] md:w-auto md:flex-1">
          <button
            type="button"
            onClick={() => setType(p.type)}
            aria-pressed={p.type === type}
            className={cx("group relative block h-36 w-full overflow-hidden rounded-[22px] bg-[#1f1d1c] text-left text-white transition md:h-40", p.type === type ? "ring-2 ring-ember" : "opacity-80 hover:opacity-100")}
          >
            <svg aria-hidden viewBox="0 0 300 160" preserveAspectRatio="none" className="absolute inset-y-0 left-0 h-full w-1/2 text-ember">
              <path fill="currentColor" d="M0 34c60-14 120-4 176-16 40-8 66 2 94-4 12 24-6 34 10 52 12 20-14 32 4 54-30 18-70 4-116 16C112 148 58 128 0 142Z" />
            </svg>
            <span className="absolute -left-9 top-1/2 block h-36 w-36 -translate-y-1/2 transition duration-700 group-hover:rotate-[24deg] md:h-40 md:w-40">
              <Image src={p.image} alt="" fill sizes="176px" className="object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,0.6)]" />
            </span>
            <span className="absolute right-0 top-0 rounded-bl-2xl bg-ember px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider">{p.tag}</span>
            <span className="absolute bottom-3.5 left-[118px] right-2 md:left-[140px]">
              <span className="font-script block text-lg leading-tight text-gold">{p.top}</span>
              <span className="font-display block text-[26px] leading-none">= {p.main}</span>
              <span className="mt-1.5 block text-[11px] font-semibold text-white/75">{p.type === type ? "Déduit dans le panier" : "Toucher pour choisir"}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
