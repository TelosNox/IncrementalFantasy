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

## Kapitel 3: die drei Spiele, spielbar (30.12.2026)

**Seit 30.12.2026 im Spiel** ([13_Weitere_Kapitel.md](13_Weitere_Kapitel.md) §4), **wartet auf das Urteil des Nutzers.** Zum Ausprobieren einzelner Gruppen bleibt die Probeseite `shore.html` (nur lokal), Code in `src/shore/`, Tests in `tests/shore.test.ts`, Rechenskripte in [sim/kapitel3](spec/assets/sim/kapitel3/). Je zwei Bretter, beim Jahrmarkt je zwei pro Bude. Gruppe wie in [13_Weitere_Kapitel.md](13_Weitere_Kapitel.md) §4: Claude, Air is... und Red Herring, dann Barrel, Vin Cent, Cider.

| | Regel, ein Handgriff | Barrel | Vin Cent | Cider |
|---|---|---|---|---|
| **Das Dorf** (Löschen) | Ein Klick macht ein Haus sicher, dann springt das Feuer auf alle Häuser daneben | steht vor einem Haus, das nie brennt | schläft in einem Haus. Fängt es Feuer, wacht er auf und löscht alles ringsum. Man muss das Feuer also zu ihm lassen | tut dasselbe wie Barrel, vor einem anderen Haus |
| **Der Dachboden** (Tempel) | Jedes Feld, das man verlässt, ist weg. Jedes Fundstück zählt eins, drei Sterne heißen alles gefunden | hält im ersten Raum ein Feld, das man zweimal betreten kann | nicht dabei | wirft einen im zweiten Raum von seinem Feld aus über ein Feld hinweg, in jede Richtung |
| **Greifautomat** (Fizz Saucer) | Ein Klick holt das Oberste eines Stapels und kostet eine Münze. Jeder wünscht sich zwei Plüschtiere, wer beide hat, ist glücklich. Am zweiten Automaten legt jeder Glückliche eine Münze nach | wünscht sich Slime und Pilz | wünscht sich Geist und Slime | wünscht sich Qualle und Geist |
| **Battle Square** (Fizz Saucer) | Jeder Gegner zeigt seine wunden Punkte, werden alle getroffen, geht er zu Boden. Wer gekämpft hat, setzt den nächsten Kampf aus. Im zweiten Programm streicht man in der Pause einen wunden Punkt | bringt Guards und Terrain, wie im Reaktor | bringt Fights und Guards | bringt Errands und Talk |

**Bestwerte.** Fett ist die Gruppe beim ersten Besuch, dann sind zwei Sterne das Höchste. Der dritte Stern kommt beim Dorf, beim Dachboden und beim Greifautomaten auf dem ersten Brett mit Barrel, auf dem zweiten mit Vin Cent (Dachboden: mit Cider), im Battle Square erst mit Vin Cent und mit Cider.

| | drei | + Barrel | + Vin Cent | + Cider | ein, zwei, drei Sterne |
|---|---|---|---|---|---|
| Nibble, by night (Häuser) | **16** | 17 | 18 | 19 | 7, 13, 17 |
| Fire at both ends (Häuser) | 14 | **16** | 18 | 19 | 7, 12, 17 |
| The Ancient Attic (Funde, 9) | **8** | 9 | 9 | 9 | 5, 7, 9 |
| The loft above it (Funde, 11) | **10** | 10 | 10 | 11 | 6, 8, 11 |
| Claw-o-Matic (Glückliche) | **3** | 4 | 4 | 4 | 2, 3, 4 |
| The Big One (Glückliche) | 2 | **3** | 4 | 4 | 2, 3, 4 |
| The matinee (Applaus) | **12** | 17 | 20 | 24 | 5, 9, 20 |
| The main event (Applaus) | 13 | **15** | 22 | 31 | 6, 11, 31 |

### Was die Rechnung ergab

- **Löschen trägt.** Wer nur das gerade beste Haus nimmt, rettet im ersten Dorf 8 von 16, mit zwei Runden Vorausdenken 13, mit drei 16. **Schwäche:** Fast immer reicht es, ein Haus direkt neben dem Feuer zu schützen. Nur auf 720 von 45.723 Zufallsbrettern (1,6 %) ist es besser, weiter vorn zu löschen. Das zweite Dorf ist so ein Brett, damit nicht zweimal derselbe Trick gewinnt.
- **Der Dachboden trägt in der zweiten Fassung** (alles finden, siehe Rückmeldung 10). Die erste mit Werten von 1 bis 5 ging auf, aber den besten Weg fand man nur durch Probieren.
- **Der Greifautomat trägt in der zweiten Fassung** (Wünsche, siehe Rückmeldung 9). Die erste mit Serien ×2, ×3 ging rechnerisch auf, war aber Kopfrechnen. Ohne Serien und ohne Wünsche ist er zu wenig: „Erst hinunter zum Hauptpreis, dann das Beste“ brachte auf 291 von 300 Zufallsbrettern mindestens 90 % des Bestwerts.
- **Der Battle Square trägt in der dritten Fassung** (wunde Punkte, siehe Rückmeldung 7 und den Abschnitt danach). Zu sechst steht auf Zufallsprogrammen kein Team in mehr als 13 % der Kämpfe. Die zweite Fassung mit Fähigkeiten und Karten ging rechnerisch auch auf, war aber zu kompliziert.

