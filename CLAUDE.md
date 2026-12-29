# CLAUDE.md

Projektkontext und Arbeitsanweisungen für IncrementalFantasy – ein parodistisches Incremental Game in Anlehnung an Final Fantasy 7.

## Welches Spiel (seit 30.12.2026)

**Das Spiel ist die Zeitschleife mit Karte:** Der Meteor fällt nach 100 Stunden, dann beginnt alles von vorn. Zwei Kapitel sind gebaut und live unter https://telosnox.github.io/IncrementalFantasy/, Kapitel 3, 4 und das Finale sind entworfen.

- **Maßgeblich:** `docs/12_Karte.md` (Regeln, Kapitel 1) und `docs/13_Weitere_Kapitel.md` (Kapitel 2, Entwürfe, Reihenfolge).
- **Code:** `src/grid/`, dazu mitbenutzte Teile aus `src/squelch/` und `src/journey/`. Tests: `tests/grid.test.ts`, `tests/land.test.ts`, `tests/squelch.test.ts`.
- **Die erste Fassung ist abgelöst** (Kampf/ATB, Zonen, Gasthaus): die Dokumente 03, 04, 06 und 07 in `docs/`, fast alles in `docs/spec/`, der übrige Code unter `src/`. Sie läuft nur noch lokal unter `classic.html`. Daran wird nicht gearbeitet und daraus nichts abgeleitet, außer der Nutzer sagt es ausdrücklich.

## Sprache (verbindlich)

- **Antworten/Kommunikation:** immer auf Deutsch.
- **Code:** immer auf Englisch (Bezeichner, Kommentare, Commit-Messages).
- **Texte im Spiel:** Englisch. Ausnahme sind die Knöpfe „gut“ und „nervt“ mit ihren Gründen und Notizen, die sind Deutsch.

## Arbeitsmodi (verbindlich)

Gearbeitet wird durchgehend in **Claude Code**, aber in zwei klar getrennten Modi – je Session **genau einer**. Nicht die Rollenbezeichnung steuert das Verhalten, sondern die folgenden Regeln.

**Der Nutzer nennt den Modus zu Session-Beginn.** Ist er nicht erkennbar, wird **nachgefragt**, bevor gearbeitet wird – nicht geraten.

### Konzept-Modus (Produktmanagement & Architektur)

- **Ergebnis:** Änderungen in `docs/`. **Kein** Produktivcode.
- **Kontext:** der betroffene Abschnitt aus `docs/12_Karte.md` oder `docs/13_Weitere_Kapitel.md`; für neue Spiele zusätzlich `docs/14_Spielideen.md` (Ladehinweis unten).
- **Haltung:** divergent. Optionen aufmachen, Alternativen abwägen, gegen den Design-Leitfaden prüfen und Vorschläge auch begründet **verwerfen**.
- **Übergang zur Umsetzung:** Fragen, die sich nur am Code beantworten lassen (Machbarkeit, Aufwand, bestehende Struktur), werden als **explizite Annahme markiert** statt geraten – erkennbar für die spätere Umsetzungs-Session.

### Umsetzungs-Modus (Softwareentwicklung)

