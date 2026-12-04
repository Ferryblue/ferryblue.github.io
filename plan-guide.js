"use strict";
/* Statischer Wochenplan aus «Deine Beinaufbau-Woche». Kein Einfluss auf localStorage. */

const GUIDE_SESSIONS = {
  Mo: {
    heading: "Montag · Beine A · Quads-Fokus",
    intro: "Schwerer Start in die Woche: viel Quadrizeps, dazu Beinbeuger und Waden. Etwa 90 Minuten inklusive Cardio-Ausklang.",
    items: [
      { lead: "10 Min.", title: "Aufwärmen", detail: "5 Min. locker Velo, Hüft- und Sprunggelenk-Mobilität, dann 2–3 Aufwärmsätze Hack Squat (50 %, 70 %, 85 % vom Arbeitsgewicht)" },
      { lead: "4 × 6–8", title: "Hack Squat (oder tiefe Kniebeuge an der Smith-Maschine)", detail: "RIR 1–2 · Pause 3 Min. · So tief, wie es sauber geht · 2 Sek. runter" },
      { lead: "3 × 10–12", title: "Beinpresse", detail: "RIR 1 · Pause 2–3 Min. · Füsse mittig, tief runter, Becken bleibt am Polster" },
      { lead: "3 × 12–15", title: "Beinstrecker", detail: "RIR 0–1 · Pause 90 Sek. · Lehne weit zurück für mehr Dehnung · letzter Satz: 5 Sek. Pause, noch 3–4 Wiederholungen" },
      { lead: "3 × 10–12", title: "Sitzende Beinbeuger", detail: "RIR 1 · Pause 90 Sek. · Rückweg langsam, 3 Sek." },
      { lead: "4 × 8–12", title: "Wadenheben stehend", detail: "RIR 0–1 · Pause 90 Sek. · Unten 2 Sek. halten, oben ganz hoch" },
      { lead: "3 × 10–15", title: "Kabel-Crunch", detail: "RIR 1 · Pause 60 Sek. · Rücken einrollen, nicht mit den Armen ziehen" },
      { lead: "10–15 Min.", title: "Cardio-Ausklang", detail: "Zügig gehen oder Velo, du kannst dich noch unterhalten (Zone 2)" },
    ],
  },
  Di: {
    heading: "Dienstag · Oberkörper A · Brust, Schultern, Arme",
    intro: "Alles ohne ziehende Rückenübungen. Dauer ca. 90 Minuten inklusive 20 Minuten Cardio.",
    items: [
      { lead: "10 Min.", title: "Aufwärmen", detail: "3 Min. Velo, Schulterkreisen, Aussenrotation mit dem Band, 2 Aufwärmsätze Schrägbank" },
      { lead: "4 × 8–12", title: "Schrägbank-Drücken mit Kurzhanteln (30°)", detail: "RIR 1–2 · Pause 2–3 Min. · Ellbogen ca. 45° zum Körper, 2 Sek. runter" },
      { lead: "3 × 12–20", title: "Seitheben (Kurzhantel oder Kabel)", detail: "RIR 0–1 · Pause 90 Sek. · Leichtes Gewicht, Ellbogen leicht gebeugt" },
      { lead: "3 × 8–12", title: "Schulterdrücken sitzend (Maschine oder Kurzhanteln)", detail: "RIR 1–2 · Pause 2 Min." },
      { lead: "3 × 10–15", title: "Trizeps-Pushdown am Kabel", detail: "RIR 1 · Pause 90 Sek. · Oberarme bleiben still am Körper" },
      { lead: "3 × 10–12", title: "Schrägbank-Curls", detail: "RIR 1 · Pause 90 Sek. · Unten voll strecken" },
      { lead: "2 × 15–20", title: "Face Pull, leicht", detail: "RIR 3+ · Pause 60 Sek. · Seil auf Stirnhöhe, Ellbogen hoch, nach aussen drehen, nicht rudern" },
      { lead: "20 Min.", title: "Cardio", detail: "Schräg gehen am Laufband oder Crosstrainer, locker bis zügig (Zone 2)" },
    ],
  },
  Mi: {
    heading: "Mittwoch · Beine B · Hamstrings und Gesäss",
    intro: "Hüftstreckung und Beinbeuger im Fokus. Dauer ca. 85 Minuten.",
    items: [
      { lead: "10 Min.", title: "Aufwärmen", detail: "Velo, Glute Bridges, Hüftbeuger dehnen, 2 Aufwärmsätze RDL" },
      { lead: "4 × 8–10", title: "Rumänisches Kreuzheben (RDL), mässiges Gewicht", detail: "RIR 2 · Pause 2–3 Min. · Hüfte nach hinten, Stange nah am Bein, Rücken neutral · Straps erlaubt" },
      { lead: "4 × 8–12", title: "Hip Thrust", detail: "RIR 1–2 · Pause 2 Min. · Oben 1 Sek. halten, Kinn leicht zur Brust" },
      { lead: "4 × 10–15", title: "Sitzende Beinbeuger", detail: "RIR 0–1 · Pause 90–120 Sek. · Maschine so einstellen, dass der Beinbeuger gedehnt startet" },
      { lead: "3 × 15–20", title: "Hüft-Abduktion (Superset mit Adduktion)", detail: "RIR 1–2 · direkt weiter zur Adduktion, dann 60 Sek. Pause" },
      { lead: "3 × 12–15", title: "Hüft-Adduktion (Superset mit Abduktion)", detail: "RIR 1–2 · Innenseite Oberschenkel, kontrolliert" },
      { lead: "4 × 12–20", title: "Wadenheben sitzend", detail: "RIR 0–1 · Pause 90 Sek. · Langsam, volle Dehnung unten" },
      { lead: "3 × 10–15", title: "Beinheben im Armstütz (oder hängendes Knieheben)", detail: "RIR 1 · Pause 60 Sek. · Schultern locker, nicht hochziehen" },
      { lead: "10 Min.", title: "Cardio-Ausklang", detail: "Zone 2, zügig gehen oder Velo" },
    ],
  },
  Do: {
    heading: "Donnerstag · Ruhetag",
    intro: "Hier wachsen deine Beine. Kein Gewichtetraining, dafür Bewegung auf lockerem Niveau.",
    items: [
      { lead: "8'000–10'000", title: "Schritte über den Tag", detail: "Spaziergang statt Sofa, das hilft beim Bauchfett und bei der Erholung" },
      { lead: "10 Min.", title: "Mobility", detail: "Hüfte, Waden, Quads dehnen, Schaumstoffrolle auf Oberschenkeln" },
      { lead: "Essen", title: "Protein bleibt gleich", detail: "Kohlenhydrate etwas runter, siehe Ernährung" },
    ],
  },
  Fr: {
    heading: "Freitag · Beine C · Kniebeuge und Volumen",
    intro: "Zweiter schwerer Quad-Tag der Woche, mit einbeiniger Arbeit. Dauer ca. 90 Minuten.",
    items: [
      { lead: "10 Min.", title: "Aufwärmen", detail: "Velo, Bodyweight-Kniebeugen, Sprunggelenk-Mobilität, 3 Aufwärmsätze Kniebeuge" },
      { lead: "4 × 6–8", title: "Kniebeuge (Langhantel oder Smith-Maschine), tief", detail: "RIR 1–2 · Pause 3 Min. · Stange locker auf dem Rücken, Hände nicht krampfhaft nach vorn ziehen" },
      { lead: "3 × 8–10 pro Bein", title: "Bulgarian Split Squat mit Kurzhanteln", detail: "RIR 1–2 · Pause 2 Min. · Rumpf leicht vorgeneigt: mehr Gesäss, aufrecht: mehr Quads" },
      { lead: "3 × 15–20", title: "Beinstrecker", detail: "RIR 0–1 · Pause 90 Sek. · Letzter Satz als Drop-Set: Gewicht ca. 30 % runter, weiter bis zum Limit" },
      { lead: "3 × 12–15", title: "Sitzende Beinbeuger", detail: "RIR 1 · Pause 90 Sek." },
      { lead: "4 × 10–15", title: "Wadenheben stehend", detail: "RIR 0–1 · Pause 90 Sek. · Tiefe Dehnung unten" },
      { lead: "3 × 45–60 Sek.", title: "Plank", detail: "Pause 60 Sek. · Rippen runter, Po leicht anspannen" },
      { lead: "10–15 Min.", title: "Cardio-Ausklang", detail: "Zone 2" },
    ],
  },
  Sa: {
    heading: "Samstag · Oberkörper B · Pump und Haltung",
    intro: "Mehr Isolation und Pump, dazu der Haltungsblock für Schultern und oberen Rücken. Dauer ca. 90 Minuten.",
    items: [
      { lead: "10 Min.", title: "Aufwärmen", detail: "3 Min. Velo, Schulterkreisen, Band-Aussenrotation, 2 Aufwärmsätze Brustpresse" },
      { lead: "3 × 8–10", title: "Brustpresse an der Maschine, flach", detail: "RIR 1 · Pause 2 Min." },
      { lead: "2 × 12–15", title: "Pec-Deck (Butterfly)", detail: "RIR 0–1 · Pause 90 Sek. · Unten gut dehnen" },
      { lead: "3 × 12–20", title: "Kabel-Seitheben, einarmig", detail: "RIR 0–1 · 60 Sek. Pause pro Seite" },
      { lead: "3 × 15–20", title: "Reverse Pec-Deck", detail: "RIR 1 · Pause 90 Sek. · Ellbogen auf Schulterhöhe, leichter Zug, nicht nach hinten reissen" },
      { lead: "3 × 10–15", title: "Überkopf-Trizepsstrecken am Kabel", detail: "RIR 1 · Pause 90 Sek. · Spürst du Spannung unter der Achsel statt im Trizeps, tausche gegen Pushdown" },
      { lead: "2 × 10–12", title: "Hammer Curls", detail: "RIR 1 · Pause 60 Sek." },
      { lead: "3 × 15–20", title: "Face Pull, leicht", detail: "RIR 3+ · Pause 60 Sek. · Haltungsblock" },
      { lead: "25 Min.", title: "Cardio", detail: "Zone 2, schräg gehen oder Velo" },
    ],
  },
  So: {
    heading: "Sonntag · Bonus · Waden, Adduktoren, Gesäss-Pump",
    intro: "Leichte Bonus-Einheit ohne schwere Grundübungen, damit der Montag frisch bleibt. Dauer ca. 75 Minuten. Fühlst du dich nach dem Samstag platt oder hast du schlecht geschlafen, mach daraus einen Ruhetag mit 45 Minuten Spaziergang.",
    items: [
      { lead: "10 Min.", title: "Mobility und Aufwärmen", detail: "Hüfte, Waden, Schultern" },
      { lead: "25 Min.", title: "Spaziergang oder Velo", detail: "Zone 2, draussen wenn möglich" },
      { lead: "4 × 12–20", title: "Wadenheben stehend", detail: "RIR 1–2 · Pause 60–90 Sek." },
      { lead: "3 × 12–15", title: "Hüft-Adduktion", detail: "RIR 2 · Pause 60 Sek." },
      { lead: "3 × 15–20", title: "Hüft-Abduktion", detail: "RIR 2 · Pause 60 Sek." },
      { lead: "3 × 15–20", title: "Hip Thrust, leicht", detail: "RIR 3 · Pause 60 Sek. · Nur Pump, kein Kampf" },
      { lead: "3 × 30 Sek.", title: "Seitstütz pro Seite", detail: "Pause 45 Sek." },
    ],
  },
};