Tests wachen über Bestwerte, Sternegrenzen, das Naheliegende und überholte alte Antworten. Im Battle Square prüft einer, dass sich der dritte Stern ohne Probieren herleiten lässt.

### Was der Nutzer nach dem Spielen sagte, und was daraus wurde (Kapitel 3)

1. **Dorf: „Finde ich schonmal gut. Man muss erstmal verstehen, dass man auch Häuser retten kann, die nicht als nächstes brennen.“** (30.12.2026) Die Einführung sagte nur „one house“, und die kleinen Flammen ziehen den Blick auf die Häuser daneben. Regelzeile und Einführung sagen jetzt „any house, near the fire or far away“. Das ist die Regel, nicht die Lösung: Wann es sich lohnt, steht nirgends. Im ersten Dorf braucht man es mit drei und vier Figuren nie, im zweiten schon.
2. **Dachboden: „Könnte noch etwas Feinschliff vertragen, man erreicht zu schnell drei Sterne.“** (30.12.2026) Gemessen stimmt das, und zwar vor allem mit vielen Leuten: Die Sternegrenzen sind fest, der Bestwert wuchs aber mit jeder Figur (27, 31, 34, 36 bei 36 Funden insgesamt). Zu sechst bekam im ersten Raum jeder drei Sterne, der nichts abschneidet und sonst das Wertvollste nimmt (100 %), und wer nur nichts abschneidet und sonst würfelt, in 45 % der Fälle. **Geändert:** zwei neue Bretter. Jede Figur bringt weiterhin etwas, aber wenig (29, 32, 33, 34 und 34, 37, 41, 44), es bleibt immer etwas liegen, und die dritte Grenze liegt nah am Bestwert. Ohne Planen kommen drei Sterne jetzt bei jeder Gruppengröße in höchstens 5 % der Fälle, mit „immer das Wertvollste“ nie. Ein Test wacht darüber. *Verworfen:* nur die Grenzen anheben. Dann wäre der dritte Stern mit Barrel nicht mehr zu holen. Ebenso Grenzen je Gruppe: Dann zählt jeder Neue nichts mehr. **Für neue Bretter merken:** Die Grenze immer auch mit der vollen Gruppe prüfen, nicht nur mit der, die sie zuerst erreicht. Die Skripte dafür sind `attic_search.mjs` und `attic_players.mjs`.
3. **Battle Square: „Zu umständlich. Drei Bosse in Folge, viel mehr Aufwand als ein normaler Boss, und bei zu vielen Figuren versteht man die vielen Optionen kaum noch.“** Die Wahl zwischen den Kämpfen fand er nett. Sein Vorschlag: planen, wer in welchem Kampf dabei ist, statt Züge zu wählen, „dann unterscheidet sich das auch von Bosskämpfen“. (30.12.2026) **Genau so gebaut.** Alles liegt offen da, man klickt Figuren in Kämpfe, wählt die Karte für die Pause und läutet die Glocke, dann läuft es von allein. Die beste Lösung braucht 6 bis 10 Klicks statt 13 bis 18, und in jedem Feld steht, was die Figur dort zählt. *Verworfen:* mein Entwurf davor, zwei kurze Bosskämpfe mit drei ausgewählten Figuren. Er wäre kürzer gewesen, aber immer noch ein Boss. *Verworfen:* „Drum roll“, der letzte Gegner zählt doppelt und die anderen nach der Pause gar nicht. Mit einem festen Aufschlag war die Karte zu sechst immer die beste. *Verworfen:* der dritte Stern im ersten Programm mit Barrel. Dann wäre er zu sechst fast geschenkt gewesen (91 % durch Herumprobieren).
4. **Claw-o-Matic nachgeschärft** (30.12.2026, von mir gefunden, vom Nutzer gewünscht). Dieselbe Schwäche wie beim Dachboden: Der Bestwert stieg zu sechst auf 66, der dritte Stern lag bei 50, zwei Griffe Vorausdenken reichten immer. Neues Brett (41, 52, 54, 64). Auch drei Griffe reichen jetzt bei keiner Gruppe. Seit Rückmeldung 9 hinfällig, der Automat ist neu.

