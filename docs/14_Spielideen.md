# Spielideen je Kapitel

Stand 27.12.2026. **Reine Ideensammlung, bewusst oberflächlich.** Zuerst das Thema aus der Vorlage, dann ein Satz, wie daraus ein Spiel wird. Vertieft und gerechnet wird erst, was ausgewählt ist.

## Auswahl des Nutzers (27.12.2026)

| Kapitel | Drin | Später ansehen | Draußen |
|---|---|---|---|
| 2 | **Kalm, Claudes Rückblende** (Pflicht, sobald der Lebensstrom kommt), **Schlange**, **Vogel anlocken** | | Fort Condor (für ihn ein Autobattler gegen die gegnerische Basis, nicht so nachbaubar), Frachtschiff (Puzzle gut, Thema schwach), Mythril-Mine |
| 3 | **Nibelheim**, **Tempel**, **Gold Saucer** | **Weichen** mit Fracht, die an bestimmten Stellen abgeladen wird. „Viel Potenzial“ | Tresor, Graben: Eine einmal gefundene Lösung passt nicht zu Sternen, die später besser werden |
| 4 | **Lebensstrom** als Gegenstück zu Kalm, **Ohrfeigen-Duell** | Gletscher (Rutschen noch nicht vorstellbar) | U-Boot |

**Vorschlag für die Weichen:** Kapitel 4, beim Kohlezug. Kapitel 3 hat schon drei neue Spiele, Kapitel 4 nur zwei bis drei.

**Vorschlag für das Packen:** Die Mechanik hat ihm gefallen, nur das Thema passte nicht. In Costa del Sol kann man eine Villa kaufen. Deren Möbel wären ein passender Anlass. Offen.

## Kapitel 2: die drei Spiele, spielbar

**Vom Nutzer angenommen und in Kapitel 2 eingebaut** (27.12.2026, [13_Weitere_Kapitel.md](13_Weitere_Kapitel.md) §3). Die Probeseite `squelch.html` bleibt zum Ausprobieren einzelner Gruppen, Code in `src/squelch/`, Tests in `tests/squelch.test.ts`. Je zwei Bretter. **Eine Regel je Spiel, und niemand hat eigene Knöpfe.** Wer dabei ist, verändert sichtbar das Brett. Überall kann man Züge zurücknehmen.

| | Regel | Was ein neuer Freund ändert |
|---|---|---|
| **The tall story** (Kalm) | Ein Klick auf einen Satz lässt Claude übertreiben. Erzählt wird von oben nach unten, jede Übertreibung muss größer sein als die letzte, sonst gähnen alle | **Barrel** schläft jedes Mal ein, wenn zwei Sätze hintereinander keinen Applaus bekommen, dann vergessen alle die letzte Übertreibung. **Wi-Fi** verkauft einen Satz doppelt. **Red Herring** bellt einmal an fester Stelle, aber nur in der Offiziersmesse (seit 30.12.2026) |
| **The snake** | Du gehst einen Schritt, sie zwei, zuerst seitwärts. Bäume halten sie auf | steht ihr an einer festen Stelle im Weg. Claude kommt vorbei |
| **The bird** | Grünzeug auslegen. Der nächste Vogel, der es in gerader Linie sieht, läuft hin. Banana soll in den Stall | hält einen der anderen Vögel fest. Der Spieler wählt zuerst, welchen, erst danach gibt es Grünzeug |

**Warum anlocken statt einzäunen:** Der Nutzer wollte einen Vogel, dessen Weg man vorhersehen kann, und dachte an Anlocken und Ablenken wie in Rebirth. Außerdem hätte Einzäunen denselben Handgriff wie Löschen in Nibelheim. Gelbe Felder locken Banana, graue einen der anderen.

**Bestwerte.** Fett ist die Gruppe beim ersten Besuch. Dann sind zwei Sterne das Höchste.

