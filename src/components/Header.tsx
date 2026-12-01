"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/baner", label: "Baner" },
  { href: "/kart", label: "Kart" },
  { href: "/regioner", label: "Regioner" },
  { href: "/om-ratingene", label: "Ratingene" },
];

export function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid || open ? "hairline border-b bg-ink/95" : "bg-gradient-to-b from-ink/80 via-ink/35 to-transparent"}`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:h-20 md:px-10">
        <Link href="/" className="font-display text-xl tracking-tight text-bone md:text-2xl" aria-label="Golfbanen.no – forsiden">
          Golfbanen<span className="text-fog">.no</span>
        </Link>
        <nav className="hidden items-center gap-10 md:flex" aria-label="Hovedmeny">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`text-sm font-medium transition-colors hover:text-bone ${path.startsWith(n.href) ? "text-fog" : "text-bone/65"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <button
          className="text-sm font-medium text-bone md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobilmeny"
        >
          {open ? "Lukk" : "Meny"}
        </button>
      </div>
      {open && (
        <nav id="mobilmeny" className="hairline border-t px-6 pb-8 pt-4 md:hidden" aria-label="Mobilmeny">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="font-display hairline block border-b py-4 text-3xl text-bone">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