const GUIDE_WEEK = [
  ["Mo 7.12.", "Beine A · Quads-Fokus"],
  ["Di 8.12.", "Oberkörper A · Brust, Schultern, Arme"],
  ["Mi 9.12.", "Beine B · Hamstrings, Gesäss"],
  ["Do 10.12.", "Ruhetag · Schritte und Mobility"],
  ["Fr 11.12.", "Beine C · Kniebeuge, Volumen"],
  ["Sa 12.12.", "Oberkörper B · Pump, Haltung"],
  ["So 13.12.", "Bonus · Waden, Adduktoren, Pump"],
];

const GUIDE_VOLUME = [
  ["Quadrizeps", "20", "Mo, Fr"],
  ["Hamstrings", "14", "Mo, Mi, Fr"],
  ["Gesäss, direkt", "13", "Mi, So"],
  ["Waden", "16", "Mo, Mi, Fr, So"],
  ["Adduktoren", "6", "Mi, So"],
  ["Brust", "9", "Di, Sa"],
  ["Seitliche Schulter", "6", "Di, Sa"],
  ["Hintere Schulter", "3 + 5 leicht", "Sa, Di"],
  ["Trizeps", "6", "Di, Sa"],
  ["Bizeps", "5", "Di, Sa"],
];

const GUIDE_EMG = [
  { label: "Latzug", value: 59.5, display: "59.5 %" },
  { label: "Pullover", value: 22.7, display: "22.7 %" },
  { label: "Trizeps liegend", value: 10.7, display: "10.7 %" },
  { label: "Bankdrücken", value: 6.6, display: "6.6 %", emphasis: true },
];

