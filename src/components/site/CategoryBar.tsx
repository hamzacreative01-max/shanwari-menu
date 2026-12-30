"use client";

import Link from "next/link";
import Photo from "./Photo";
import { useStore } from "@/lib/store";

/** Every category at the top of the home hero, with a dish photo; one tap opens it on the menu. */
export default function CategoryBar() {
  const categories = useStore((s) => s.categories);
  const menu = useStore((s) => s.menu);
  const cats = [...categories]
    .sort((a, b) => a.sort - b.sort)
    .map((c) => {
      const dishes = menu.filter((m) => m.categoryId === c.id && m.available);
      return { ...c, count: dishes.length, image: dishes.find((m) => m.image)?.image ?? "" };
    })
    .filter((c) => c.count > 0);

  return (
    <nav aria-label="Catégories de la carte" className="relative z-10 border-b border-line bg-white">
      <ul className="no-scrollbar flex gap-1 overflow-x-auto px-[clamp(0.75rem,3vw,2.5rem)] py-3">
        {cats.map((c) => (
          <li key={c.id} className="shrink-0 first:ml-auto last:mr-auto">
            <Link href={`/menu#${c.id}`} className="group flex w-[84px] flex-col items-center gap-1.5 rounded-2xl px-1 py-1.5 text-center transition hover:bg-ember/5">
              <span className="relative h-14 w-14 overflow-hidden rounded-full border border-line transition group-hover:border-ember group-hover:shadow-[0_8px_20px_-8px_rgba(202,14,4,0.6)]">
                <Photo src={c.image} alt="" category={c.id} sizes="56px" />
              </span>
              <span className="line-clamp-3 text-xs font-bold leading-tight transition group-hover:text-ember">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
