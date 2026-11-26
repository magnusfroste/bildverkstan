/* Bildverkstan – datatabell. Allt som appen kan SÄGA ligger i SPEECH
   och synthetiseras av generate.py → mp3 till ljud/. verify.cjs
   kontrollerar att varje mening appen talar finns i tabellen. */
window.BV = {
  kol: 6,
  rad: 4,
  /* vikt: kvadrat är "störst" (störst = högst vikt) */
  former: [
    { id: "kvadrat", vikt: 3 },
    { id: "cirkel", vikt: 2 },
    { id: "triangel", vikt: 1 }
  ],
  farger: ["rod", "gul", "bla"],

  nivaer: [
    {
      niva: 1,
      instr: "Gör en bild som är spegelvänd om mittenlinjen.",
      berom: "Bra! Vänster sida speglar höger sida.",
      regel: "Spegelbild: varje form har en tvilling på andra sidan mitten.",
      klartTal: "Nivå 1 klar. Fem stjärnor!",
      krav: ["spegel", "min"]
    },
    {
      niva: 2,
      instr: "Låt den största formen sitta mitt i bilden.",
      berom: "Bra! Den stora formen sitter i mitten.",
      regel: "Fokus: när den stora formen sitter i mitten blir blicken dragen dit.",
      klartTal: "Nivå 2 klar. Fem stjärnor!",
      krav: ["fokus", "min"]
    },
    {
      niva: 3,
      instr: "Gör tre lika former på rad och låt rött möta blått.",
      berom: "Bra! Tre i rad, och rött möter blått.",
      regel: "Rytm av upprepning, kontrast av färg som möts kant i kant.",
      klartTal: "Nivå 3 klar. Fem stjärnor!",
      krav: ["rytm", "kontrast", "min"]
    }
  ],

  kravText: {
    spegel: "Spegelvänd om mittenlinjen",
    fokus: "Den största formen sitter i mitten",
    rytm: "Tre lika former på rad",
    kontrast: "Rött möter blått"
  },

  slutTal: "Alla nivåer klara! Femton stjärnor!",
  tipsTal: "Kika hit.",

  /* Efter varje nivå: en betydelsefråga om känsla – eget verk till vänster,
     omkastad variant till höger. Inget rätt svar, inga stjärnor, bara ord
     om vad bilden bär (BL.7-9.2.1: betydelsebärande egenskaper). */
  reflektion: {
    fraga: "Vilken bild känns lugnast? Vänster eller höger?",
    vanster: "Den ordnade bilden känns ofta lugnast. Bra öga!",
    hoger: "Den lekfulla bilden har mer rörelse. Det finns inget rätt – olika bildkänslor!"
  },

  /* 15 uppdrag: 5 per nivå. min = minsta antal former.
     losning = en konstruktiv lösning (bevisar lösbarhet, används av hint). */
  uppdrag: [
    /* nivå 1 – spegelvänd (antal blir alltid jämnt: par på andra sidan mitten) */
    { niva: 1, min: 4, losning: [
      { x: 0, y: 0, f: "cirkel", farg: "rod" }, { x: 5, y: 0, f: "cirkel", farg: "rod" },
      { x: 2, y: 2, f: "kvadrat", farg: "bla" }, { x: 3, y: 2, f: "kvadrat", farg: "bla" } ] },
    { niva: 1, min: 4, losning: [
      { x: 1, y: 1, f: "triangel", farg: "gul" }, { x: 4, y: 1, f: "triangel", farg: "gul" },
      { x: 0, y: 3, f: "kvadrat", farg: "rod" }, { x: 5, y: 3, f: "kvadrat", farg: "rod" } ] },
    { niva: 1, min: 6, losning: [
      { x: 0, y: 1, f: "kvadrat", farg: "bla" }, { x: 5, y: 1, f: "kvadrat", farg: "bla" },
      { x: 1, y: 2, f: "cirkel", farg: "gul" }, { x: 4, y: 2, f: "cirkel", farg: "gul" },
      { x: 2, y: 0, f: "triangel", farg: "rod" }, { x: 3, y: 0, f: "triangel", farg: "rod" } ] },
    { niva: 1, min: 6, losning: [
      { x: 0, y: 0, f: "triangel", farg: "rod" }, { x: 5, y: 0, f: "triangel", farg: "rod" },
      { x: 1, y: 3, f: "cirkel", farg: "bla" }, { x: 4, y: 3, f: "cirkel", farg: "bla" },
      { x: 2, y: 1, f: "kvadrat", farg: "gul" }, { x: 3, y: 1, f: "kvadrat", farg: "gul" } ] },
    { niva: 1, min: 6, losning: [
      { x: 0, y: 2, f: "cirkel", farg: "rod" }, { x: 5, y: 2, f: "cirkel", farg: "rod" },
      { x: 1, y: 0, f: "kvadrat", farg: "bla" }, { x: 4, y: 0, f: "kvadrat", farg: "bla" },
      { x: 2, y: 3, f: "triangel", farg: "gul" }, { x: 3, y: 3, f: "triangel", farg: "gul" } ] },

    /* nivå 2 – fokus: alla "största" former (kvadrat, vikt 3) i mittfältet 2–3 × 1–2 */
    { niva: 2, min: 4, losning: [
      { x: 2, y: 1, f: "kvadrat", farg: "rod" }, { x: 0, y: 0, f: "cirkel", farg: "bla" },
      { x: 5, y: 3, f: "triangel", farg: "gul" }, { x: 4, y: 0, f: "cirkel", farg: "gul" } ] },
    { niva: 2, min: 4, losning: [
      { x: 3, y: 2, f: "kvadrat", farg: "bla" }, { x: 1, y: 3, f: "cirkel", farg: "rod" },
      { x: 0, y: 1, f: "triangel", farg: "rod" }, { x: 5, y: 0, f: "cirkel", farg: "gul" } ] },
    { niva: 2, min: 5, losning: [
      { x: 2, y: 2, f: "kvadrat", farg: "gul" }, { x: 0, y: 2, f: "cirkel", farg: "bla" },
      { x: 5, y: 1, f: "cirkel", farg: "rod" }, { x: 1, y: 0, f: "triangel", farg: "rod" },
      { x: 4, y: 3, f: "cirkel", farg: "gul" } ] },
    { niva: 2, min: 5, losning: [
      { x: 3, y: 1, f: "kvadrat", farg: "rod" }, { x: 0, y: 0, f: "triangel", farg: "bla" },
      { x: 2, y: 3, f: "cirkel", farg: "gul" }, { x: 5, y: 2, f: "cirkel", farg: "rod" },
      { x: 1, y: 3, f: "triangel", farg: "gul" } ] },
    { niva: 2, min: 6, losning: [
      { x: 2, y: 1, f: "kvadrat", farg: "bla" }, { x: 3, y: 2, f: "kvadrat", farg: "rod" },
      { x: 0, y: 0, f: "cirkel", farg: "gul" }, { x: 5, y: 0, f: "cirkel", farg: "rod" },
      { x: 1, y: 3, f: "triangel", farg: "bla" }, { x: 4, y: 3, f: "cirkel", farg: "gul" } ] },

    /* nivå 3 – rytm (tre lika på rad) + kontrast (rött kant i kant med blått) */
    { niva: 3, min: 5, losning: [
      { x: 0, y: 0, f: "cirkel", farg: "rod" }, { x: 1, y: 0, f: "cirkel", farg: "rod" },
      { x: 2, y: 0, f: "cirkel", farg: "rod" }, { x: 1, y: 1, f: "kvadrat", farg: "bla" },
      { x: 4, y: 2, f: "triangel", farg: "gul" } ] },
    { niva: 3, min: 5, losning: [
      { x: 0, y: 1, f: "triangel", farg: "bla" }, { x: 1, y: 1, f: "triangel", farg: "bla" },
      { x: 2, y: 1, f: "triangel", farg: "bla" }, { x: 1, y: 2, f: "kvadrat", farg: "rod" },
      { x: 4, y: 3, f: "cirkel", farg: "gul" } ] },
    { niva: 3, min: 6, losning: [
      { x: 2, y: 0, f: "kvadrat", farg: "rod" }, { x: 3, y: 0, f: "kvadrat", farg: "rod" },
      { x: 4, y: 0, f: "kvadrat", farg: "rod" }, { x: 3, y: 1, f: "triangel", farg: "bla" },
      { x: 0, y: 3, f: "cirkel", farg: "gul" }, { x: 5, y: 3, f: "cirkel", farg: "bla" } ] },
    { niva: 3, min: 6, losning: [
      { x: 5, y: 0, f: "cirkel", farg: "rod" }, { x: 5, y: 1, f: "cirkel", farg: "rod" },
      { x: 5, y: 2, f: "cirkel", farg: "rod" }, { x: 4, y: 1, f: "kvadrat", farg: "bla" },
      { x: 1, y: 0, f: "triangel", farg: "gul" }, { x: 2, y: 3, f: "kvadrat", farg: "gul" } ] },
    { niva: 3, min: 7, losning: [
      { x: 1, y: 2, f: "triangel", farg: "bla" }, { x: 2, y: 2, f: "triangel", farg: "bla" },
      { x: 3, y: 2, f: "triangel", farg: "bla" }, { x: 2, y: 1, f: "kvadrat", farg: "rod" },
      { x: 0, y: 0, f: "cirkel", farg: "gul" }, { x: 5, y: 0, f: "cirkel", farg: "rod" },
      { x: 0, y: 3, f: "kvadrat", farg: "gul" } ] }
  ],

  /* allt appen talar – plus beröm/regel/tips per nivå, genereras till
     SPEECH nedan så att generate.py plockar exakt det som säges. */
  SPEECH: [
    "Gör en bild som är spegelvänd om mittenlinjen.",
    "Låt den största formen sitta mitt i bilden.",
    "Gör tre lika former på rad och låt rött möta blått.",
    "Bra! Vänster sida speglar höger sida.",
    "Bra! Den stora formen sitter i mitten.",
    "Bra! Tre i rad, och rött möter blått.",
    "Spegelbild: varje form har en tvilling på andra sidan mitten.",
    "Fokus: när den stora formen sitter i mitten blir blicken dragen dit.",
    "Rytm av upprepning, kontrast av färg som möts kant i kant.",
    "Nivå 1 klar. Fem stjärnor!",
    "Nivå 2 klar. Fem stjärnor!",
    "Nivå 3 klar. Fem stjärnor!",
    "Alla nivåer klara! Femton stjärnor!",
    "Kika hit.",
    "Vilken bild känns lugnast? Vänster eller höger?",
    "Den ordnade bilden känns ofta lugnast. Bra öga!",
    "Den lekfulla bilden har mer rörelse. Det finns inget rätt – olika bildkänslor!"
  ]
};