const GUIDE_PROGRESS = [
  { title: "Alles aufschreiben", detail: "Gewicht, Wiederholungen und RIR (wie viele Wiederholungen du noch geschafft hättest) jeder Übung." },
  { title: "Doppelte Progression", detail: "Schaffst du bei allen Sätzen die obere Wiederholungszahl mit dem Ziel-RIR, erhöhe nächstes Mal das Gewicht um etwa 2.5 bis 5 %. Das ist eine Faustregel." },
  { title: "Woche 1 etwas konservativ", detail: "Bei den schweren Grundübungen bleib bei RIR 2, damit du Maschinen, Sitzhöhe und Technik einstellen kannst. Isolationsübungen gehen näher ans Limit." },
  { title: "Wochen 2 bis 4", detail: "Wenn du dich gut erholst, füge bei einem Muskel pro Woche einen Satz hinzu. Fällt die Leistung, bleib beim Volumen." },
  { title: "Deload nach 4 bis 6 Wochen", detail: "Eine Woche mit ungefähr der halben Satzzahl, gleiche Gewichte. Etwa 6 Sätze pro Muskel und Woche reichen laut RP zum Halten der Muskelmasse." },
  { title: "Messen statt nur wiegen", detail: "Einmal pro Woche am Morgen Oberschenkel- und Bauchumfang messen und ein Foto machen. Kreatin kann das Gewicht um etwas Wasser erhöhen, das ist kein Fett." },
];

