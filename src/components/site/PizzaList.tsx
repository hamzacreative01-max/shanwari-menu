"use client";

import { useState } from "react";
import { Info, Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { cx, money } from "@/lib/utils";
import type { MenuItem } from "@/lib/types";
import { useAdded } from "./CartBar";
import { useDialog } from "./ItemDialog";
import Photo from "./Photo";

/** One pizza: pick the size on the card, add it with one tap. The photo opens the full details. */
function PizzaCard({ item }: { item: MenuItem }) {
  const open = useDialog((s) => s.open);
  const addToCart = useStore((s) => s.addToCart);
  const showAdded = useAdded((s) => s.show);
  // Quick add only when the size is the sole question; anything else needs the full card.
  const group = item.options.length === 1 && item.options[0].required && !item.options[0].multi ? item.options[0] : undefined;
  const [size, setSize] = useState(group?.choices[0].id);
  const choice = group?.choices.find((c) => c.id === size) ?? group?.choices[0];
  const quick = !!choice || item.options.length === 0;
  const price = item.price + (choice?.price ?? 0);

  const add = () => {
    if (!quick) return open(item.id);
    addToCart({
      itemId: item.id, name: item.name, unitPrice: price, qty: 1, vatRate: item.vatRate, group: item.categoryId,
      choices: group && choice ? [{ group: group.label, label: choice.label }] : [],
    });
    showAdded(choice ? `${item.name} ${choice.label}` : item.name);
  };

  return (
    <article className={cx("flex h-full flex-col rounded-[22px] border border-line bg-white p-2.5 text-center transition duration-300 hover:shadow-[0_24px_50px_-28px_rgba(0,0,0,0.45)] sm:p-4", !item.available && "opacity-60")}>
      <button type="button" onClick={() => open(item.id)} className="group relative block w-full text-center" aria-label={`${item.name}, détails et allergènes`}>
        <span className="relative mx-auto block aspect-square w-[86%] overflow-hidden rounded-full transition duration-700 group-hover:rotate-[14deg] group-hover:scale-105">
          <Photo src={item.image} alt="" category={item.categoryId} sizes="(min-width: 1024px) 240px, 45vw" />
        </span>
        <Info aria-hidden className="absolute right-0 top-0 h-5 w-5 text-muted transition group-hover:text-ember" />
        <h3 className="font-display mt-3 text-[26px] leading-none text-ember sm:text-3xl">{item.name}</h3>
      </button>
      {item.dietary.length > 0 && <p className="mt-1.5 text-[11px] font-bold uppercase tracking-wide text-leaf">{item.dietary.join(" · ")}</p>}
      <p className="mb-3 mt-1.5 line-clamp-3 text-[13px] leading-snug text-muted">{item.description}</p>
      <div className="mt-auto">
        {group && (
          <div role="radiogroup" aria-label={`${group.label}, ${item.name}`} className="flex rounded-full bg-ink/[0.06] p-0.5">
            {group.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={c.id === choice?.id}
                onClick={() => setSize(c.id)}
                className={cx("min-h-10 min-w-0 flex-1 truncate rounded-full px-0.5 text-[11.5px] font-bold transition sm:text-[13px]", c.id === choice?.id ? "bg-ember text-white shadow" : "hover:text-ember")}
              >
                {c.label}
              </button>
            ))}
          </div>
        )}
        <div className="mt-2.5 flex items-center justify-between pl-1.5">
          <span className="text-lg font-bold tabular-nums" aria-live="polite">{item.available ? money(price) : "Épuisé"}</span>
          <button
            type="button"
            onClick={add}
            disabled={!item.available}
            aria-label={`Ajouter ${item.name}${choice ? ` ${choice.label}` : ""}, ${money(price)}`}
            className="grid h-11 w-11 place-items-center rounded-full bg-ember text-white transition hover:scale-110 hover:bg-ember-dark active:scale-95 disabled:bg-muted"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default function PizzaList({ items }: { items: MenuItem[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
      {items.map((m) => (
        <li key={m.id}><PizzaCard item={m} /></li>
      ))}
    </ul>
  );
}
