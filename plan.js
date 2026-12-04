const E = (id, name, sets, reps, rir, rest, tip, grp, unit = "Wdh.", per) => ({ id, name, sets, reps, unit, rir, rest, tip, grp, per });

const DAY_KEYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const DAY_LONG = {
  Mo: "Montag 7.12.",
  Di: "Dienstag 8.12.",
  Mi: "Mittwoch 9.12.",
  Do: "Donnerstag 10.12.",
  Fr: "Freitag 11.12.",
  Sa: "Samstag 12.12.",
  So: "Sonntag 13.12.",
};

const PLAN = {
  Mo: {
    title: "Beine A · Quads-Fokus",
    train: true,
    intro: "Schwerer Start in die Woche: viel Quadrizeps, dazu Beinbeuger und Waden. Etwa 90 Minuten inklusive Cardio-Ausklang.",
    pre: [{ id: "warm", label: "Aufwärmen, 10 Min.", detail: "5 Min. locker Velo, Hüft- und Sprunggelenk-Mobilität, 2–3 Aufwärmsätze Hack Squat (50 %, 70 %, 85 %)" }],
    ex: [
      E("hacksquat", "Hack Squat (oder tiefe Kniebeuge an der Smith-Maschine)", 4, "6–8", "1–2", "3 Min.", "So tief, wie es sauber geht, 2 Sek. runter.", "leg"),
      E("beinpresse", "Beinpresse", 3, "10–12", "1", "2–3 Min.", "Füsse mittig, tief runter, Becken bleibt am Polster.", "leg"),
      E("beinstrecker", "Beinstrecker", 3, "12–15", "0–1", "90 Sek.", "Lehne weit zurück für mehr Dehnung. Letzter Satz: 5 Sek. Pause, dann noch 3–4 Wiederholungen.", "leg"),
      E("beinbeuger", "Sitzende Beinbeuger", 3, "10–12", "1", "90 Sek.", "Rückweg langsam, 3 Sek.", "leg"),
      E("wadestehend", "Wadenheben stehend", 4, "8–12", "0–1", "90 Sek.", "Unten 2 Sek. halten, oben ganz hoch.", "leg"),
      E("kabelcrunch", "Kabel-Crunch", 3, "10–15", "1", "60 Sek.", "Rücken einrollen, nicht mit den Armen ziehen.", "other"),
    ],
    post: [{ id: "cardio", label: "Cardio-Ausklang, 10–15 Min.", detail: "Zügig gehen oder Velo, du kannst dich noch unterhalten (Zone 2)" }],
  },
  Di: {
    title: "Oberkörper A · Brust, Schultern, Arme",
    train: true,
    intro: "Alles ohne ziehende Rückenübungen. Dauer ca. 90 Minuten inklusive 20 Minuten Cardio.",
    pre: [{ id: "warm", label: "Aufwärmen, 10 Min.", detail: "3 Min. Velo, Schulterkreisen, Aussenrotation mit dem Band, 2 Aufwärmsätze Schrägbank" }],
    ex: [
      E("schraegbank", "Schrägbank-Drücken mit Kurzhanteln (30°)", 4, "8–12", "1–2", "2–3 Min.", "Ellbogen ca. 45° zum Körper, 2 Sek. runter.", "upper"),
      E("seitheben", "Seitheben (Kurzhantel oder Kabel)", 3, "12–20", "0–1", "90 Sek.", "Leichtes Gewicht, Ellbogen leicht gebeugt.", "upper"),
      E("schulterdruecken", "Schulterdrücken sitzend (Maschine oder Kurzhanteln)", 3, "8–12", "1–2", "2 Min.", "Kontrolliert drücken, Schultern nicht hochziehen.", "upper"),
      E("pushdown", "Trizeps-Pushdown am Kabel", 3, "10–15", "1", "90 Sek.", "Oberarme bleiben still am Körper.", "upper"),
      E("schraegcurl", "Schrägbank-Curls", 3, "10–12", "1", "90 Sek.", "Unten voll strecken.", "upper"),
      E("facepull", "Face Pull, leicht", 2, "15–20", "3+", "60 Sek.", "Seil auf Stirnhöhe, Ellbogen hoch, nach aussen drehen, nicht rudern.", "other"),
    ],
    post: [{ id: "cardio", label: "Cardio, 20 Min.", detail: "Schräg gehen am Laufband oder Crosstrainer, locker bis zügig (Zone 2)" }],
  },
  Mi: {
    title: "Beine B · Hamstrings und Gesäss",
    train: true,
    intro: "Hüftstreckung und Beinbeuger im Fokus. Dauer ca. 85 Minuten.",
    pre: [{ id: "warm", label: "Aufwärmen, 10 Min.", detail: "Velo, Glute Bridges, Hüftbeuger dehnen, 2 Aufwärmsätze RDL" }],
    ex: [
      E("rdl", "Rumänisches Kreuzheben (RDL), mässiges Gewicht", 4, "8–10", "2", "2–3 Min.", "Hüfte nach hinten, Stange nah am Bein, Rücken neutral. Straps erlaubt.", "leg"),
      E("hipthrust", "Hip Thrust", 4, "8–12", "1–2", "2 Min.", "Oben 1 Sek. halten, Kinn leicht zur Brust.", "leg"),
      E("beinbeuger", "Sitzende Beinbeuger", 4, "10–15", "0–1", "90–120 Sek.", "Maschine so einstellen, dass der Beinbeuger gedehnt startet.", "leg"),
      E("abduktion", "Hüft-Abduktion (Superset mit Adduktion)", 3, "15–20", "1–2", "direkt weiter zur Adduktion", "Danach 60 Sek. Pause.", "leg"),
      E("adduktion", "Hüft-Adduktion (Superset mit Abduktion)", 3, "12–15", "1–2", "60 Sek.", "Innenseite Oberschenkel, kontrolliert.", "leg"),
      E("wadesitzend", "Wadenheben sitzend", 4, "12–20", "0–1", "90 Sek.", "Langsam, volle Dehnung unten.", "leg"),
      E("beinheben", "Beinheben im Armstütz (oder hängendes Knieheben)", 3, "10–15", "1", "60 Sek.", "Schultern locker, nicht hochziehen.", "other"),
    ],
    post: [{ id: "cardio", label: "Cardio-Ausklang, 10 Min.", detail: "Zone 2, zügig gehen oder Velo" }],
  },
  Do: {
    title: "Ruhetag",
    train: false,
    intro: "Hier wachsen deine Beine. Kein Gewichtetraining, dafür Bewegung auf lockerem Niveau. Protein bleibt gleich, Kohlenhydrate etwas runter.",
    pre: [
      { id: "mobility", label: "Mobility, 10 Min.", detail: "Hüfte, Waden, Quads dehnen, Schaumstoffrolle auf Oberschenkeln" },
      { id: "walk", label: "8'000–10'000 Schritte", detail: "Spaziergang statt Sofa, das hilft bei Bauchfett und Erholung" },
    ],
    ex: [],
    post: [],
  },
  Fr: {
    title: "Beine C · Kniebeuge und Volumen",
    train: true,
    intro: "Zweiter schwerer Quad-Tag der Woche, mit einbeiniger Arbeit. Dauer ca. 90 Minuten.",
    pre: [{ id: "warm", label: "Aufwärmen, 10 Min.", detail: "Velo, Bodyweight-Kniebeugen, Sprunggelenk-Mobilität, 3 Aufwärmsätze Kniebeuge" }],
    ex: [
      E("kniebeuge", "Kniebeuge (Langhantel oder Smith-Maschine), tief", 4, "6–8", "1–2", "3 Min.", "Stange locker auf dem Rücken, Hände nicht krampfhaft nach vorn ziehen.", "leg"),
      E("bulgarian", "Bulgarian Split Squat mit Kurzhanteln", 3, "8–10", "1–2", "2 Min.", "Rumpf leicht vorgeneigt: mehr Gesäss, aufrecht: mehr Quads. Zähle je Bein einen Satz (Wdh. pro Bein).", "leg", "Wdh.", "pro Bein"),
      E("beinstrecker", "Beinstrecker", 3, "15–20", "0–1", "90 Sek.", "Letzter Satz als Drop-Set: Gewicht ca. 30 % runter, weiter bis zum Limit.", "leg"),
      E("beinbeuger", "Sitzende Beinbeuger", 3, "12–15", "1", "90 Sek.", "Kontrolliert, Rückweg langsam.", "leg"),
      E("wadestehend", "Wadenheben stehend", 4, "10–15", "0–1", "90 Sek.", "Tiefe Dehnung unten.", "leg"),
      E("plank", "Plank", 3, "45–60", "–", "60 Sek.", "Rippen runter, Po leicht anspannen. Trage die Sekunden ein.", "other", "Sek."),
    ],
    post: [{ id: "cardio", label: "Cardio-Ausklang, 10–15 Min.", detail: "Zone 2" }],
  },
  Sa: {
    title: "Oberkörper B · Pump und Haltung",
    train: true,
    intro: "Mehr Isolation und Pump, dazu der Haltungsblock für Schultern und oberen Rücken. Dauer ca. 90 Minuten.",
    pre: [{ id: "warm", label: "Aufwärmen, 10 Min.", detail: "3 Min. Velo, Schulterkreisen, Band-Aussenrotation, 2 Aufwärmsätze Brustpresse" }],
    ex: [
      E("brustpresse", "Brustpresse an der Maschine, flach", 3, "8–10", "1", "2 Min.", "Schulterblätter bleiben am Polster.", "upper"),
      E("pecdeck", "Pec-Deck (Butterfly)", 2, "12–15", "0–1", "90 Sek.", "Unten gut dehnen.", "upper"),
      E("kabelseitheben", "Kabel-Seitheben, einarmig", 3, "12–20", "0–1", "60 Sek. pro Seite", "Zähle je Arm einen Satz und trage das Gewicht ein.", "upper"),
      E("reversepec", "Reverse Pec-Deck", 3, "15–20", "1", "90 Sek.", "Ellbogen auf Schulterhöhe, leichter Zug, nicht nach hinten reissen.", "other"),
      E("overheadtri", "Überkopf-Trizepsstrecken am Kabel", 3, "10–15", "1", "90 Sek.", "Spürst du Spannung unter der Achsel statt im Trizeps, tausche gegen Pushdown.", "upper"),
      E("hammercurl", "Hammer Curls", 2, "10–12", "1", "60 Sek.", "Kontrolliert, Ellbogen am Körper.", "upper"),
      E("facepull", "Face Pull, leicht (Haltungsblock)", 3, "15–20", "3+", "60 Sek.", "Leicht bleiben, Haltung vor Gewicht.", "other"),
    ],
    post: [{ id: "cardio", label: "Cardio, 25 Min.", detail: "Zone 2, schräg gehen oder Velo" }],
  },
  So: {
    title: "Bonus · Waden, Adduktoren, Gesäss-Pump",
    train: true,
    intro: "Leichte Bonus-Einheit ohne schwere Grundübungen, damit der Montag frisch bleibt. Fühlst du dich platt oder hast du schlecht geschlafen, mach daraus einen Ruhetag mit 45 Minuten Spaziergang.",
    pre: [
      { id: "mobility", label: "Mobility und Aufwärmen, 10 Min.", detail: "Hüfte, Waden, Schultern" },
      { id: "walk", label: "Spaziergang oder Velo, 25 Min.", detail: "Zone 2, draussen wenn möglich" },
    ],
    ex: [
      E("wadestehend", "Wadenheben stehend", 4, "12–20", "1–2", "60–90 Sek.", "Langsam und mit voller Dehnung.", "leg"),
      E("adduktion", "Hüft-Adduktion", 3, "12–15", "2", "60 Sek.", "Kontrolliert.", "leg"),
      E("abduktion", "Hüft-Abduktion", 3, "15–20", "2", "60 Sek.", "Kontrolliert.", "leg"),
      E("hipthrust", "Hip Thrust, leicht", 3, "15–20", "3", "60 Sek.", "Nur Pump, kein Kampf.", "leg"),
      E("seitstuetz", "Seitstütz", 3, "30", "–", "45 Sek.", "Je Seite 30 Sek. Trage die Sekunden ein.", "other", "Sek.", "pro Seite"),
    ],
    post: [],
  },
};