const GUIDE_SAMPLE = [
  ["Morgens", "80 g Haferflocken, 250 g Magerquark, Banane, Beeren, 1 EL Nussmus", "ca. 41 g"],
  ["Mittags", "200 g Poulet-Brust, 250 g Reis oder Kartoffeln gekocht, Gemüse, 1 TL Rapsöl", "ca. 51 g"],
  ["1–2 Std. vor Training", "Reiswaffeln oder Vollkornbrot mit Honig, Banane, optional Kaffee", "ca. 8 g"],
  ["Nach Training", "Shake mit 30 g Whey in Wasser oder Milch", "ca. 24 g"],
  ["Abends", "150 g Lachs oder 4 Eier, 300 g Kartoffeln, Salat und Gemüse", "ca. 38 g"],
  ["Total", "Etwa 160 g Protein (Beispiel für 80 kg)", "ca. 162 g"],
];

const GUIDE_SUPP = [
  ["Kreatin-Monohydrat", "3–5 g täglich", { text: "Stark", tone: "success" }],
  ["Protein-Pulver", "25–40 g pro Portion", "Stark als Hilfe"],
  ["Koffein", "3–6 mg/kg, 60 Min. vorher", "Mittel bis stark"],
  ["Vitamin D3", "800–2'000 IE, nach Bluttest", "Nur bei Mangel"],
  ["Magnesium", "200–300 mg, abends", { text: "Schwach", tone: "warning" }],
  ["Omega-3", "ca. 250 mg EPA + DHA", { text: "Schwach für Muskeln", tone: "warning" }],
];

const GUIDE_CONSENSUS = [
  ["Volumen", "Mehr harte Sätze, mehr Wachstum, mit abnehmendem Zusatznutzen", "Schoenfeld 2017, Pelland 2025, RP"],
  ["Frequenz", "Zweimal pro Woche ist ein sicherer Standard, das Wochenvolumen zählt mehr", "Schoenfeld 2016 und 2019, Pelland 2025"],
  ["Nähe zum Limit", "Sätze nahe ans Limit, 0–4 RIR, echtes Versagen nicht nötig", "Refalo 2022, RIR-Meta-Regression 2024, RP"],
  ["Wiederholungen", "Breite Spanne wirkt, ca. 5–30, solange nahe am Limit", "RP, Pelland 2025, Nippard"],
  ["Dehnung", "Tiefe und gedehnte Position bringen eher etwas mehr", "SbS (2), Maeo 2021, Nippard"],
  ["Pausen", "Bei schweren Übungen 2–3 Minuten", "Schoenfeld 2016, Pelland 2025"],
  ["Protein", "1.6–2.2 g pro kg, Spitze eher bei 2.0", "ISSN, Morton 2018, SbS, Naddaf"],
  ["Kreatin", "3–5 g Monohydrat täglich", "ISSN, Examine"],
  ["Beinübungen", "Kniebeuge oder Presse für Quads, sitzende Beinbeuger, Waden stehend", "Nippard, Plotkin, Maeo 2021"],
];