| | drei | + Barrel | + Wi-Fi | + Red Herring | ein, zwei, drei Sterne |
|---|---|---|---|---|---|
| Claude’s life story (Applaus) | **33** | 39 | 46 | 46 | 24, 32, 45 |
| The officers’ mess (Applaus) | 30 | 36 | **44** | 51 | 28, 40, 48 |
| The farm (Grünzeug) | **6** | 4 | 3 | 3 | 9, 6, 4 |
| The edge of the wood (Grünzeug) | 7 | **5** | 4 | 4 | 9, 6, 4 |
| The duck pond (Schritte) | **13** | 11 | 9 | 9 | 20, 16, 10 |
| The Toll Worm (Schritte) | **13** | 12 | 9 | 9 | 20, 16, 10 |

### Was der Nutzer nach dem Spielen sagte, und was daraus wurde

1. **„In der zweiten Variante klickt man nach Wi-Fi und Barrel einfach beide an, das ist geschenkt.“** Die festen Unterbrechungen haben den Satz danach verschenkt. Jetzt bringt jeder Neue etwas, das man neu bedenken muss. Barrel lässt sich gezielt einschläfern, das kostet aber zwei Sätze. Die alte beste Antwort ist mit jedem Neuen überholt, ein Test wacht darüber. **Das gilt als Regel für alle weiteren Spiele: Wer dazukommt, bringt eine neue Entscheidung, kein Geschenk.**
2. **„Ich habe gebraucht, um zu verstehen, dass es von oben nach unten läuft.“** Die Regel sagt es jetzt, die Sätze sind nummeriert, zu kleine werden blass.
3. **„Vielleicht kann man frei wählen, wer welchen Vogel festhält.“** Gebaut. Gerechnet am Hof mit Barrel: Je nachdem, welchen Vogel er von Anfang an hält, braucht man 4, 5 oder 6. Am Waldrand sind es 5, 6 oder 6. **Nachtrag 27.12.2026:** Der Nutzer hat nicht gemerkt, dass Barrel einen Vogel halten kann. Deshalb wird jetzt zuerst gewählt: Nur die Vögel leuchten, Grünzeug gibt es erst danach. Vorher durfte man auch mittendrin festhalten. Das entfällt ohne Verlust, denn auf beiden Brettern bleibt das beste Ergebnis in jeder Besetzung gleich. Gibt es für jeden anderen Vogel jemanden, halten sie alle von selbst fest.
4. **„Mit drei Figuren finde ich keinen Weg zu zwei Sternen.“** Lag am Brett. Gemessen, wie viele Schritte man vorausdenken muss: am alten Toll Worm rund zehn, und die Grenze lag nur einen Schritt über dem Bestwert. Neue Bretter: zwei Schritte am Teich, drei am Toll Worm, und immer drei Schritte Spielraum. Für drei Sterne mit Freunden zwei und fünf. Steckt die Schlange fest, steht das jetzt da.
5. **„Beide Rätsel basieren darauf, dass man zuerst in die Ecke geht und den Wurm dort in eine Lücke lockt. Beim allerersten muss man sogar einfach stehen bleiben.“** (28.12.2026) Stimmte: Die beste Lösung begann mit drei Figuren am Teich mit zweimal, am Toll Worm mit dreimal Warten. Beide Bretter sind neu, die Regel ist gleich. **Am Teich** genügt eine Falle zwischen den Bäumen in der Mitte, man geht außen herum. **Am Toll Worm** reicht mit drei Figuren keine einzelne Falle: Er kommt frei und muss ein zweites Mal hängen bleiben. Man läuft ihm zuerst entgegen statt in die Ecke. Warten darf vorkommen, soll aber nicht der Anfang und nicht die einzige Lösung sein (Vorgabe des Nutzers). Mit Wi-Fi hängt der Wurm auf beiden Brettern an anderer Stelle fest als mit drei Figuren. Ein Test wacht über all das, gesucht mit [snake_holds.mjs](spec/assets/sim/kapitel2/snake_holds.mjs). Damit entwertet: die Bretter aus Punkt 4. Deren Maß für das Vorausdenken gilt weiter: zwei Schritte am Teich, drei am Toll Worm.

**Verbindung zu Kapitel 4:** Nach der Lebensgeschichte klatschen alle, nur Tofa schaut auf ihre Schuhe. Sie war dabei. Im Lebensstrom kommen dieselben zehn Sätze wieder, und man streicht, was nicht stimmt.