5. **„Ich schaffe keine 3 Sterne mit Vin Cent, und die Matinee schaffe ich auch nicht. Rechnerisch muss ich alle höheren Gegner besiegen, ich finde da aber keinen Weg.“** (30.12.2026) **Er hatte recht.** In der Matinee brachte mit Vin Cent genau einer von 71.276 Plänen drei Sterne, beim Probeboss genau eine Zugfolge. Geprüft hatte ich bis dahin nur, dass drei Sterne nicht zu leicht sind, nie, wie viele Wege es gibt. **Daraus wurde zuerst die falsche Regel** (mindestens zehn Wege zum dritten Stern), siehe Rückmeldung 7. Die Bretter sind trotzdem vorerst die neuen. Der Battle Square ist seit Rückmeldung 7 ganz neu. Gezählt mit `third_star.mjs` und `duel_ways.mjs`:

| Wege zum dritten Stern, erste Gruppe, die ihn holen kann | vorher | jetzt |
|---|---|---|
| The matinee, mit Vin Cent (Gegner und Karten neu) | 1 | 56 |
| The main event, mit Cider (Grenze 30 statt 33, zweiter Stern 17 statt 20) | 48 | 491 |
| The Ancient Attic (Helfer stehen anders, jetzt ab Vin Cent), seit Rückmeldung 10 ersetzt | 2 | 10 |
| The loft above it (Helfer stehen anders, jetzt ab Cider), seit Rückmeldung 10 ersetzt | 3 | 56 |
| Her Jelliness, mit Vin Cent (neuer Kampf), seit Rückmeldung 11 ersetzt | 1 | 22 |

   Unverändert: Nibble, by night 6 Wege mit Barrel (mit Vin Cent 39), Fire at both ends 44, Claw-o-Matic 16, The Big One 360 (beide seit Rückmeldung 9 ersetzt). **Schwäche:** In Nibble muss man mit Barrel weiter fehlerfrei spielen, und beim Dachboden sind zehn Wege immer noch wenig. Der war ihm vorher zu leicht, deshalb bleibt er streng.
6. **„Mir ist unklar, dass bei Red Herring die Treffer doppelt zählen. Man sieht das nicht, man muss es wissen.“** (30.12.2026) Jetzt steht überall ein grünes ×2, wo es gilt: beim Boss im Kästchen, über dem Boss und am Schlag-Knopf.
7. **„Das nimmt eine völlig falsche Richtung. Viele Wege müssen gar nicht sein, aber es muss einen nachvollziehbaren Weg geben. Die Spiele werden einfach zu komplex.“** (30.12.2026) **Gemessen stimmt das.** Reactor No. 1 hat für drei Sterne genau einen von 625 Plänen, No. 2 einen von 1.296, No. 3 einen von 7.776, jeweils mit der ersten Gruppe, die es schafft. In No. 1 lässt sich dieser Plan in sieben Schritten herleiten, ganz ohne Probieren (gerechnet mit `weak_spots.mjs reactor`). Die Zahl der Wege war also nie das Problem, sondern die Zahl der Regeln:

| | Grundregel | dazu | wirkt auf spätere Schritte |
|---|---|---|---|
| Reactor No. 1 | eine | nichts. No. 2 und No. 3 bringen je eine Sonderregel | nichts |
| Dorf, Dachboden (erste Fassung) | eine | drei Helfer | das Brett selbst |
| Greifautomat, erste Fassung | eine, mit Serien ×2, ×3 | drei Helfer | jede Serie |
| Battle Square, zweite Fassung | zwei | sechs Fähigkeiten, drei Karten | vier Fähigkeiten und alle Karten |

   **Regeln seitdem:** Der dritte Stern braucht einen Weg, den man sich herleiten kann, mehr nicht. Figuren haben Eigenschaften, keine Fähigkeiten. Das erste Brett hat nur die Grundregel, jedes weitere höchstens eine Zusatzregel. Die beiden Tests, die viele Wege verlangten, sind wieder weg.

8. **„Es muss nicht immer super schwer sein. Es sollte nur nicht trivial sein, so dass man das Spiel einfach wegklicken kann.“** (30.12.2026) Das ist seitdem der Maßstab, und er entwertet die Härte aus Rückmeldung 2 und 7 als Ziel: Eine einzige richtige Lösung ist erlaubt, aber nicht gewollt. Gemessen wird, wie oft blindes Klicken und „immer das Nächstliegende“ die Sterne holen. Dazu: **„Suche nicht zwingend nach neuen Mustern, du kannst auch die Regeln ändern. Wenn eine Fähigkeit zu unbalanced ist, dann passe sie an.“**
9. **Greifautomat mit Wünschen** (30.12.2026, vom Nutzer freigegeben), siehe den nächsten Abschnitt.

