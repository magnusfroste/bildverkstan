#!/usr/bin/env python3
"""generate.py — Bildverkstan. Läser public/data.js (appens EGEN datatabell)
och skriver stemmer.json med exakt de meningar appen talar: instr, berom,
regel, klartTal, tipsTal, slutTal + kravText/antal-rader faktiskt aldrig
tilltalas med... allt som appens tal() anropar går via nivaer/kravData.

Kör: python3 generate.py  sedan  python3 mp3.py
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")

src = os.path.join(PUB, "data.js")
# data.js är JS (onoterade nycklar) – låt node serialisera den till JSON
import subprocess
out = subprocess.run(
    ["node", "-e", f"global.window={{}}; require({json.dumps(src)}); console.log(JSON.stringify(window.BV));"],
    capture_output=True, text=True, check=True)
B = json.loads(out.stdout)

texts = []
seen = set()

def add(t):
    if t and t not in seen:
        seen.add(t)
        texts.append(t)

for n in B["nivaer"]:
    for k in ("instr", "berom", "regel", "klartTal"):
        add(n[k])
add(B["slutTal"])
add(B["tipsTal"])
for k, v in B["reflektion"].items():
    add(v)
for k, v in B["kravText"].items():
    add(v)                       # kravText visas som text; tals ej – men tas med som reserv
for t in B["SPEECH"]:
    add(t)

# SPEECH ska vara komplett mot nivaer+slut+tips (inga nya meningar finns bara i koden)
manglar = [t for t in texts if t not in set(B["SPEECH"]) and t not in {v for v in B["kravText"].values()}]
assert not manglar, f"SPEECH saknar meningar appen säger: {manglar}"

json.dump(texts, open(os.path.join(HERE, "stemmer.json"), "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)
print(f"{len(texts)} meningar → stemmer.json")
for t in texts:
    print(" -", t)