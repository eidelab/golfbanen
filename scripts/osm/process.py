"""
Builds data/courses.base.json and data/geometry/<slug>.json from raw OpenStreetMap
Overpass exports. Usage:

    python3 -I scripts/osm/process.py <raw-dir> <project-dir>

<raw-dir> must contain courses.json (leisure=golf_course ways/relations with geom)
and features.json (golf=* ways with geom). Data © OpenStreetMap contributors, ODbL.
"""
import json, math, re, sys, unicodedata, os
from collections import defaultdict

RAW, OUT = sys.argv[1], sys.argv[2]

EXCLUDE = re.compile(r"(disk|frisbee|driving range|chip ?& ?putt|play ?& ?pay|minigolf|fotballgolf)", re.I)

# Sub-courses that belong to one facility -> canonical name
MERGE = {
    "sola golfklubb (solastranden 1)": "Sola Golfklubb",
    "sola golfklubb (solastranden 2)": "Sola Golfklubb",
    "sola golfklubb (solastranden 3)": "Sola Golfklubb",
    "sola golfklubb": "Sola Golfklubb",
    "sorknes golf, front 9": "Sorknes Golf",
    "sorknes golf, back 9": "Sorknes Golf",
    "sorknes golf": "Sorknes Golf",
}


def slugify(s):
    s = s.lower().replace("æ", "ae").replace("ø", "o").replace("å", "a")
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def tidy_name(n):
    n = n.strip()
    # Title-case the generic suffix words only
    for w in ["golfklubb", "golfbane", "golfpark", "golf"]:
        n = re.sub(rf"\b{w}\b", w.capitalize(), n, flags=re.I)
    return n[0].upper() + n[1:]


def rings_of(el):
    """Return list of outer rings [(lon,lat),...] for way/relation."""
    if el["type"] == "way":
        g = el.get("geometry") or []
        return [[(p["lon"], p["lat"]) for p in g]] if g else []
    rings, segs = [], []
    for m in el.get("members", []):
        if m.get("type") == "way" and m.get("role", "outer") in ("outer", "") and m.get("geometry"):
            segs.append([(p["lon"], p["lat"]) for p in m["geometry"]])
    # stitch segments into closed rings
    while segs:
        ring = segs.pop(0)
        changed = True
        while ring[0] != ring[-1] and changed:
            changed = False
            for i, s in enumerate(segs):
                if s[0] == ring[-1]:
                    ring += s[1:]
                elif s[-1] == ring[-1]:
                    ring += s[::-1][1:]
                elif s[-1] == ring[0]:
                    ring = s[:-1] + ring
                elif s[0] == ring[0]:
                    ring = s[::-1][:-1] + ring
                else:
                    continue
                segs.pop(i)
                changed = True
                break
        rings.append(ring)
    return rings


def pip(pt, ring):
    x, y = pt
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-15) + xi:
            inside = not inside
        j = i
    return inside


def bbox(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def centroid(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return sum(xs) / len(xs), sum(ys) / len(ys)


def ring_area_m2(ring):
    if len(ring) < 3:
        return 0
    lat0 = math.radians(sum(p[1] for p in ring) / len(ring))
    kx, ky = 111320 * math.cos(lat0), 110540
    a = 0
    for i in range(len(ring)):
        x1, y1 = ring[i]
        x2, y2 = ring[(i + 1) % len(ring)]
        a += (x1 * kx) * (y2 * ky) - (x2 * kx) * (y1 * ky)
    return abs(a) / 2


def line_len_m(pts):
    d = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        kx = 111320 * math.cos(math.radians((y1 + y2) / 2))
        d += math.hypot((x2 - x1) * kx, (y2 - y1) * 110540)
    return d


def simplify(pts, tol):
    """Ramer–Douglas–Peucker in projected units."""
    if len(pts) < 3:
        return pts
    if pts[0] == pts[-1]:
        # Closed ring: split at the vertex farthest from the start, simplify both halves.
        x0, y0 = pts[0]
        far = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - x0, pts[i][1] - y0))
        if far == 0:
            return pts
        return simplify(pts[: far + 1], tol)[:-1] + simplify(pts[far:], tol)
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        x0, y0 = pts[i]
        den = math.hypot(x2 - x1, y2 - y1) or 1e-9
        d = abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1) / den
        if d > dmax:
            dmax, idx = d, i
    if dmax > tol:
        return simplify(pts[: idx + 1], tol)[:-1] + simplify(pts[idx:], tol)
    return [pts[0], pts[-1]]


courses_raw = json.load(open(os.path.join(RAW, "courses.json")))["elements"]
features = json.load(open(os.path.join(RAW, "features.json")))["elements"]

# --- group courses by canonical name ---------------------------------------
groups = defaultdict(list)
for el in courses_raw:
    t = el.get("tags", {})
    name = t.get("name")
    if not name or EXCLUDE.search(name):
        continue
    canon = MERGE.get(name.lower(), tidy_name(name))
    rings = [r for r in rings_of(el) if len(r) >= 4]
    if not rings:
        continue
    groups[canon].append((el, rings))

# --- index features ---------------------------------------------------------
feat = []
for f in features:
    g = f.get("geometry")
    if not g:
        continue
    pts = [(p["lon"], p["lat"]) for p in g]
    feat.append((f["tags"], pts, centroid(pts)))

