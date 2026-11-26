# Bildverkstan – koncept och testplan (2026-11-26)

## Koncept (15 rader)

1. **Mål (en sak):** sätta en enkel kompositionsregel i en bild — symmetri, fokus (tyngdpunkt) och rytm/kontrast.
2. **Målgrupp/årskurs:** åk 7–9 (12–15 år), ämne Bild/Kreativt. Fyller den tunnaste cellen i katalogen: **Kreativt × 7–9 = 1 app** av 99 rader (admin-ytan 2026-11-26).
3. **Kärnmekanik (touch först):** tap på en form i bricklådan (aktivt verktyg, spökpreview) → tap på en ruta i ett 6×4-rutnätet lägger formen; tap på en lagd form tar bort den. Två vägar: bricka→ruta eller direkt på tom ruta (senaste formen). Mus på dator, WASD/pil ej behövs.
4. **Uppsdraget:** "Gör en bild som …" – 1–2 konkreta regler som kryssas av live med ✓ när bilden uppfyller dem. När alla kriterier sitter: stjärma, beröm (text + mp3), nästa uppdrag.
5. **Nivåer (svårighetsrotation, aldrig två nya saker):** nivå 1 spegelvänd om mittenlinjen (4–6 former), nivå 2 fokus — största formen i bildens mitt + minst 4 former, nivå 3 rytm (tre lika på rad) + kontrast (röd möter blå) + minst 5 former. Fem uppdrag per nivå, 15 totalt.
6. **5-minuterssession:** en nivå ≈ 1,5 min; "Spela igen" och nivåval på HUD:n.
7. **Belönning barnet kan berätta:** "Jag gjorde en spegelvänd bild och fick 15 stjärnor."
8. **Vad barnet lär:** att form, färg och placering styr vad en bild säger — symmetri gör den lugn, en stor form i mitten blir blickfång, upprepning blir rytm, rött mot blått blir kontrast.
9. **Lgr22:** BL.7-9.2.1 – "Former, färger och bildkompositioner samt deras betydelsebärande egenskaper och hur dessa kan användas i bildskapande arbete." (ordagrant, hämtad ur get_curriculum 2026-11-26).
10. **Varför det funkar på iPad:** allt är två tryck på stora ytor (celler ≥ 60 px, brickor ≥ 64 px), ingen dragning, ingen text som måste läsas för att spela (frågan läses upp), inget att rulla.
11. **Design:** papper + en accentfärg, allt ritat i kod (SVG/CSS), ingen tredjepartsresurs förutom kodsnutten, prefers-reduced-motion respekteras, ljud av/på-knapp 44 px.
12. **Kodsnutt:** `<script src="https://www.skolappar.com/kotten.js" defer></script>`, rapporterar round_start / round_done / level / hint / sound_off.
13. **Inga falska fakta:** reglerna är geometriska sanningar i bilden själv, verifierade av verify.cjs mot oberoende omräkning.
14. **Ingen tid, inga liv, inga konton, ingen reklam, inga länkar ut, inga barnuppgifter.**
15. **Källa för ordagrant-citat:** get_curriculum (skolappar MCP), punkt BL.7-9.2.1, hämtad denna körning.

## Testplan (mätbara krav, före bygge)

- **T1 Touch:** hela rundan (15 uppdrag) spelad med `Input.dispatchTouchEvent` på driftsatt URL; stjärnor räknas, kriterier bockas av. Undantag dokumenteras (koordinatklick = pointer-handler, ej multitouch).
- **T2 Fit:** `scrollHeight - innerHeight == 0` och `scrollWidth - innerWidth == 0` i 1024×768, 768×1024, 390×844, 1440×900 — mätt *efter* startskärmen är bortklickad.
- **T3 Tryckytor:** varje cell, bricka, knapp ≥ 44 px i alla fyra storlekarna.
- **T4 Verifiering:** `node verify.cjs` — oberoende omräkning av symmetri/fokus/rytm/kontrast, konstruktiv lösbarhet för alla 15 uppdrag, tom/trivial lösningsförbud (kriterierna uppfylls aldrig av en tom bild), röstdäckning (varje mening appen kan säga finns i lines.js), 0 fel.
- **T5 Röst:** ≥1 `.mp3`-anrop i webbläsaren under en spelad omgång (`performance.getEntriesByType('resource')`); talsyntes bara reserv. Allt som sägs står också skrivet.
- **T6 Felväg:** felaktig placering (bryter symmetrin) räknas, kriteriet kryssas inte, inget går förlorat; etter två missar pulsear hjälp (hint-event).
- **T7 Guide:** inget konto/cookies/annons/tredjepartsresurs (utom kotten.js), `lang="sv"`, du-formen, viewport-fit, touch-action: manipulation, aria-label, ≥18 px text i spelbilden.
- **T8 Katalog:** kortbild 1200×900 spelmoment (inget pålagt), rad med exakt en ämne/årskurs/typ-enhet, BL.7-9.2.1 satt, `check_app` ≥15.

## Validering (annan agent, go/no-go)

Körs med `hermes -z` (fallback: skriftlig egen hård granskning — delegate_task finns inte i den här miljön). Svar skrivs in i avsnittet nedan.
## Validering av annan agent (2026-11-26) – NO-GO först, sedan åtgärdad
Kritik: (1) nivå 2:s regel "den största formen" syntes inte i bilden – formerna ritades lika stora,
så eleven kunde bara gissa; (2) ingen nivå träffade det *betydelsebärande* i BL.7-9.2.1 – appen
tränade regler, inte vad en bild förmedlar; (3) verifieraren hade ett gyllene bräde märkt "true"
som faktiskt gav false och en tautologisk min-kontroll.

Åtgärder: storleken följer nu vikten (kvadrat störst, cirkel mellan, triangel minst) så regeln syns;
efter varje klar nivå kommer en betydelsefråga – barnets egen bild och en omkastad variant sida vid
sida, "vilken bild känns lugnast?", båda svaren accepteras och besvaras med vad bilden bär (ingen
poäng, ingen dom); gyllene brädet rättat, tautologin ersatt av en riktig min-kontroll, och
verifieraren söker nu själv lösningar (24 omstarter × 3000 drag per uppdrag) i stället för att lita
på de sparade lösningarna.
