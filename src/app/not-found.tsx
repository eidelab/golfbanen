import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[80svh] max-w-[1440px] flex-col justify-end px-6 pb-20 md:px-10">
      <p className="eyebrow text-brass">404 · Out of bounds</p>
      <h1 className="font-display mt-4 text-6xl leading-[0.95] text-bone md:text-9xl">Ballen er utenfor banen.</h1>
      <Link href="/baner" className="eyebrow mt-10 self-start border-b border-brass pb-1 text-brass">Tilbake til banene →</Link>
    </div>
  );
}
