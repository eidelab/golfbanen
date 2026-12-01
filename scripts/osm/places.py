"""Reverse-geocode course centroids to municipality + county via Nominatim (1 req/s).
Usage: python3 -I scripts/osm/places.py <project-dir>"""
import json, sys, time, urllib.request, os
P = sys.argv[1]
courses = json.load(open(os.path.join(P, "data/courses.base.json")))
out_path = os.path.join(P, "data/places.json")
places = json.load(open(out_path)) if os.path.exists(out_path) else {}
for c in courses:
    if c["slug"] in places:
        continue
    url = f"https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={c['lat']}&lon={c['lng']}&zoom=10&accept-language=no"
    req = urllib.request.Request(url, headers={"User-Agent": "golfbanen-dataset/0.1"})
    try:
        a = json.load(urllib.request.urlopen(req, timeout=20)).get("address", {})
        places[c["slug"]] = {
            "municipality": a.get("municipality") or a.get("city") or a.get("town") or a.get("village"),
            "county": a.get("county") or a.get("state"),
        }
    except Exception as e:
        print("fail", c["slug"], e)
    time.sleep(1.1)
json.dump(places, open(out_path, "w"), ensure_ascii=False, indent=1)
print(len(places))