10. **Dachboden: „Achte darauf, dass man versteht, was gemeint ist, und dass das gut nachvollziehbar ist. Vin Cent als Tunnel, ja, okay. Cider verstehe ich überhaupt nicht.“** (30.12.2026) Siehe „Dachboden, zweite Fassung“ unten.
11. **„Muss man denn überhaupt immer so viele Figuren dazunehmen? Ob uns eine zusätzliche Figur nicht immer wieder eine Mechanik aufzwingt, die wir gar nicht einbauen wollen oder für die wir keinen guten Platz haben.“** (30.12.2026) **Ja, genau das ist passiert.** Ciders Seil gab es nur, weil Cider noch etwas brauchte. Daraus ist die Regel 5 unter „Woran jede Idee gemessen wird“ geworden. Umgesetzt im Dachboden und beim Probeboss.

12. **„Den Tunnel von Vin Cent finde ich nicht so geschickt, weil er unmittelbar vorgibt: Geh so, dass du am Ende bei Vin Cent bist.“** (30.12.2026) Seine Vorschläge: ein Helfer, der einen über eine Lücke wirft („da ist nicht immer klar, wohin, weil man in vier Richtungen könnte“), oder Hindernisse, von denen einer eins zerschlägt. Barrels Platte gefällt ihm. Klarstellung: Nur ein richtiger Weg ist in Ordnung, bloß soll die Figur nicht sofort verraten, wann und wohin. „Wenn wir es vermeiden oder ein bisschen verschleiern können, sollten wir das versuchen. Wenn das die einzige Möglichkeit ist, ein tolles Rätsel zu bauen, dann ist das okay.“ **Gebaut ist der Werfer**, der Gang ist weg.

13. **„Wenn wir sagen, wir verkürzen die Hilfsfigur immer auf eine, dann müssen wir überlegen, ob wir das nicht komplett durchziehen müssen durch das gesamte Spiel.“** (30.12.2026) Nach der Abwägung angenommen, mit der Offiziersmesse als Ausnahme. Siehe „Eine Hilfsfigur im ganzen Spiel“ unten.

### Dachboden, zweite Fassung: alles finden (30.12.2026, gebaut)

- **Regel:** Jedes Feld, das Claude verlässt, ist weg. Jedes Fundstück zählt eins. Drei Sterne heißen: alles gefunden. Keine Werte und keine Summen mehr.
- **Je Raum hilft genau eine Figur.** Im ersten steht Barrel auf dem Feld vor einer Sackgasse („2×“ steht dran). Im zweiten steht Cider: Wer auf seinem Feld ist, kann sich über ein Feld hinweg werfen lassen, egal ob dort eine Lücke ist. Kleine Pfeile zeigen, wohin es geht, und auf seinem Feld leuchten die Landeplätze.
- **Warum Cider wirft:** Sein Vorbild ist der Springer. Vin Cent hat auch so drei andere Bretter mit drittem Stern, Cider hatte nur eins.
- **Der eine Gedanke:** Lass höchstens eine Sackgasse zurück, denn dort endet der Weg. Wer nur darauf achtet, findet in beiden Räumen immer alles.

| | das Rätsel | blind geklickt | immer zum nächsten Fund | mit dem einen Gedanken |
|---|---|---|---|---|
| The Ancient Attic, mit Barrel | Rechts sind zwei Sackgassen. Aus der hinter Barrel kommt man wieder heraus, die andere ist das Ende | 1 % | 22 % | 100 % |
| The loft above it, mit Cider | Zwei Sackgassen, oben rechts und unten rechts. Über Cider ist eine Lücke, die ins Auge fällt, der Wurf muss aber zur Seite, über ein Fundstück hinweg in die Ecke, und zu Fuß zurück. Danach kommen noch sieben Funde | 0 % | 6 % | 100 % |

Beim ersten Besuch holt blindes Klicken die zwei möglichen Sterne in höchstens 6 % der Fälle. Gesucht und gerechnet mit `attic_finds.mjs`, Tests wachen darüber, auch darüber, dass im zweiten Raum nichts abgeschnitten ist, der Wurf mitten im Weg liegt und nie über die Lücke geht.

**Fertig in der Schublade: das Hindernis.** Drei Felder sind versperrt, die Figur räumt genau eins frei, welches, entscheidet man selbst. Auch dafür gibt es gute Böden, 80 bis 90 in 40 Sekunden Suche (`attic_finds.mjs smash`). Für einen dritten Dachboden, falls Kapitel 3 einen braucht.

