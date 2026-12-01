#!/usr/bin/env python3
"""Lägger Bildverkstan i katalogen (pending), sätter bild och Lgr22-punkt."""
import json, sys
sys.path.insert(0, "/opt/data/projects/skolappar-next")
import mcp

LONG = (
    "Bildverkstan tränar bildkomposition och formers och färgers betydelsebärande egenskaper i bild åk 7–9 "
    "(BL.7-9.2.1). Eleven trycker på en form och en färg i bricklådan och sedan på en ruta i bilden – två tryck, "
    "ingen dragning. Ett tryck på en lagd form tar bort den.\n\n"
    "Varje uppdrag ger en regel i taget och kriterierna bockas av live medan bilden byggs. Nivå 1 – symmetri: "
    "varje form ska ha en tvilling på andra sidan mittenlinjen, så bilden blir spegelvänd. Nivå 2 – fokus: den "
    "största formen ska ligga i bildens mittfält, där blicken landar först. Nivå 3 – rytm och kontrast: tre lika "
    "former på rad skapar rytm, och rött som möter blått skapar kontrast.\n\n"
    "Fel kostar ingenting: en form som bryter regeln räknas bara inte, kriteriet förblir obockat och eleven kan "
    "flytta eller ta bort den. Efter nio sekunder utan framsteg pulserar en ledtråd som visar var nästa form passar. "
    "När alla kriterier sitter skrivs regeln ut och läses upp – till exempel ”Spegelbild: varje form har en tvilling "
    "på andra sidan mitten.” – och eleven får en stjärna.\n\n"
    "Efter varje nivå jämför eleven sin egen bild med en omkastad variant och väljer vilken som känns lugnast. Båda "
    "svaren accepteras, och appen berättar vad skillnaden förmedlar: den ordnade bilden känns ofta lugn, den lekfulla "
    "har mer rörelse. Det är den betydelsebärande delen av kunskapskravet – att form, färg och placering styr vad en "
    "bild säger.\n\n"
    "15 uppdrag i tre nivåer, 15 stjärnor, ingen tid och inga liv. Allt som sägs finns också som färdig svensk "
    "röstfil och står skrivet, så appen fungerar med ljudet avstängt. Allt ryms på en skärm utan scroll, alla "
    "tryckytor är minst 44 px, och inget hämtas från andra webbplatser. Ingen inloggning, ingen reklam, inga länkar "
    "ut och inga uppgifter om barn sparas."
)

KAT = [
    "a01528bc-16c4-40c6-89ef-afbff139f2a2",  # Kreativt (subject)
    "db083a07-7a67-4012-9fab-a547ea955e49",  # 7–9 (age)
    "0d9fb3f2-c3de-4685-938b-210d0c85ab08",  # Spel (app_type)
    "39d19ce9-f042-49e5-bbb0-b32a742e715c",  # Alla enheter (device)
]

args = {
    "title": "Bildverkstan – symmetri, fokus och rytm",
    "description": "Bygg en bild som följer en kompositionsregel: spegelvänd kring mitten, största formen i mitten, tre lika på rad med rött mot blått. Bild åk 7–9.",
    "url": "https://bildverkstan.shipholm.dev",
    "long_description": LONG,
    "image_url": "https://bildverkstan.shipholm.dev/kort.png",
    "status": "pending",
    "category_ids": KAT,
    "creator_name": "Magnus Froste",
}
res = mcp.call("create_app", args, admin=True)
print("CREATE:", json.dumps(res, ensure_ascii=False)[:900])
aid = (res.get("app") or res or {}).get("id") if isinstance(res, dict) else None
if not aid:
    lst = mcp.call("list_apps", {"limit": 200}, admin=True)
    rows = lst["result"] if isinstance(lst, dict) and isinstance(lst.get("result"), list) else lst
    for a in rows:
        if a.get("title", "").startswith("Bildverkstan"):
            aid = a["id"]
print("ID:", aid)
if aid:
    print("UPDATE:", json.dumps(mcp.call("update_app", {"id": aid, "curriculum_ids": ["BL.7-9.2.1"]}, admin=True), ensure_ascii=False)[:400])
    print("IMAGE:", json.dumps(mcp.call("set_app_image", {"id": aid, "image_url": "https://bildverkstan.shipholm.dev/kort.png"}, admin=True), ensure_ascii=False)[:400])
