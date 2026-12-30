"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Download, Share, SquarePlus } from "lucide-react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/utils";
import WatanLogo from "./WatanLogo";

type InstallEvent = Event & { prompt: () => Promise<void> };


/** "Add to your phone": a real install button where the browser offers one, the two steps everywhere else. */
export default function AppInstall() {
  const menu = useStore((s) => s.menu);
  const rows = menu.filter((m) => m.available && m.image && m.categoryId.startsWith("pizza")).slice(0, 3);
  const [prompt, setPrompt] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  return (
    <section className="overflow-hidden bg-white">
      <div className="grid md:grid-cols-2">
        <div className="flex flex-col justify-center px-[clamp(1.25rem,6vw,6rem)] py-16 text-center md:text-left">
          <p className="font-script text-3xl text-ember">Toujours dans la poche</p>
          <h2 className="font-display mt-1 text-[clamp(2.6rem,5vw,4.2rem)] leading-[0.95]">Watan Grill sur votre téléphone</h2>
          <p className="mx-auto mt-4 max-w-md text-muted md:mx-0">Ajoutez-nous à votre écran d’accueil et commandez comme avec une application, sans rien télécharger dans un store.</p>
          {prompt ? (
            <button
              type="button"
              className="btn btn-primary mx-auto mt-7 md:mx-0"
              onClick={async () => {
                await prompt.prompt();
                setPrompt(null);
              }}
            >
              <Download className="h-4 w-4" /> Installer
            </button>
          ) : (
            <ol className="mx-auto mt-7 space-y-3 text-left font-semibold md:mx-0">
              <li className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ember/10 text-ember"><Share className="h-5 w-5" /></span> Ouvrez le menu ou « Partager » du navigateur</li>
              <li className="flex items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ember/10 text-ember"><SquarePlus className="h-5 w-5" /></span> Touchez « Sur l’écran d’accueil »</li>
            </ol>
          )}
        </div>
        <div aria-hidden className="relative grid h-[400px] place-items-center overflow-hidden bg-ember md:h-[520px]">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10" />
          <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-black/10" />
          <div className="relative mt-24 h-[520px] w-[250px] rotate-[-6deg] rounded-[40px] border-[9px] border-ink bg-paper shadow-[0_40px_70px_-20px_rgba(0,0,0,0.6)]">
            <div className="mx-auto h-5 w-24 rounded-b-2xl bg-ink" />
            <WatanLogo className="mx-auto mt-3 h-14 w-auto" color="var(--ember)" />
            <p className="font-display mt-3 text-center text-3xl">Nos <span className="text-ember">pizzas</span></p>
            <ul className="mt-3 space-y-2 px-3">
              {rows.map((r) => (
                <li key={r.id} className="flex items-center gap-2 rounded-2xl bg-white p-2 shadow-sm">
                  <Image src={r.image} alt="" width={96} height={96} className="h-12 w-12 object-contain" />
                  <span className="flex-1 text-sm font-bold">{r.name}<span className="block text-xs text-muted">{money(r.price)}</span></span>
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-ember font-bold text-white">+</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
