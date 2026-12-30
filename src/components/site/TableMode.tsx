"use client";

import { useEffect } from "react";
import { Utensils, X } from "lucide-react";
import { useStore } from "@/lib/store";

export const TABLE_KEY = "eo:table";
export const VALID_TABLE = /^[A-Za-z0-9-]{1,10}$/;

/** Sets the table for this browser tab, or leaves "sur place" with null. */
export function chooseTable(t: string | null) {
  if (t) sessionStorage.setItem(TABLE_KEY, t);
  else sessionStorage.removeItem(TABLE_KEY);
  useStore.getState().setTable(t);
}

/**
 * A QR code on a table opens the site with ?table=4 (or the customer picks "sur place"). From then on, in this
 * browser tab, orders are "sur place · table 4" until the customer cancels.
 */
export default function TableMode() {
  const table = useStore((s) => s.table);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("table")?.trim();
    const t = fromUrl && VALID_TABLE.test(fromUrl) ? fromUrl : sessionStorage.getItem(TABLE_KEY);
    if (t && VALID_TABLE.test(t)) chooseTable(t);
  }, []);

  if (!table) return null;
  return (
    <div className="bg-leaf text-white">
      <div className="wrap flex min-h-11 items-center justify-between gap-3 py-1.5 text-sm font-semibold">
        <span className="flex items-center gap-2">
          <Utensils className="h-4 w-4 shrink-0" /> Table {table} · sur place<span className="hidden sm:inline">, servie à votre table</span>
        </span>
        <button
          onClick={() => chooseTable(null)}
          className="flex items-center gap-1 rounded-full px-2 py-1 text-xs hover:bg-white/15"
        >
          <X className="h-3.5 w-3.5" /> Annuler
        </button>
      </div>
    </div>
  );
}
