"use client";

import Link from "next/link";
import { ArrowRight, Bike, Clock3, MapPin, Navigation, Phone, ShoppingBag, Utensils } from "lucide-react";
import Brush from "@/components/site/Brush";
import Photo from "@/components/site/Photo";
import { useHydrated, useStore } from "@/lib/store";
import { isOpenNow, money, todayHours } from "@/lib/utils";

export default function Restaurant() {
  const s = useStore((st) => st.settings);
  const hydrated = useHydrated();
  const today = hydrated ? todayHours(s) : undefined;
  const open = hydrated && isOpenNow(s);
  const address = s.address || s.area;
  const map = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${s.name}, ${address}`)}`;
  const fees = s.zones.map((z) => z.fee);
  const free = fees.length > 0 && Math.max(...fees) === 0;

  const ways = [
    { on: true, I: Utensils, t: "Sur place", d: "Commandez depuis votre table, on vous sert et vous payez au comptoir." },
    { on: s.acceptCollection, I: ShoppingBag, t: "À emporter", d: `Prêt en ${s.prepMinutes} minutes environ, à retirer au comptoir.` },
    { on: s.acceptDelivery, I: Bike, t: "En livraison", d: `Chez vous en ${s.deliveryMinutes} minutes environ${free ? ", livraison gratuite" : ""}.` },
  ].filter((w) => w.on);

  return (
    <>
      <section className="doodles overflow-hidden py-14 md:py-20">
        <div className="wrap grid items-center gap-10 md:grid-cols-2">
          <Brush className="mx-auto w-full max-w-[560px] px-8 py-14 text-center text-white md:px-14 md:py-20">
            <p className="font-script text-3xl">Bienvenue chez</p>
            <h1 className="font-display text-[clamp(3.4rem,7vw,6rem)] leading-[0.9]">{s.name}</h1>
            <p className="mt-4 text-white/90">Pizzas, burgers, tacos, sandwichs et tex mex, préparés à la commande au cœur d’Amiens.</p>
          </Brush>
          <div className="relative mx-auto aspect-square w-full max-w-[440px]">
            <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 rounded-full border-[10px] border-ember/80 [animation:blob_12s_ease-in-out_infinite]" />
            <div className="blob absolute inset-0"><Photo src="/img/watan/sandwich-kebab.png" alt="Sandwich kebab garni" sizes="(min-width: 768px) 40vw, 90vw" priority /></div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 md:py-20">
        <div className="wrap grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col rounded-[28px] bg-ink p-7 text-white md:p-10">
            <MapPin className="h-9 w-9 text-gold" />
            <h2 className="font-display mt-4 text-5xl">Nous trouver</h2>
            <p className="mt-2 text-lg text-white/85">{address}</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-8">
              <a href={map} target="_blank" rel="noreferrer" className="btn btn-primary"><Navigation className="h-4 w-4" /> Itinéraire</a>
              {s.phone && <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} className="btn bg-white text-ink hover:bg-paper"><Phone className="h-4 w-4" /> {s.phone}</a>}
            </div>
          </div>
          <div className="rounded-[28px] bg-paper p-7 md:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-5xl">Horaires</h2>
              {hydrated && (
                <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold text-white ${open ? "bg-leaf" : "bg-ink"}`}>
                  <Clock3 className="h-4 w-4" /> {open ? "Ouvert" : "Fermé"}
                </span>
              )}
            </div>
            <ul className="mt-5 divide-y divide-line">
              {s.hours.map((h) => (
                <li key={h.day} className={`flex justify-between py-2.5 ${h.day === today?.day ? "font-bold text-ember" : ""}`}>
                  <span>{h.day}</span><span className="tabular-nums">{h.closed ? "Fermé" : `${h.open} – ${h.close}`}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="doodles py-14 md:py-20">
        <div className="wrap">
          <h2 className="font-display text-center text-[clamp(2.8rem,6vw,4.6rem)]">Mangez <span className="font-script text-[0.8em] font-bold text-ember">comme vous voulez</span></h2>
          <div className="mt-10 grid gap-5 md:auto-cols-fr md:grid-flow-col">
            {ways.map(({ I, t, d }) => (
              <div key={t} className="rounded-[22px] border border-line bg-white p-7 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ember/10 text-ember"><I className="h-7 w-7" /></span>
                <h3 className="font-display mt-4 text-4xl">{t}</h3>
                <p className="mt-1 text-muted">{d}</p>
              </div>
            ))}
          </div>
          {s.acceptDelivery && s.zones.length > 0 && (
            <div className="mt-10 text-center">
              <h3 className="font-display text-3xl">Zones de livraison</h3>
              <ul className="mt-4 flex flex-wrap justify-center gap-2.5">
                {s.zones.flatMap((z) => z.outwardCodes.map((c) => (
                  <li key={z.id + c} className="rounded-full border-2 border-ember/30 bg-white px-4 py-2 text-sm font-semibold">{c} {z.name} · {z.fee ? money(z.fee) : "gratuit"}</li>
                )))}
              </ul>
            </div>
          )}
          <div className="mt-10 text-center"><Link href="/menu" className="btn btn-primary">Voir la carte <ArrowRight className="h-4 w-4" /></Link></div>
        </div>
      </section>
    </>
  );
}