**Verworfen:** Ciders Seil (niemand hat es verstanden). Vin Cents Gang in eine abgeschnittene Kammer (Rückmeldung 12). Werte von 1 bis 5 (Kopfrechnen, und man sah nie, ob noch mehr geht). Zwei Helfer im selben Raum (zwei Zusatzregeln auf einmal).

**Schwäche:** Wer den Weg kennt, ist fertig, wie beim Reaktor. Ohne Helfer fehlt in beiden Räumen nur ein einziges Fundstück.

### Greifautomat, zweite Fassung: Wünsche (30.12.2026, gebaut)

- **Regel:** Der Greifer holt nur das Oberste, jeder Griff kostet eine Münze. Jeder wünscht sich zwei Plüschtiere, sichtbar in einer Blase. Wer beide hat, ist glücklich. Zwei, drei, vier Glückliche sind ein, zwei, drei Sterne.
- **Wünsche:** Claude Vogel und Slime, Air is... Pilz und Qualle, Red Herring Qualle und Vogel, Barrel Slime und Pilz, Vin Cent Geist und Slime, Cider Qualle und Geist. Wer dazukommt, bringt keinen Vorteil, sondern einen weiteren Wunsch: Man muss neu überlegen, wen man glücklich macht. Auf 400 Zufallsautomaten ist keiner bevorzugt (81 bis 89 % sind bei einer besten Lösung dabei).
- **Weg sind** die Serien, die Werte, der Hauptpreis und die drei Fähigkeiten von Barrel, Vin Cent und Cider.
- **Verteilt wird von allein**, immer so, dass möglichst viele glücklich sind. Wer es schon ist, bleibt es, wenn es geht. Was keiner braucht, liegt grau neben den Münzen.
- **Bonus am zweiten Automaten** (Idee des Nutzers: „Wünsche können auch heißen, dass eine Puppe einen einmaligen Bonus gibt“): Jeder Glückliche legt eine Münze nach. Das bremst blindes Klicken, denn wer niemanden glücklich macht, bekommt auch keine Münze. **Die Reihenfolge wird dadurch nicht wichtig:** Jedes fehlende Tier macht höchstens einen unglücklich, die Münze kommt also immer rechtzeitig. *Verworfen:* eine Münze schon für das erste gewünschte Tier. Auf 2.208 Zufallsautomaten war „immer der nächste Wunsch“ damit in 83 % der Fälle das Beste, ohne Bonus in 77 %, mit der gebauten Regel in 66 %.

| | Der eine Gedanke | danach | blind geklickt | immer der nächste Wunsch |
|---|---|---|---|---|
| Claw-o-Matic, 8 Münzen, drei Sterne mit Barrel | Es gibt nur zwei Pilze, beide im letzten Stapel, einer ganz unten | 5 Wege | 1 % | 8 % |
| The Big One, 7 Münzen, drei Sterne mit Vin Cent | Es gibt nur eine Qualle, ganz unten im vierten Stapel. Air is... oder Red Herring geht leer aus | 10 Wege | 8 % | 33 % |

Beim ersten Besuch holt blindes Klicken die zwei möglichen Sterne in 23 % und 6 % der Fälle. Gerechnet mit `claw_bonus.mjs` und `claw_plans.mjs`, Tests wachen darüber.

**Verworfen:** mein erster Automat mit Wünschen, auf dem nur eine einzige Kombination drei Sterne brachte (Rückmeldung 8). Eine Münze mehr hätte ihn trivial gemacht, dann reicht immer der nächste Wunsch.

**Schwächen:** Beim ersten Besuch von Claw-o-Matic reicht es für zwei Sterne, immer den nächsten Wunsch zu holen, erst mit Barrel muss man überlegen. Am zweiten Automaten bringt Cider keinen Stern mehr, nur einen Wunsch, den man links liegen lassen darf.

### Battle Square, dritte Fassung: wunde Punkte (30.12.2026, gebaut)

**Anlass:** Rückmeldung 7. Wunsch des Nutzers: weiter bestimmen, wer wann in den Kampf geht, aber „mehr in die Richtung, wie es beim Reaktor war. Jeder hat bestimmte Eigenschaften, und die wirken sich so oder so aus. Der Kampf kann recht abstrahiert werden.“

- **Regel 1:** Jeder Gegner zeigt seine wunden Punkte, ein bis drei Zeichen. Werden alle getroffen, geht er zu Boden und bringt seinen Applaus.
- **Regel 2:** Wer gekämpft hat, setzt den nächsten Kampf aus. Das ist das „wann“ und der Unterschied zum Reaktor, wo jeder nur an eine Tür geht.
- **Sonst nichts.** Keine Fähigkeiten, keine Stärken, keine Karten, keine Höchstzahl im Ring. Jeder bringt seine zwei Zeichen aus dem Reaktor mit. Neu sind nur Vin Cent (Fights, Guards) und Cider (Errands, Talk).

