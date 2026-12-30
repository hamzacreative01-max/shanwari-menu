"use client";

import { usePathname } from "next/navigation";
import { create } from "zustand";
import { Check, ShoppingBag } from "lucide-react";
import { useHydrated, useStore } from "@/lib/store";
import { cartSubtotal, pizzaDeal } from "@/lib/utils";
import Rolling from "./Rolling";

/** The last dish added, shown briefly above the bar. */
export const useAdded = create<{ name: string; at: number; show: (name: string) => void }>((set) => ({
  name: "",
  at: 0,
  show: (name) => set({ name, at: Date.now() }),
}));

/** Always in view once there is something in the cart: how many, how much, one tap to the cart. */
export default function CartBar() {
  const hydrated = useHydrated();
  const path = usePathname();
  const cart = useStore((s) => s.cart);
  const type = useStore((s) => s.orderType);
  const dealsOn = useStore((s) => s.settings.pizzaDeals && !s.table);
  const cartOpen = useStore((s) => s.cartOpen);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const { name, at } = useAdded();

  if (!hydrated || !cart.length || path.startsWith("/checkout") || path.startsWith("/order")) return null;
  const count = cart.reduce((n, l) => n + l.qty, 0);
  const total = cartSubtotal(cart) - pizzaDeal(cart, type, dealsOn).discount;

  return (
    <>
      <div aria-hidden className="h-24 bg-ink" />
      <div className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${cartOpen ? "hidden" : ""}`}>
        <div className="mx-auto max-w-md">
          <div role="status">
            {at > 0 && (
              <p key={at} className="added-note mx-auto mb-2 flex w-fit items-center gap-2 rounded-full bg-leaf px-4 py-2 text-sm font-bold text-white shadow-lg">
                <Check className="h-4 w-4" /> Ajouté au panier : {name}
              </p>
            )}
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="pointer-events-auto flex min-h-14 w-full items-center gap-3 rounded-full bg-ember px-5 font-bold text-white shadow-[0_16px_40px_-10px_rgba(0,0,0,0.55)] transition hover:bg-ember-dark"
          >
            <ShoppingBag className="h-5 w-5" />
            <span>Voir le panier</span>
            <span className="text-sm font-semibold text-white/85">{count} article{count > 1 ? "s" : ""}</span>
            <span className="ml-auto text-lg"><Rolling cents={total} /></span>
          </button>
        </div>
      </div>
    </>
  );
}
