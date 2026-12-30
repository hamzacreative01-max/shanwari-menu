"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { create } from "zustand";
import { ArrowLeft, ArrowRight, Bike, ShoppingBag, Utensils, X, type LucideIcon } from "lucide-react";
import { useHydrated, useStore } from "@/lib/store";
import { money, parsePostcode, zoneFor } from "@/lib/utils";
import { TABLE_KEY, VALID_TABLE, chooseTable } from "./TableMode";

const ASKED_KEY = "eo:asked";
export const POSTCODE_KEY = "eo:postcode";

/** Opens the "how do you want to eat?" question again. */
export const useWelcome = create<{ open: boolean; show: () => void; hide: () => void }>((set) => ({
  open: false,
  show: () => set({ open: true }),
  hide: () => {
    // Answered or closed: not asked again in this tab.
    sessionStorage.setItem(ASKED_KEY, "1");
    set({ open: false });
  },
}));

type Step = "mode" | "table" | "postcode";

function Choice({ Icon, title, text, onClick }: { Icon: LucideIcon; title: string; text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-4 rounded-[22px] border-2 border-line bg-white p-4 text-left transition hover:border-ember hover:bg-ember/5 sm:flex-col sm:p-6 sm:text-center"
    >
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ember/10 text-ember transition group-hover:bg-ember group-hover:text-white sm:h-20 sm:w-20">
        <Icon className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={1.7} />
      </span>
      <span>
        <span className="font-display block text-3xl leading-none">{title}</span>
        <span className="mt-1 block text-sm text-muted">{text}</span>
      </span>
    </button>
  );
}

function Questions() {
  const s = useStore((st) => st.settings);
  const setOrderType = useStore((st) => st.setOrderType);
  const hide = useWelcome((w) => w.hide);
  const path = usePathname();
  const router = useRouter();
  // Answered on the home page: straight to the dishes.
  const done = () => {
    hide();
    if (path === "/") router.push("/menu");
  };
  const [step, setStep] = useState<Step>("mode");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const goTo = (next: Step) => {
    setStep(next);
    setValue("");
    setError("");
  };
  const takeaway = () => {
    chooseTable(null);
    setOrderType("collection");
    done();
  };
  const deliverTo = (code: string) => {
    sessionStorage.setItem(POSTCODE_KEY, code);
    chooseTable(null);
    setOrderType("delivery");
    done();
  };
  // Every postcode served, to pick with one tap.
  const codes = s.zones.flatMap((z) => z.outwardCodes.map((c) => ({ code: c.trim(), name: z.name }))).slice(0, 12);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (step === "table") {
      if (!VALID_TABLE.test(v)) return setError("Indiquez le numéro affiché sur votre table, par exemple 4.");
      chooseTable(v);
      return done();
    }
    if (!parsePostcode(v)) return setError("Indiquez un code postal à 5 chiffres, par exemple 80000.");
    if (!zoneFor(v, s.zones)) return setError("Nous ne livrons pas encore ici, mais vous pouvez commander à emporter.");
    deliverTo(v);
  };

  if (step === "mode") {
    const fees = s.zones.map((z) => z.fee);
    const fee = fees.length ? Math.min(...fees) : 0;
    return (
      <>
        <p className="font-script text-center text-2xl text-ember">Bienvenue chez {s.name}</p>
        <h2 id="welcome-title" className="font-display mt-1 text-center text-[clamp(2.2rem,6vw,3.4rem)] leading-none">Comment souhaitez-vous manger ?</h2>
        <div className="mt-6 grid gap-3 sm:auto-cols-fr sm:grid-flow-col">
          <Choice Icon={Utensils} title="Sur place" text="Servi à votre table" onClick={() => goTo("table")} />
          {s.acceptCollection && <Choice Icon={ShoppingBag} title="À emporter" text={`Prêt en ${s.prepMinutes} min environ`} onClick={takeaway} />}
          {s.acceptDelivery && (
            <Choice Icon={Bike} title="Livraison" text={`${fee ? `Dès ${money(fee)}` : "Gratuite"}, ${s.deliveryMinutes} min environ`} onClick={() => goTo("postcode")} />
          )}
        </div>
      </>
    );
  }

  const table = step === "table";
  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-md text-center">
      <button type="button" onClick={() => goTo("mode")} className="absolute left-3 top-3 flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold hover:bg-ink/5">
        <ArrowLeft className="h-4 w-4" /> Retour
      </button>
      <h2 id="welcome-title" className="font-display mt-8 text-[clamp(2.2rem,6vw,3.2rem)] leading-none">{table ? "Quelle est votre table ?" : "Où livrer ?"}</h2>
      <p className="mt-2 text-muted">{table ? "Le numéro est affiché sur votre table." : "Choisissez votre secteur."}</p>
      {!table && codes.length > 0 && (
        <>
          <ul className="mt-5 grid gap-2 sm:grid-cols-3">
            {codes.map((c) => (
              <li key={c.code + c.name}>
                <button type="button" onClick={() => deliverTo(c.code)} className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-line bg-white px-3 font-bold transition hover:border-ember hover:text-ember">
                  {c.name} <span className="font-semibold text-muted">{c.code}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm font-semibold text-muted">Un autre code postal ?</p>
        </>
      )}
      <label htmlFor="welcome-input" className="sr-only">{table ? "Numéro de table" : "Code postal"}</label>
      <input
        id="welcome-input"
        key={step}
        autoFocus={table || codes.length === 0}
        className="field mt-3 text-center !text-xl font-bold"
        placeholder={table ? "Ex. 4" : "80000"}
        inputMode={table ? "text" : "numeric"}
        maxLength={table ? 10 : 5}
        autoComplete={table ? "off" : "postal-code"}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError("");
        }}
        aria-invalid={!!error}
        aria-describedby={error ? "welcome-error" : undefined}
      />
      {error && <p id="welcome-error" role="alert" className="mt-3 text-sm font-semibold text-ember-dark">{error}</p>}
      <button className="btn btn-primary mt-4 w-full">Continuer <ArrowRight className="h-4 w-4" /></button>
      {!table && s.acceptCollection && (
        <button type="button" onClick={takeaway} className="mt-3 min-h-11 text-sm font-bold underline">Je préfère venir chercher ma commande</button>
      )}
    </form>
  );
}

/**
 * Asked once per visit on the home page and the menu: eat in, take away or
 * delivery, then the table number or postcode. A table QR code skips it.
 */
export default function WelcomeChoice() {
  const hydrated = useHydrated();
  const path = usePathname();
  const siteLoaded = useStore((s) => s.siteLoaded);
  const { open, show, hide } = useWelcome();
  const ref = useRef<HTMLDialogElement>(null);
  const ask = path === "/" || path === "/menu";

  useEffect(() => {
    if (!hydrated || !siteLoaded || !ask) return;
    if (sessionStorage.getItem(ASKED_KEY) || sessionStorage.getItem(TABLE_KEY)) return;
    show();
  }, [hydrated, siteLoaded, ask, show]);

  useEffect(() => {
    if (!open) return;
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={ref}
      aria-labelledby="welcome-title"
      onClose={hide}
      onClick={(e) => e.target === e.currentTarget && hide()}
      className="welcome m-auto w-[calc(100%-2rem)] max-w-3xl rounded-[28px] bg-paper p-0 text-ink shadow-2xl"
    >
      <div className="relative px-5 pb-6 pt-14 sm:px-10 sm:pb-10">
        <button type="button" onClick={hide} aria-label="Fermer" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white shadow">
          <X className="h-5 w-5" />
        </button>
        <Questions />
      </div>
    </dialog>
  );
}