**The matinee, drei Sterne mit Vin Cent ab 20 von 24 Applaus:**

| Kampf | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Wunde Punkte | Talk, Fights | Guards, Guards, Talk | Guards, Errands | Talk, Errands |
| Applaus | 5 | 8 | 7 | 4 |

Herleitung: Höchstens 4 Applaus dürfen fehlen, also müssen die ersten drei zu Boden. Errands hat nur Red Herring, also steht er in 3 und fehlt in 2 und 4. In 2 bleiben für zweimal Guards nur Barrel und Vin Cent. Vin Cent fehlt damit in 1, dort muss Claude hin. Talk in 2 übernimmt Air is...

**The main event, drei Sterne mit Cider ab 31, also alle fünf:**

| Kampf | 1 | 2 | Pause | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Wunde Punkte | Fights | dreimal Talk | | Fights, Talk, Errands | Fights, Guards, Errands | Errands |
| Applaus | 2 | 9 | | 7 | 9 | 4 |

Herleitung: Dreimal Talk geht nur mit Claude, Air is... und Cider. Damit fehlt in 3 jeder, der Talk hat, also muss genau das gestrichen werden. Der Rest folgt daraus.

**Die Pause ist zurück, als einzige Zusatzregel des zweiten Programms.** Man streicht einem späteren Gegner einen wunden Punkt, mit einem Klick darauf. Einen muss jeder behalten. *Schwäche:* Solche Programme sind selten, zwei in zweieinhalb Minuten Suche (rund 1,2 Millionen Versuche). Für ein drittes müsste man länger suchen oder eine andere Zusatzregel nehmen.

**Gerechnet** (`weak_spots.mjs`): Solche Bretter gibt es reichlich, in einer Minute rund 1.900 mit vier und 560 mit fünf Kämpfen. Bedingungen: Jeder Neue hebt den Bestwert, die beste Lösung ist ohne Probieren herleitbar, und weder „der Reihe nach“ noch „das Wertvollste zuerst“ bringt drei Sterne. Zu sechst steht auf Zufallsbrettern kein Team in mehr als 13 % der Kämpfe.

**Schwächen:** Es sieht dem Reaktor ähnlich, das Bild muss den Kampf tragen. Red Herring ist bis Cider kommt der Einzige mit Errands und zu sechst mit 41 % am häufigsten im Ring. Beide Programme haben für drei Sterne nur eine Lösung. Wer sie kennt, ist fertig, wie beim Reaktor.

**Verworfen:** Zahlen je Figur mit „trifft doppelt“ und „prallt ab“ (wieder Kopfrechnen). Jeder kämpft nur einmal (dann ist es der Reaktor). Die zweite Fassung mit weniger Karten (die sechs Fähigkeiten blieben).

**Bosse allgemein:** Aus der Rückmeldung zum Battle Square („das sollten wir allgemein beherrschbarer machen“) ist ein eigener Entwurf geworden: vier feste Plätze, alle anderen helfen ohne Knopf, und Figuren entwickeln sich von Kapitel zu Kapitel. Er steht in [13_Weitere_Kapitel.md](13_Weitere_Kapitel.md) §2 „Bosse: vier Plätze“. Gemessen dazu: Red Herring spart mit seinem Knopf heute 1 bis 5 Runden je Boss, als festes Kästchen in Runde 4 wären es 2 bis 4. Er ist also stark, man sieht es nur nicht. Alle vier Runden wegschauen ist zu viel, dann wäre bei Blandzilla und Baron Bale stures Wiederholen schon die beste Lösung.

### Entscheidungen