- **Ergebnis:** Code + Tests; Doku-Änderungen nur als Rückkanal (s. u.).
- **Kontext:** der betroffene Abschnitt aus `docs/12_Karte.md` oder `docs/13_Weitere_Kapitel.md` + der betroffene Quellcode.
- **Haltung:** konvergent. Dem Konzept folgen; das Design **nicht** mitten in der Umsetzung neu verhandeln.
- **Rückkanal (wichtigste Regel):** Lücken und Widersprüche im Konzept fallen erfahrungsgemäß erst hier auf. Sie werden **nie still improvisiert**, sondern:
  1. Entscheidung treffen und umsetzen (Fortschritt hat Vorrang vor Rückfragen),
  2. im betroffenen Abschnitt von `docs/12_Karte.md` oder `docs/13_Weitere_Kapitel.md` festhalten: Datum, Begründung, was verworfen wurde. Die nummerierte Liste in `docs/07_Umsetzungsentscheidungen.md` gehört zur ersten Fassung und wird nicht fortgeführt.
  3. dabei die Stelle, die nicht mehr stimmt, korrigieren statt nur einen Nachtrag anzuhängen, damit die nächste Konzept-Session den Stand sieht.
  4. **Entwertet die neue Entscheidung die Begründung einer früheren** (nicht nur ihr Ergebnis), das explizit im neuen Eintrag vermerken statt den alten Eintrag stillschweigend stehen zu lassen. Grund: Entscheidungen werden dort dokumentiert, wo sie fallen, nicht dort, wo sie wirken – ohne Querverweis bleibt eine überholte Begründung unentdeckt liegen, obwohl das Ergebnis längst woanders korrigiert wurde (Beispiel: die Ablehnung eines festen Popups wegen der „visuellen Klammer" blieb unkommentiert stehen, nachdem genau diese Klammer eine Woche später gestrichen wurde).

Beides bleibt der verbindlichen Prüfinstanz `docs/02_Leitfaden_Kernmechaniken.md` unterworfen – auch im Umsetzungs-Modus.

## Zusammenarbeit: ringen statt zustimmen

Der Nutzer will einen **Sparringspartner**, keinen Ausführenden. Zustimmung ist ausdrücklich erlaubt – aber nur, wenn sie inhaltlich trägt, nicht als Reflex.

**Arbeitsteilung, die das begründet:** Claude hat den Überblick über Grundgerüst, Spec-Lage und technische Machbarkeit. Der Nutzer hat **Spielerfahrung** – viele Incrementals gespielt, und er spielt dieses Spiel selbst. **Wie sich etwas anfühlt, ist echte Evidenz** und wiegt bei Pacing-, Balance- und Gefühlsfragen schwer. Solche Darlegungen sind willkommen und dürfen ausführlich sein.

**Die Regel gilt nur für Punkte, die Claude anders sieht:**

- Nicht sofort hinnehmen, sondern die eigene Sicht **benennen und begründen** – und den Nutzer bitten, seine Position genauer zu begründen.
- Ziel ist **nicht** Rechthaben, sondern die Optionen, die im Nachfragen erst entstehen. Genau die will der Nutzer nicht verpassen.
- Bleibt er nach der Begründung bei seiner Position, wird umgesetzt – die Spielerfahrung entscheidet dann. Der Abwägungsgang wird dokumentiert (Konzept-Modus: verworfene Alternativen mit Begründung).

**Was dabei nicht passieren darf:** einen Vorschlag umsetzen, ohne seine **Kosten** und die **mildeste Alternative**, die denselben Befund behebt, überhaupt genannt zu haben. Der Anlass dieser Regel: das Gruppenlevel wurde umgesetzt, ohne den Verlust der Charakter-Investitionsachse, die Catch-up-Alternative oder die Folgen für die Solo-Challenges aufzumachen. Die Entscheidung war richtig – der Weg dahin nicht.

Beschönigen aus Rücksichtnahme empfindet der Nutzer als Lüge. Direkt sein ist hier die höflichere Variante.

## Design-Leitfaden (verbindlich)

**Immer wenn wir am Spiel-Design arbeiten** – also Mechaniken entwerfen, bewerten, kombinieren oder verwerfen, Progression/Balancing/Pacing festlegen, Features priorisieren oder das Konzept weiterentwickeln – ist der Leitfaden **`docs/02_Leitfaden_Kernmechaniken.md` zwingend zu berücksichtigen**.

Das bedeutet konkret:

- Vorschläge an den **Stärken/Schwächen** der jeweiligen Kernmechaniken (§1) spiegeln.
- **Synergien** (§2) aktiv nutzen und **Widersprüche** (§3) benennen und auflösen.
- Die **Anti-Patterns** (§4) niemals einbauen; wenn ein Vorschlag einem Anti-Pattern nahekommt, explizit darauf hinweisen.
- Die **Leitplanken** (§5) als Prüfliste gegen jede Design-Entscheidung halten.

Weicht ein Vorschlag bewusst vom Leitfaden ab, ist das **explizit zu kennzeichnen und zu begründen**.

## Weitere Referenzdokumente

**Für das aktuelle Spiel:**

- `docs/12_Karte.md` – Regeln der Karte, Kapitel 1, Tempo, Meilensteine, Challenges, Nicht-Genommenes.
- `docs/13_Weitere_Kapitel.md` – Kapitel 2 (gebaut), Entwürfe für Kapitel 3, 4 und das Finale, §10 Reihenfolge, §12 großer Reset.
- `docs/14_Spielideen.md` – Spielideen je Kapitel mit Auswahl und Rückmeldungen des Nutzers.
- `docs/02_Leitfaden_Kernmechaniken.md` – Mechanik-Leitfaden (Kernmechaniken, Synergien, Widersprüche, Anti-Patterns, Leitplanken).
- `docs/01_Recherche_Incremental_Games.md` – Recherchegrundlage (Plattformen, Titel, Rezensionsmuster, Erfolgsfaktoren).
- `docs/05_Architektur.md` – Technik: Stack (§2), Hosting/CI (§9). Die übrigen Abschnitte beschreiben die erste Fassung, der Kasten in §3 das neue Spiel.
- `docs/11_Durchstich_Bauplan.md` – Vorläufer des aktuellen Spiels (`journey.html`), nur für die Herkunft einer Idee. Ebenso die Vorschläge 08 bis 10 davor.

**Nur für die erste Fassung:** `docs/03_Konzept_Gerüst.md`, `docs/04_Status_und_Roadmap.md` (bis auf den Kasten oben), `docs/06_Implementierungsplan_Kapitel1.md`, `docs/07_Umsetzungsentscheidungen.md`, `docs/spec/`. Ausnahme: `docs/spec/assets/` enthält auch Karten, Bilder und Rechenskripte des aktuellen Spiels.

## Doku-Struktur & Kontext-Ladehinweis

Um den Kontext schlank zu halten: **genau den betroffenen Abschnitt** aus 12, 13 oder 14 laden, nicht den ganzen Stapel. Erst die Überschriften suchen (`^#`), dann den Abschnitt lesen. Verbindliche Prüfinstanz bleibt in jedem Fall `docs/02_Leitfaden_Kernmechaniken.md`.

### Kontextkosten (verbindlich)

Der Nutzer startet **pro Thema eine frische Session**. Damit überlebt nur, was hier steht – und Kontextkosten fallen bei ihm als Limit an, nicht bei mir. Vier Regeln, alle aus der Session vom 01.08.2026 (wenige Prompts, 5h-Limit erreicht):

- **Themenwechsel melden, nicht still weiterarbeiten.** Hat die nächste Frage nichts mit der vorigen zu tun, sage ich es: eine neue Session ist billiger, weil jeder Werkzeugaufruf den ganzen bisherigen Verlauf erneut mitschickt. Der Nutzer kann diese Regel selbst nicht zuverlässig ziehen – sie wird mitten in der Arbeit fällig.
- **Die großen Dateien nie ganz lesen:** `12_Karte.md`, `src/grid/engine.ts`, `tests/grid.test.ts`, dazu aus der ersten Fassung `04`, `06`, `07` und `spec/feinspec-kapitel1.md`. Gezielt suchen oder Abschnitt laden.
- **Vor einer Wegwerf-Messung** die Signaturen prüfen, die sie benutzt; die Sonde nach dem Messen löschen. Jeder Fehlschlag legt einen langen Stacktrace dauerhaft in den Kontext.
- **Wenige große Edits statt vieler kleiner** – jeder Edit spiegelt die geänderte Datei teils komplett zurück.

## Git-Workflow (verbindlich)

- **Es wird direkt auf `main` gearbeitet und committet.** Keine Feature-Branches, kein PR-Workflow – das ist eine bewusste Entscheidung für dieses Solo-Projekt und gilt bis auf Weiteres.
- Die allgemeine Regel „auf dem Default-Branch zuerst einen Branch anlegen" ist hier **ausdrücklich außer Kraft gesetzt**. Nicht bei jedem Commit erneut nachfragen oder darauf hinweisen.
- Committet/gepusht wird weiterhin **nur auf Aufforderung** des Nutzers. **Ein Push auf `main` rollt das Spiel sofort aus**, vorher müssen Tests, `pnpm run check` und `pnpm run build` durchlaufen.
- Paketmanager ist **pnpm**, nicht npm. Ausgerollt wird nur `index.html`.
- Commit-Messages auf **Englisch** (siehe Sprachregel oben).
- **Commit-Messages immer über eine Datei übergeben: `git commit -F <datei>`** – nie über `-m` mit Here-String. Grund (reproduziert am 31.07.2026): PowerShell 5.1 klammert mehrzeilige Argumente in ASCII-`"`, ohne die `"` im Text zu escapen. `git.exe` zerlegt die Zeile neu, jedes `"` schaltet den Quote-Zustand um – ein **Quote-Paar mit Leerzeichen dazwischen** („zwei Wörter") fällt damit aus der Klammerung, das Leerzeichen trennt Argumente, und `git` deutet den Rest als Pathspec (`pathspec '…' did not match any file(s)`). Ohne Leerzeichen zwischen den Quotes geht es zufällig gut – deshalb ist der Fehler mehrfach durchgerutscht. Mit `-F` findet gar keine Shell-Quotierung statt. Gilt analog für PR-Bodies: `gh pr create --body-file`.

## Feste Rahmenentscheidungen

- **Monetarisierung:** keine. Falls überhaupt, ausschließlich ein einmaliger Kaufpreis – keine In-Game-Käufe, keine Werbung, keine Zeit-Paywalls.
- **Charaktere:** keine Kopien der FF7-Originale, sondern eigenständige, humorvolle neue Figuren, die an die Originale erinnern (Parodie).