const GUIDE_SRC_TRAIN = [
  ["Schoenfeld et al. 2017: Wochenvolumen und Muskelmasse", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/27433992/"],
  ["Schoenfeld et al. 2016: Trainingsfrequenz", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/27102172/"],
  ["Schoenfeld et al. 2019: Wie oft pro Woche?", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/30558493"],
  ["Pelland et al. 2025: Volumen und Frequenz, Dosis-Wirkung", "Sports Medicine", "https://link.springer.com/article/10.1007/s40279-025-02344-w"],
  ["Refalo et al. 2022: Nähe zum Muskelversagen", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/36334240/"],
  ["Meta-Regression 2024: Nähe zum Versagen in RIR", "Sports Medicine", "https://doi.org/10.1007/s40279-024-02069-2"],
  ["Schoenfeld et al. 2016: Pausenlänge", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/26605807/"],
  ["Maeo et al. 2021: sitzende gegen liegende Beinbeuger", "PubMed Central", "https://pmc.ncbi.nlm.nih.gov/articles/PMC7969179/"],
  ["Plotkin et al.: Hip Thrust gegen Kniebeuge (Preprint)", "PubMed Central", "https://pmc.ncbi.nlm.nih.gov/articles/PMC10349977/"],
  ["Longer and Stronger: Bewegungsumfang und Muskellänge", "Stronger by Science", "https://www.strongerbyscience.com/rom/"],
  ["Does muscle length affect regional hypertrophy?", "Stronger by Science", "https://www.strongerbyscience.com/muscle-length/"],
  ["Training Volume Landmarks for Muscle Growth", "RP Strength", "https://rpstrength.com/blogs/articles/training-volume-landmarks-muscle-growth"],
  ["Jeff Nippards Beintraining", "Men's Health UK", "https://www.menshealth.com/uk/building-muscle/a63155684/jeff-nippard-leg-workout/"],
  ["Borges et al. 2018: EMG von Lat, Brust und Trizeps", "Journal of Physical Education and Sport", "https://doi.org/10.7752/jpes.2018.02095"],
  ["EMG der Latissimus-Aktivierung: Übersichtsarbeit", "PubMed Central", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13510307/"],
];

const GUIDE_SRC_NUT = [
  ["ISSN Position Stand: Protein und Training", "JISSN", "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0177-8"],
  ["ISSN Position Stand: Kreatin", "JISSN", "https://jissn.biomedcentral.com/articles/10.1186/s12970-017-0173-z"],
  ["ISSN Position Stand: Diäten und Körperzusammensetzung", "PubMed Central", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5470183/"],
  ["Morton et al. 2018: Protein und Muskelzuwachs", "BJSM", "https://doi.org/10.1136/bjsports-2017-097608"],
  ["Protein Science Updated", "Stronger by Science", "https://www.strongerbyscience.com/protein-science/"],
  ["Naddaf et al.: Körperrekomposition bei Erwachsenen", "PubMed Central", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13757920/"],
  ["Barakat et al. 2020: Body Recomposition", "NSCA", "https://doi.org/10.1519/ssc.0000000000000584"],
  ["Kreatin", "Examine", "https://examine.com/supplements/creatine/"],
  ["Magnesium", "Examine", "https://examine.com/supplements/magnesium/"],
  ["Vitamin D", "Examine", "https://examine.com/supplements/vitamin-d/"],
  ["Koffein", "Examine", "https://examine.com/supplements/caffeine/"],
  ["Fischöl und Omega-3", "Examine", "https://examine.com/supplements/fish-oil/"],
  ["Magnesium und Muskelfitness: Meta-Analyse", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/29637897/"],
  ["Bedarf an Nahrungsergänzungsmitteln", "BLV Schweiz", "https://www.blv.admin.ch/de/bedarf-nahrungsergaenzungsmitteln"],
  ["Vispute et al. 2011: Bauchtraining und Bauchfett", "PubMed", "https://pubmed.ncbi.nlm.nih.gov/21804427/"],
  ["Schlafrestriktion und Muskelproteinsynthese", "The Journal of Physiology", "https://doi.org/10.1113/jp278828"],
  ["How many steps/day are enough? For adults", "PubMed Central", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3197470/"],
];
