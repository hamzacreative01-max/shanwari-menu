"use client";

import { Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/utils";
import type { MenuItem } from "@/lib/types";
import { useAdded } from "./CartBar";
import { Badges, useDialog } from "./ItemDialog";
import Photo from "./Photo";

export default function DishCard({ item }: { item: MenuItem }) {
  const open = useDialog((s) => s.open);
  const addToCart = useStore((s) => s.addToCart);
  const showAdded = useAdded((s) => s.show);
  // A drink or dessert with nothing to choose goes straight in.
  const quick = item.options.length === 0 && !item.ageRestricted;
  const add = () => {
    if (!quick) return open(item.id);
    addToCart({ itemId: item.id, name: item.name, unitPrice: item.price, qty: 1, vatRate: item.vatRate, group: item.categoryId, choices: [] });
    showAdded(item.name);
  };

  return (
    <article className={`card-lift group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-line bg-white text-left ${item.available ? "" : "opacity-60"}`}>
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-paper">
        <Photo src={item.image} alt={item.name} category={item.categoryId} sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" className="zoom-img" />
        {!item.available && <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Épuisé aujourd’hui</span>}
        <span className="absolute bottom-3 right-3 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-ink shadow">{item.options.some((g) => g.choices.some((c) => c.price > 0)) ? "dès " : ""}{money(item.price)}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <Badges item={item} />
        <h3 className="font-display mt-2 text-[28px]">
          {/* the whole card opens the details; the button below sits on top of it */}
          <button type="button" onClick={() => open(item.id)} className="text-left after:absolute after:inset-0" aria-label={`${item.name}, ${money(item.price)}, détails et allergènes`}>
            {item.name}
          </button>
        </h3>
        <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-muted">{item.description}</p>
        <button type="button" onClick={add} disabled={!item.available} aria-label={`${quick ? "Ajouter" : "Choisir"} ${item.name}`} className="btn btn-primary btn-sm relative z-10 mt-auto self-start !mt-4">
          <Plus className="h-4 w-4" /> {quick ? "Ajouter" : "Choisir"}
        </button>
      </div>
    </article>
  );
}
