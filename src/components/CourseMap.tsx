"use client";
import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { Map as MLMap, StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { fmtNum, fmtRating } from "@/lib/format";

export type MapCourse = {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  place: string;
  rating: number | null;
  difficulty: number | null;
  holes: number | null;
};

const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

// Bundlers cannot resolve MapLibre's worker relative to its module; serve it from /public.
if (typeof window !== "undefined") maplibregl.setWorkerUrl("/vendor/maplibre-gl-worker.mjs");

/** Recolour a light vector style into the site's dark forest palette. */
function darken(style: StyleSpecification): StyleSpecification {
  const layers = style.layers.map((l) => {
    const id = l.id.toLowerCase();
    const paint = { ...(("paint" in l && l.paint) || {}) } as Record<string, unknown>;
    if (l.type === "background") paint["background-color"] = "#18221c";
    if (l.type === "fill") {
      if (id.includes("water")) paint["fill-color"] = "#0a1013";
      else if (id.includes("wood") || id.includes("forest") || id.includes("park") || id.includes("landcover") || id.includes("grass")) paint["fill-color"] = "#1a251e";
      else paint["fill-color"] = "#18221c";
      paint["fill-outline-color"] = "rgba(0,0,0,0)";
    }
    if (l.type === "line") {
      if (id.includes("water") || id.includes("river")) paint["line-color"] = "#0d1518";
      else if (id.includes("boundary") || id.includes("admin")) {
        paint["line-color"] = "#3a4a3e";
      } else paint["line-color"] = "#222e26";
    }
    if (l.type === "symbol") {
      paint["text-color"] = "#6f786c";
      paint["text-halo-color"] = "#18221c";
      paint["text-halo-width"] = 1.2;
      if ("layout" in l && l.layout && "icon-image" in l.layout) paint["icon-opacity"] = 0;
    }
    if (l.type === "fill-extrusion") paint["fill-extrusion-color"] = "#141c17";
    return { ...l, paint } as typeof l;
  });
  return { ...style, layers };
}

export function CourseMap({
  courses,
  initial,
  zoom,
  interactive = true,
  className = "",
  focusSlug,
}: {
  courses: MapCourse[];
  initial?: [number, number];
  zoom?: number;
  interactive?: boolean;
  className?: string;
  focusSlug?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const [sel, setSel] = useState<MapCourse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!el.current) return;
    let cancelled = false;
    fetch(STYLE_URL)
      .then((r) => r.json())
      .then((style: StyleSpecification) => {
        if (cancelled || !el.current) return;
        const m = new maplibregl.Map({
          container: el.current,
          style: darken(style),
          ...(initial
            ? { center: initial, zoom: zoom ?? 8 }
            : { bounds: [[4.5, 57.9], [31.2, 71.2]] as [[number, number], [number, number]], fitBoundsOptions: { padding: 40 } }),
          minZoom: 3,
          interactive,
          attributionControl: { compact: true },
          // Lets dev tooling screenshot the WebGL canvas; off in production.
          canvasContextAttributes: { preserveDrawingBuffer: process.env.NODE_ENV !== "production" },
        });
        map.current = m;
        m.on("error", (e) => console.warn("[kart]", e.error?.message ?? e));
        if (process.env.NODE_ENV !== "production") (window as unknown as { __map?: MLMap }).__map = m;
        if (interactive) m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
        m.on("load", () => {
          m.addSource("courses", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: courses.map((c) => ({
                type: "Feature",
                geometry: { type: "Point", coordinates: [c.lng, c.lat] },
                properties: { slug: c.slug, focus: c.slug === focusSlug ? 1 : 0, rated: c.rating != null ? 1 : 0 },
              })),
            },
          });
          m.addLayer({
            id: "course-halo",
            type: "circle",
            source: "courses",
            paint: {
              "circle-radius": ["case", ["==", ["get", "focus"], 1], 16, ["==", ["get", "rated"], 1], 10, 7],
              "circle-color": "#b89a5e",
              "circle-opacity": 0.14,
            },
          });
          m.addLayer({
            id: "course-dot",
            type: "circle",
            source: "courses",
            paint: {
              "circle-radius": ["case", ["==", ["get", "focus"], 1], 6, ["==", ["get", "rated"], 1], 4, 2.6],
              "circle-color": ["case", ["==", ["get", "rated"], 1], "#d4bc8a", "#b89a5e"],
              "circle-stroke-color": "#0e1411",
              "circle-stroke-width": 1,
            },
          });
          if (interactive) {
            m.on("click", "course-halo", (e) => {
              const slug = e.features?.[0]?.properties?.slug;
              const c = courses.find((x) => x.slug === slug);
              if (c) {
                setSel(c);
                m.easeTo({ center: [c.lng, c.lat], duration: 900 });
              }
            });
            m.on("mouseenter", "course-halo", () => (m.getCanvas().style.cursor = "pointer"));
            m.on("mouseleave", "course-halo", () => (m.getCanvas().style.cursor = ""));
          }
        });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, [courses, initial, zoom, interactive, focusSlug]);

  return (
    <div className={`relative overflow-hidden bg-ink ${className}`}>
      <div ref={el} style={{ position: "absolute", inset: 0 }} />
      {failed && (
        <p className="eyebrow absolute inset-0 grid place-items-center text-fog">Kartet kunne ikke lastes</p>
      )}
      {sel && (
        <div className="hairline absolute bottom-6 left-6 right-6 z-10 max-w-sm border bg-ink/95 p-6 md:right-auto">
          <button onClick={() => setSel(null)} className="eyebrow absolute right-4 top-4 text-fog hover:text-bone" aria-label="Lukk">
            Lukk
          </button>
          <p className="eyebrow text-fog">{sel.place}</p>
          <p className="font-display mt-2 pr-10 text-3xl leading-tight text-bone">{sel.name}</p>
          <dl className="tnum mt-4 flex gap-6 text-xs text-bone/60">
            <div><dt>Rating</dt><dd className="font-display mt-1 text-xl text-brass-light">{fmtRating(sel.rating)}</dd></div>
            <div><dt>Vanskelighet</dt><dd className="font-display mt-1 text-xl text-bone">{fmtRating(sel.difficulty)}</dd></div>
            <div><dt>Hull</dt><dd className="font-display mt-1 text-xl text-bone">{fmtNum(sel.holes)}</dd></div>
          </dl>
          <Link href={`/baner/${sel.slug}`} className="eyebrow mt-6 inline-block border-b border-brass pb-1 text-brass">
            Se banen →
          </Link>
        </div>
      )}
    </div>
  );
}
