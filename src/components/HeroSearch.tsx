"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function HeroSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/baner?q=${encodeURIComponent(q.trim())}` : "/baner");
      }}
      className="flex w-full max-w-lg items-end gap-4 border-b border-bone/25 pb-2 focus-within:border-bone/40"
      role="search"
    >
      <label className="flex-1">
        <span className="eyebrow block text-fog">Finn en bane</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Navn, kommune eller fylke"
          className="font-display mt-2 w-full bg-transparent text-2xl text-bone placeholder:text-bone/30 focus:outline-none md:text-3xl"
        />
      </label>
      <button className="eyebrow pb-2 text-fog" type="submit">Søk →</button>
    </form>
  );
}