**Risiko:** Alle drei Orte liegen am Anfang des Kapitels, gleich hinter der Stadt. Damit die zweite Hälfte nicht leer wird, liegen die zweiten Bretter weiter hinten: Übertreiben im Offizierskasino, Anlocken am Waldrand. Dazu kommen dort die Bosse. Reicht das nicht, fehlt ein viertes Spiel.

**Erste Fassung** (Wurm mit Fähigkeiten, Fort, Schiff): aufgehoben in [probe1](spec/assets/sim/kapitel2/probe1/), nicht mehr eingebunden.

**Anlass:** Der Nutzer hat die Probeseite mit Wurm, Fort und Schiff gespielt (`squelch.html`). Das reine Packen gefiel ihm. Zu viel war, dass jede Figur in jedem Spiel eine eigene Fähigkeit hat: „Da muss ich ja immer überlegen, wer nutzt was.“ Beim Fort war er unsicher, ob es taugt. Sein Vorschlag: nicht an den drei Spielen herumdoktern, sondern erst sammeln, was in der Geschichte wichtig war. Die Spielauswahl in [13_Weitere_Kapitel.md](13_Weitere_Kapitel.md) ist damit wieder offen.

## Woran jede Idee gemessen wird

1. **Eine Regel, ein Handgriff.** In einem Satz erklärbar.
2. **Man erkennt den Ort wieder.** Das Spiel passt zu dem, was dort passiert ist.
3. **Figuren haben keine Knöpfe.** Eigene Fähigkeiten gibt es nur im Boss, wie in Kapitel 1.
4. **Planen statt Reaktion.** Man spielt jede Aufgabe viele Male. Geschicklichkeit aus der Vorlage wird deshalb zu Zügen.

**Einmal-Rätsel:** Tresor und Ausgrabung haben eine feste Lösung. Wer sie kennt, ist fertig. Als Sterne-Spiel taugen sie nicht, als einmalige Entdeckung passen sie sogar besonders gut: Claude erinnert sich im nächsten Lauf an den Code.

★ = mein Favorit.

## Kapitel 2: von der Stadt bis übers Meer

| Thema in FF7 | Spielidee | |
|---|---|---|
| Schlangensumpf, der Midgar Zolom | **Vorbeischleichen.** Du gehst einen Schritt, sie zwei. Bäume halten sie auf | ★ schon gebaut, ohne Fähigkeiten |
| Chocobo-Farm, Vögel einfangen | **Einzäunen.** Ein Klick stellt einen Zaun, dann läuft der Vogel ein Feld. Kommt er an den Rand, ist er weg | ★ |
| Fort Condor | **Vom Dach werfen.** Die Angreifer klettern schräg die Wand hoch. Jeder von euch wirft einmal und trifft eine ganze Spalte | ★ |
| Das Frachtschiff nach Costa del Sol | **Kisten packen.** Was passt hinein? | ★ schon gebaut, ohne Fähigkeiten |
| Kalm: Cloud erzählt von Nibelheim, und nicht alles stimmt | **Angeben.** Bei jedem Satz: übertreiben oder nicht? Zwei Übertreibungen hintereinander glaubt keiner | Gegenstück in Kapitel 4 |
| Mythril-Mine | **Abbauen.** Ein Klick räumt alle gleichen Steine ab, die sich berühren, der Rest rutscht nach | |
| Parade in Junon | eher Szene. Als Rätsel schon gerechnet, war trivial | |
| Delfin, Yuffies Überfall im Wald | Szenen auf der Karte | |

## Kapitel 3: der andere Kontinent