- **Die Pause gibt es nur im zweiten Programm.** Das erste hat nur die Grundregeln, so wie Reactor No. 1.
- **Wer aussetzt, darf stehen bleiben.** Schickt man jemanden nachträglich in den Kampf davor, trifft er im nächsten nichts und zeigt „sits out“, statt dass der Plan umgebaut wird.
- **Die Felder bleiben leer, bis jemand hineingeht.** Zuerst standen darin die Zeichen, die dort zählen. Der Nutzer: „Das sollte man doch selbst sehen können. Mich hat es erstmal verwirrt.“ (30.12.2026) Leere Felder sahen aus wie schon belegt, und das Vergleichen ist hier das Spiel. Der Reaktor zeigt es auch nicht.
- **Der Applaus steht schon vor der Glocke da.** Planen statt überraschen, die Vorstellung ist nur noch das Bild dazu.
- **Vin Cent schläft weit weg vom Feuer.** Im ersten Entwurf des zweiten Dorfs lag sein Haus direkt daneben. Er wachte in der ersten Runde von allein auf, das war geschenkt.
- **Gezeigt wird nur der nächste Schritt:** kleine Flammen an den Häusern, die als Nächstes brennen; am Greifautomaten, welche Wünsche schon erfüllt sind; im Battle Square, welche wunden Punkte schon getroffen sind. Im Dorf steht die Zahl der noch stehenden Häuser, die Sterne gehen also aus, während es brennt.
- **Vin Cent und Cider bekommen keine eigenen Züge für die Bosse.** *Uncork* und *Light it* aus der ersten Fassung des Battle Square sind damit hinfällig. In Kapitel 3 helfen beide von der Seite, siehe [13_Weitere_Kapitel.md](13_Weitere_Kapitel.md) §2 „Bosse: vier Plätze“.
- **Namen:** Das Dorf heißt Nibble, passend zu Mount Nibble. „Ghosttown Estates“ bleibt die Vergessene Stadt.

**Verworfen:** Stapel, die in Lücken nachrutschen (mehr zu erklären, Gleichstände bräuchten eine Zusatzregel). Der Battle Square als drei Bosskämpfe hintereinander mit Handicaps (Rückmeldung 3) und als Plan mit Fähigkeiten und Karten (Rückmeldung 7).

**Offen:** ob zwei Bretter je Bude nötig sind, wenn man je Lauf nur eine Bude besucht.

## Woran jede Idee gemessen wird

1. **Eine Regel, ein Handgriff.** In einem Satz erklärbar.
2. **Man erkennt den Ort wieder.** Das Spiel passt zu dem, was dort passiert ist.
3. **Figuren haben keine Knöpfe.** Eigene Fähigkeiten gibt es nur im Boss, wie in Kapitel 1.
4. **Planen statt Reaktion.** Man spielt jede Aufgabe viele Male. Geschicklichkeit aus der Vorlage wird deshalb zu Zügen. **Bestätigt am 30.12.2026:** Der Nutzer brachte einen echten Greifer ins Gespräch (seitwärts, nach hinten, im richtigen Moment loslassen). Verworfen, am Greifautomaten und als eigene Bude ohne Sterne: Wer richtig überlegt hat, soll nicht am Timing scheitern, und bei rund zehn Wiederholungen bliebe es jedes Mal ein Risiko. Dafür gesprochen hätte die Abwechslung zum Nachdenken.
5. **Jede Figur braucht einen guten Platz im Kapitel, nicht einen auf jedem Brett** (Anstoß des Nutzers, 30.12.2026). Zwei Fälle:
   - **Sie bringt nur eine Eigenschaft mit,** Zeichen wie im Reaktor oder einen Wunsch wie am Greifautomaten. Dann kostet sie keine Regel, und alle dürfen dabei sein.
   - **Sie bringt eine eigene Mechanik mit,** ein Feld, einen Gang, eine Rakete. Dann höchstens eine je Brett oder Boss, und nur, wenn man auf den ersten Blick versteht, was sie tut. **Wann und wohin** sie gebraucht wird, soll sie möglichst nicht verraten (Rückmeldung 12). Alle anderen schauen zu, und das Brett zeigt sie nicht.
   - **Kontrollfrage:** Würden wir die Mechanik auch einbauen, wenn die Figur nicht übrig wäre? Wenn nein, bleibt sie draußen.
   - **Was das kostet:** Eine neue Figur ändert nicht mehr jedes alte Brett. Sie muss dafür irgendwo einen dritten Stern öffnen, sonst lohnt es sich nicht, sie zu holen.
   - **Stamm und Helfer:** Claude, Tofa, Air is... und Barrel sind der Stamm, Red Herring, Wi-Fi, Vin Cent und Cider die Helfer. Das gilt überall, siehe unten. **In Kapitel 3 passt es nicht ganz:** Tofa fehlt in den drei Spielen, Red Herring ist von Anfang an dabei, und Barrel kommt erst später dazu.

### Eine Hilfsfigur im ganzen Spiel *(entschieden und gebaut, 30.12.2026)*

**Regel:** der Stamm und je Brett höchstens ein Helfer mit eigener Regel. Ein zweiter darf mit, wenn er dasselbe tut wie jemand, den man schon kennt. Der Helfer, den man für drei Sterne braucht, darf auch einer sein, der erst spät dazukommt. **Einzige Ausnahme: The officers’ mess.** Dort braucht man Wi-Fi und Red Herring wirklich beide, und es ist das letzte Brett seiner Art.

