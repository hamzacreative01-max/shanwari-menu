"use client";

import { useEffect, useMemo, useState } from "react";
import { create } from "zustand";
import { X, Minus, Plus, AlertTriangle } from "lucide-react";
import { useStore } from "@/lib/store";
import { maxChoices, money, pickChoice, singleLabels, startingChoices } from "@/lib/utils";
import Photo from "./Photo";
import type { MenuItem } from "@/lib/types";
import Rolling from "@/components/site/Rolling";
import { useAdded } from "./CartBar";

export const useDialog = create<{ itemId: string | null; open: (id: string) => void; close: () => void }>((set) => ({
  itemId: null,
  open: (id) => set({ itemId: id }),
  close: () => set({ itemId: null }),
}));

export function Badges({ item, dark = false }: { item: MenuItem; dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {item.dietary.map((d) => (
        <span
          key={d}
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
            d === "Épicé" ? "bg-ember/15 text-ember-dark" : d === "Halal" ? (dark ? "bg-white/10 text-white" : "bg-ink/[0.07] text-ink") : "bg-leaf/15 text-leaf"
          }`}
        >
          {d}
        </span>
      ))}
    </div>
  );
}

function Body({ item }: { item: MenuItem }) {
  const close = useDialog((s) => s.close);
  const addToCart = useStore((s) => s.addToCart);
  const showAdded = useAdded((s) => s.show);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [asked, setAsked] = useState(false); // tapped "add" with a choice still missing
  const [picked, setPicked] = useState<Record<string, string[]>>(() => startingChoices(item.options));

  const unit = useMemo(
    () =>
      item.price +
      item.options.reduce(
        (s, g) => s + g.choices.filter((c) => picked[g.id]?.includes(c.id)).reduce((a, c) => a + c.price, 0),
        0,
      ),
    [item, picked],
  );

  const toggle = (gid: string, cid: string) => setPicked((p) => pickChoice(item.options, p, gid, cid));

  // One priced choice (size or formula): show the full price of each, not the difference.
  const priced = item.options.filter((g) => g.required && !g.multi && g.choices.some((c) => c.price > 0));
  const fullPrice = priced.length === 1 ? priced[0].id : "";

  const missing = item.options.find((g) => g.required && !(picked[g.id]?.length));

  const add = () => {
    if (missing) {
      setAsked(true);
      document.getElementById(`group-${missing.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    addToCart({
      itemId: item.id,
      name: item.name,
      unitPrice: unit,
      qty,
      vatRate: item.vatRate,
      group: item.categoryId,
      note: note.trim() || undefined,
      choices: item.options.flatMap((g) =>
        g.choices.filter((c) => picked[g.id]?.includes(c.id)).map((c) => ({ group: g.label, label: c.label })),
      ),
    });
    close();
    showAdded(item.name);
  };

  return (
    <div className="grid max-h-[92vh] grid-cols-[minmax(0,1fr)] overflow-y-auto md:grid-cols-2 md:overflow-hidden">
      <div className={`relative overflow-hidden bg-paper md:h-full md:min-h-[560px] ${item.image ? "h-[200px]" : "h-[140px]"}`}>
        <Photo src={item.image} alt={item.name} category={item.categoryId} sizes="(min-width: 768px) 50vw, 100vw" className="kenburns" priority />
      </div>
      <div className="flex flex-col md:max-h-[92vh] md:overflow-y-auto">
        <div className="flex-1 p-5 md:p-8">
          <Badges item={item} />
          <h2 id="dish-title" className="font-display mt-3 text-4xl md:text-5xl">
            {item.name}
          </h2>
          <p className="mt-2 leading-relaxed text-muted">{item.description}</p>
          {!!item.calories && (
            <p className="mt-3 text-sm text-muted">{item.calories} kcal · Un adulte a besoin d’environ 2000 kcal par jour</p>
          )}

          <p className="mt-3 flex gap-2 rounded-xl border border-gold/50 bg-gold/10 px-3 py-2 text-sm">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-ember-dark" />
            <span><b>Allergènes :</b> {item.allergens.length ? item.allergens.join(", ") : "aucun des 14 allergènes majeurs"}</span>
          </p>

          {item.options.map((g) => {
            const max = maxChoices(g.label, singleLabels(item.options, picked));
            const n = picked[g.id]?.length ?? 0;
            const todo = g.required && !n;
            return (
            <fieldset key={g.id} id={`group-${g.id}`} className="mt-6">
              <legend className="mb-2 flex w-full items-center justify-between text-sm font-bold">
                {g.label}
                <span className={`text-xs font-semibold ${todo ? (asked ? "rounded-full bg-ember px-2.5 py-1 text-white" : "text-ember-dark") : "text-muted"}`}>
                  {Number.isFinite(max) ? `${n} sur ${max} choisie${max > 1 ? "s" : ""}` : todo ? "À choisir" : g.required ? "Choisi" : g.multi ? "Facultatif, plusieurs choix possibles" : "Facultatif"}
                </span>
              </legend>
              <div className={`grid gap-2 ${g.choices.length > 4 ? "grid-cols-2" : ""}`}>
                {g.choices.map((c) => {
                  const on = picked[g.id]?.includes(c.id);
                  const full = g.multi && !on && max > 1 && n >= max;
                  return (
                    <label
                      key={c.id}
                      className={`flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-xl border-[1.5px] px-3 py-1.5 text-[15px] leading-tight transition ${full ? "opacity-45" : ""} ${
                        on ? "border-ember bg-ember/5" : "border-line hover:border-ink/30"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type={g.multi && max !== 1 ? "checkbox" : "radio"}
                          disabled={full}
                          name={g.id}
                          checked={!!on}
                          onChange={() => toggle(g.id, c.id)}
                          className="h-4 w-4 shrink-0 accent-[var(--ember)]"
                        />
                        {c.label}
                      </span>
                      <span className="shrink-0 text-sm font-semibold text-muted">{g.id === fullPrice ? money(item.price + c.price) : c.price ? `+${money(c.price)}` : ""}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            );
          })}

          <label className="label mt-6" htmlFor="note">
            Note pour la cuisine
          </label>
          <input id="note" className="field" placeholder="Sans oignons, sauce à part…" value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} />
          <p className="mt-4 text-xs text-muted">Préparé dans une cuisine qui manipule les 14 allergènes. Signalez vos allergies à la commande.</p>
        </div>

        <div className="sticky bottom-0 flex items-center gap-3 border-t border-line bg-paper p-4 md:p-6">
          <div className="flex items-center rounded-full border border-line">
            <button className="grid h-11 w-11 place-items-center" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Un de moins">
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-6 text-center font-bold tabular-nums" aria-live="polite">{qty}</span>
            <button className="grid h-11 w-11 place-items-center" onClick={() => setQty((q) => q + 1)} aria-label="Un de plus">
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button className="btn btn-primary min-w-0 flex-1 !px-4" disabled={!item.available} onClick={add}>
            {item.available && missing ? <span className="truncate">Choisissez : {missing.label}</span> : item.available ? <span className="truncate">Ajouter<span className="hidden sm:inline"> au panier</span> · <Rolling cents={unit * qty} /></span> : "Épuisé aujourd’hui"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ItemDialog() {
  const itemId = useDialog((s) => s.itemId);
  const close = useDialog((s) => s.close);
  const item = useStore((s) => s.menu.find((m) => m.id === itemId));

  useEffect(() => {
    if (!itemId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [itemId, close]);

  if (!item) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 md:items-center md:p-6" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-title"
        className="relative w-full max-w-5xl overflow-hidden rounded-t-3xl bg-paper md:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={close} aria-label="Fermer" className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/90 shadow">
          <X className="h-5 w-5" />
        </button>
        <Body key={item.id} item={item} />
      </div>
    </div>
  );
}