| Thema in FF7 | Spielidee | |
|---|---|---|
| Nibelheim brennt | **Löschen.** Das Feuer springt jede Runde auf die Nachbarhäuser. Ein Klick schützt ein Haus. Wie viele bleiben stehen? | ★ |
| Tempel des Alten Volkes, der sich zusammenfaltet | **Der Boden verschwindet.** Jedes Feld, das du verlässt, ist weg. Wie viel sammelst du ein, bevor du nicht mehr weiterkommst? | ★ |
| Gold Saucer | **Jahrmarkt mit mehreren Buden,** siehe unten | ★ |
| Cosmo Canyon, das Planetarium | **Sternbild.** Alle Sterne mit einer Linie verbinden, die sich nicht kreuzt | |
| Mount Corel, die Gleise | **Weichen stellen.** Ein Klick stellt eine Weiche. Dann fahren die Züge los und sollen richtig ankommen | |
| Rocket Town, die Rakete | **Leitungen drehen,** bis der Treibstoff ankommt | sehr bekannt, wenig eigen |
| Costa del Sol | **Handtücher legen.** Jeder Gast sagt, wie viele Nachbarn er erträgt | |
| Tresor in der Shinra-Villa | **Zahlenschloss.** Jeder Versuch verrät, was stimmt | Einmal-Rätsel |
| Knochendorf | **Graben.** Jedes Loch verrät, wie weit es noch ist | Einmal-Rätsel |
| Wutai, Yuffie klaut alles | Nebenweg. Die Pagode wären fünf Bosse hintereinander | |
| Die Vergessene Stadt, Aeris | **bewusst kein Spiel** | |

**Buden im Gold Saucer.** Eine Bude je Lauf, damit es eine Entscheidung ist. Zwei reichen für den Anfang:

| Bude | Spielidee | |
|---|---|---|
| Battle Square | der Boss aus Kapitel 1, nach jeder Runde wählst du **ein Handicap von dreien** | ★ fast geschenkt |
| Chocobo-Rennen | **Kraft einteilen.** Auf welchen Abschnitten sprintest du? | |
| Greifautomat | **Stapel abräumen.** Du bekommst immer nur das Oberste. Der Hauptpreis liegt unten | ★ |
| Achterbahn mit Schießen | zu nah am Fort | |
| Theater | das Wortgefecht aus dem Durchstich | |

## Kapitel 4: der Himmel und der Norden

| Thema in FF7 | Spielidee | |
|---|---|---|
| Der Große Gletscher | **Rutschen.** Auf dem Eis rutschst du, bis dich etwas aufhält | ★ |
| Clouds Kopf im Lebensstrom | **Was stimmt?** Dieselbe Geschichte wie in Kapitel 2. Diesmal streichst du die Übertreibungen. Das Bild daneben verrät, was wirklich war | ★ für die Geschichte |
| Das U-Boot | **Schiffe versenken.** Zahlen am Rand verraten, wie viele Felder getroffen werden müssen | |
| Der Kohlezug von Corel | **Weichen stellen,** falls nicht in Kapitel 3 | |
| Snowboard | **Abfahrt.** Es geht immer bergab, du wählst nur links oder rechts und sammelst Ballons | vermutlich zu leicht |
| Gaeas Klippe, Körpertemperatur | **Warm bleiben.** Jeder Griff kostet Wärme, wo machst du Pause? | |
| Tifa gegen Scarlet | **Ohrfeigen.** Ein Boss, der zurückschlägt wie du | Boss mit Witz |
| Die Weapons | **Du bist der Boss** | schon im Konzept |
| Überfall auf Midgar | die Stadt aus Kapitel 1, ein Spiel verkehrt herum | schon im Konzept |
| Uralter Wald, Chocobo-Zucht | Nebenwege | |

## Finale: der Krater

**Links oder rechts?** Die Gruppe teilt sich wie in der Vorlage. Wer geht wohin? Danach ein Kampf mit allen acht.

## Mein Vorschlag vor der Auswahl

| Kapitel | Neue Spiele | Dazu |
|---|---|---|
| 2 | Vorbeischleichen, Einzäunen, Vom Dach werfen, Kisten packen | Boss, Schmiede |
| 3 | Löschen, Der Boden verschwindet, Jahrmarkt mit zwei Buden | Boss, Reaktor |
| 4 | Rutschen, Was stimmt?, Weichen stellen | Boss, ein Spiel verkehrt herum |

**Woran ich zweifle:**

- **Laufen auf Feldern** kommt dreimal vor (Schlange, Tempel, Eis). Je Kapitel nur einmal, aber es könnte sich ähnlich anfühlen.
- **Löschen und Einzäunen** haben denselben Handgriff: Ein Klick sperrt ein Feld. Deshalb liegen sie in verschiedenen Kapiteln.
- **Ob es gute feste Rätsel gibt,** ist nur für Schlange, Schiff und Dach gerechnet.