**Anlass:** Der Nutzer wollte das entweder konsequent durchziehen oder bewusste Ausnahmen machen, aber erst wissen, was verloren geht. „Vielleicht die zweite Figur anders einbinden.“

**Umgesetzt:**
- **Claude’s life story:** Red Herring hört nur zu. Bestwert zu sechst 46 statt 52, Grenzen gleich.
- **Bosse in Kapitel 2:** Bei Baron Bale und Captain Kaboom hilft Red Herring, bei Big Funkus Wi-Fi (`helper` am Boss). Der andere schaut zu und hat dort keinen Knopf. Höchstens fünf Knöpfe statt sechs, Grenzen gleich.
- **Dorf:** Cider steht wie Barrel vor einem Haus, statt darüberzufliegen, in Nibble unten links, in Fire at both ends in der Mitte. Beide Häuser gehörten zur alten besten Lösung, also muss man neu überlegen. Es gibt jetzt 138 statt 219 und 624 statt 960 Wege zu drei Sternen, ein Teil des Geschenks ist also weg.
- **Kapitel 1** bleibt, wie es ist.

**Zahlen vor dem Umbau:**

**Wo mehr als ein Helfer mit eigener Regel mitmachte** (Stamm nicht mitgezählt): 7 Bretter, alle in Kapitel 2 und 3. Kapitel 1 hielt die Regel schon ein. Reaktor, Schlange, Vogel, Greifautomat und Battle Square zählen nicht, dort tun alle dasselbe.

| Brett | dritter Stern durch | zweiter Helfer | ohne ihn |
|---|---|---|---|
| Claude’s life story | Wi-Fi | Red Herring | nichts fehlt, 46 von nötigen 45 |
| **The officers’ mess** | Wi-Fi **und** Red Herring | beide nötig | höchstens zwei Sterne (44 oder 42 von 48) |
| Baron Bale | Barrel | Wi-Fi | nichts, gleich viele Runden |
| Big Funkus | Wi-Fi | Red Herring | nichts fehlt, 8 statt 7 Runden |
| Captain Kaboom | Red Herring | Wi-Fi | nichts, gleich viele Runden |
| Nibble, by night | Barrel | Vin Cent, Cider | nichts fehlt, 17 von nötigen 17 |
| Fire at both ends | Vin Cent | Cider | nichts fehlt, 18 von nötigen 17 |

**Was verloren geht:** Gezählt ist, bei welchem Neuzugang die alte beste Antwort nicht mehr die beste ist. Alles, was man für den dritten Stern neu überlegen muss, bleibt erhalten, außer in der Offiziersmesse, deshalb die Ausnahme. Verloren sind zwei Momente, Red Herring in der Lebensgeschichte und bei Big Funkus, beide erst, wenn drei Sterne schon möglich sind. Die beiden mit Cider im Dorf bleiben in anderer Form. **Warum es kaum schadet:** Ein später Helfer machte den dritten Stern vor allem leichter. In Nibble gibt es mit Barrel 6 Wege, mit Vin Cent 39, mit allen dreien 219. In Fire at both ends sind es mit Vin Cent 44, mit Cider dazu 960.

**Die zweite Figur anders einbinden: gleiche Hilfe statt neuer Regel.** So machen es Schlange und Vogel, und jetzt auch Cider im Dorf. Nur mit Barrel gerechnet muss man in Nibble bei 10 von 27 Häusern neu überlegen, in Fire at both ends mit Vin Cent bei 11 von 26. Es kommt also darauf an, vor welchem Haus er steht.

**Verworfen:** *die Regel erst ab Kapitel 3* (dann hätte Kapitel 2 weiter bis zu sechs Knöpfe im Boss). *Die Messe auch kürzen* (dann nur noch zwei Sterne, oder neue Grenzen und ein leichteres letztes Brett). *Nibble nur mit Barrel, Fire at both ends nur mit Vin Cent* (neue Bretter wären nötig gewesen, und dem Nutzer gefiel das Dorf).

Gerechnet mit [one_helper.mjs](spec/assets/sim/kapitel3/one_helper.mjs) und [same_help.mjs](spec/assets/sim/kapitel3/same_help.mjs).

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
| Battle Square | planen, wer in welchem Kampf welchen wunden Punkt trifft | ★ gebaut, dritte Fassung. Die erste Fassung war der Boss aus Kapitel 1 mit einem Handicap nach jedem Kampf (siehe oben) |
| Chocobo-Rennen | **Kraft einteilen.** Auf welchen Abschnitten sprintest du? | |
| Greifautomat | **Stapel abräumen.** Du bekommst immer nur das Oberste. Der Hauptpreis liegt unten | ★ gebaut, mit Wünschen statt Hauptpreis (siehe oben) |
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