courses, geometries, card_geometries = [], {}, {}
for canon, items in groups.items():
    all_rings = [r for _, rs in items for r in rs]
    area = sum(ring_area_m2(r) for r in all_rings)
    if area < 15000:  # < 1.5 ha: practice areas / mis-tags
        continue
    tags = {}
    for el, _ in sorted(items, key=lambda it: -sum(ring_area_m2(r) for r in it[1])):
        for k, v in el.get("tags", {}).items():
            tags.setdefault(k, v)
    bb = bbox([p for r in all_rings for p in r])

    inside = []
    for ftags, pts, c in feat:
        if not (bb[0] <= c[0] <= bb[2] and bb[1] <= c[1] <= bb[3]):
            continue
        if any(pip(c, r) for r in all_rings):
            inside.append((ftags, pts))

    holes = [(t, p) for t, p in inside if t.get("golf") == "hole"]
    refs = {}
    for t, p in holes:
        ref = t.get("ref")
        key = ref if ref else f"_{len(refs)}"
        par = t.get("par")
        try:
            par = int(par)
        except (TypeError, ValueError):
            par = None
        dist = t.get("dist") or t.get("distance")
        try:
            dist = float(re.sub(r"[^0-9.]", "", dist)) if dist else None
        except ValueError:
            dist = None
        refs.setdefault(key, {"par": par, "len": dist or line_len_m(p)})

    n_holes = len(refs)
    pars = [h["par"] for h in refs.values()]
    par_total = sum(pars) if n_holes and all(pars) else None
    length = round(sum(h["len"] for h in refs.values()) / 10) * 10 if n_holes else None
    count = lambda kind: sum(1 for t, _ in inside if t.get("golf") == kind)

    lon, lat = centroid([p for r in all_rings for p in r])
    slug = slugify(canon)
    # disambiguate duplicate slugs
    base, i = slug, 2
    while any(c["slug"] == slug for c in courses):
        slug, i = f"{base}-{i}", i + 1

    courses.append({
        "slug": slug,
        "name": canon,
        "lat": round(lat, 5),
        "lng": round(lon, 5),
        "areaHa": round(area / 10000, 1),
        "website": tags.get("website") or tags.get("contact:website") or tags.get("url"),
        "phone": tags.get("phone") or tags.get("contact:phone"),
        "osm": [f"{el['type']}/{el['id']}" for el, _ in items],
        "mapped": {
            "holes": n_holes or None,
            "par": par_total,
            "lengthMeters": length,
            "bunkers": count("bunker"),
            "water": count("water_hazard") + count("lateral_water_hazard"),
            "greens": count("green"),
        },
    })

    # --- geometry for SVG drawing: project to local metres, normalise -------
    lat0 = math.radians(lat)
    kx, ky = 111320 * math.cos(lat0), 110540
    proj = lambda pts: [((x - lon) * kx, -(y - lat) * ky) for x, y in pts]
    shapes = {"outline": [proj(r) for r in all_rings]}
    for kind in ("fairway", "green", "bunker", "tee", "water_hazard", "lateral_water_hazard", "hole"):
        shapes[kind] = [proj(p) for t, p in inside if t.get("golf") == kind]
    allp = [p for r in shapes["outline"] for p in r]
    minx, miny = min(p[0] for p in allp), min(p[1] for p in allp)
    maxx, maxy = max(p[0] for p in allp), max(p[1] for p in allp)
    span = max(maxx - minx, maxy - miny) or 1
    scale = 1000 / span
    tol = span / 600

    def to_path(pts, closed, t=tol, fmt="{:.1f}"):
        s = simplify(pts, t)
        d = "M" + " L".join(f"{fmt.format((x - minx) * scale)} {fmt.format((y - miny) * scale)}" for x, y in s)
        return d + ("Z" if closed else "")

    # Coarse version for cards/lists: integer coords, heavier simplification, no small features.
    coarse = lambda pts: to_path(pts, True, span / 160, "{:.0f}")
    card_geometries[slug] = {
        "w": round((maxx - minx) * scale),
        "h": round((maxy - miny) * scale),
        "metersPerUnit": round(1 / scale, 4),
        "outline": [coarse(r) for r in shapes["outline"]],
        "fairways": [coarse(p) for p in shapes["fairway"]],
        "greens": [coarse(p) for p in shapes["green"]],
        "water": [coarse(p) for p in shapes["water_hazard"] + shapes["lateral_water_hazard"]],
        "bunkers": [], "tees": [], "holes": [],
    }

    geometries[slug] = {
        "w": round((maxx - minx) * scale, 1),
        "h": round((maxy - miny) * scale, 1),
        "metersPerUnit": round(1 / scale, 4),
        "outline": [to_path(r, True) for r in shapes["outline"]],
        "fairways": [to_path(p, True) for p in shapes["fairway"]],
        "greens": [to_path(p, True) for p in shapes["green"]],
        "bunkers": [to_path(p, True) for p in shapes["bunker"]],
        "tees": [to_path(p, True) for p in shapes["tee"]],
        "water": [to_path(p, True) for p in shapes["water_hazard"] + shapes["lateral_water_hazard"]],
        "holes": [to_path(p, False) for p in shapes["hole"]],
    }

courses.sort(key=lambda c: c["name"])
os.makedirs(os.path.join(OUT, "data", "geometry"), exist_ok=True)
json.dump(courses, open(os.path.join(OUT, "data", "courses.base.json"), "w"), ensure_ascii=False, indent=1)
json.dump(card_geometries, open(os.path.join(OUT, "data", "geometry-cards.json"), "w"), ensure_ascii=False, separators=(",", ":"))
for slug, g in geometries.items():
    json.dump(g, open(os.path.join(OUT, "data", "geometry", f"{slug}.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print(len(courses), "courses;", sum(1 for c in courses if c["mapped"]["holes"]), "with mapped holes")
