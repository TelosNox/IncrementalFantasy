# Die Stadt als Karte

Stand 30.12.2026. Seit diesem Tag ist das hier das Spiel und die Startseite (`index.html`), auch auf GitHub Pages. Entstanden als Probe neben dem Durchstich ([11_Durchstich_Bauplan.md](11_Durchstich_Bauplan.md)). Code in `src/grid/`, Tests in `tests/grid.test.ts`.

**Stand der Abnahme:** Der Nutzer hat das Kapitel am 27.12.2026 ganz durchgespielt, es passt vorerst. Wie es weitergeht: [13_Weitere_Kapitel.md](13_Weitere_Kapitel.md).

**Anlass:** Der Durchstich war dem Nutzer für ein ganzes Spiel zu wenig Abwechslung und zu wenig Entwicklung. Gefehlt haben eine Metaebene mit Käufen, echte Orte für die Spiele, Abzweigungen und Nebenquests.

---

## 1. Regeln

- **Alles ist ein Knoten.** Jeder zeigt Tätigkeit, Stunden und Ertrag, manche verlangen einen Gegenstand oder Bills. Auch jede Wahl ist ein eigener Knoten: zahlen, bauen, kaufen, jemanden mitnehmen. Der Plan nennt deshalb nur Orte, nie, was man dort tut (Vorgabe des Nutzers, 26.12.2026).
- **Ein Lauf hat 100 Stunden**, dann fällt der Meteor. Die Gruppenstufe bleibt. Bills und Gekauftes sind weg, nur der Taucheranzug bleibt.
- **Gegenstände gelten für einen Lauf.** Bretter sind verbraucht, sobald etwas daraus gebaut ist, nur der Handkarren lässt genug übrig (§3). Mengen gibt es keine: Ein Ort gibt immer genau so viel, wie ein Bau braucht.
- **Alle zehn Rätsel liegen auf dem Hauptweg** und werden gleich entlohnt: Bills nach Sternen, weniger Stunden, eine Memory je neuem Stern. Einen weiteren Bonus gibt es nirgends (Entscheidung des Nutzers, 26.12.2026). Vorher waren die Schmieden als Einzige freiwillig, brachten keine Bills und dafür ein Schwert für genau einen Boss. Der Umweg lohnte sich mit drei Kugeln nicht und mit vier gerade so. Das Schwert ist jetzt immer gleich stark.
- **Sterne und Stufe haben getrennte Aufgaben:** Bei Rätseln zählen nur die Sterne (0, 1, 2, 3 Sterne kosten 20, 10, 5, 1 Stunden, überall gleich). Die Stufe macht nur die Wege schneller, alle gleichmäßig.
- **Rätsel sind von Hand gebaut und fest.** Derselbe Knoten ist immer dasselbe Rätsel. Dieselbe Spielart kommt später wieder, anders und schwerer: drei Reaktoren, drei Bosse, zwei Bars, zwei Schmieden.
- **Schlecht gespielt heißt länger, nie Ende.** Ohne Stern sind 20 Stunden weg, oft kommt dann der Meteor. Mehr Sterne bringen auch mehr Bills. Drei Sterne gibt es oft erst mit mehr Leuten oder Kugeln.
- **Am Anfang ist alles Handarbeit**, auch jeder Schritt auf der Karte. Es gibt keine Empfehlungen.
- **Klassentreffen kommen von selbst**, wenn die Gruppe einen festen Ort zum ersten Mal schafft: Fort Knoxious (Halt 10) und Blandzilla (Halt 22). Das erste setzt die Gruppenstufe auf 0, danach öffnet „By heart“. Blandzilla ist das Ende der Probe.
- **Ein Klick, ein Ort, ein Halt.** Von selbst geht nur weiter, was im Plan steht. Bis zum 26.12.2026 liefen die Dächer am Stück und zählten als ein Halt. Das war nicht zu vermitteln, weil die Gruppe hinter dem Tunnel trotz nur eines Ziels wartete (Entscheidung des Nutzers). Wer oben herum will, braucht jetzt zwei Halte mehr. Der Knopf zeigt vorher, was der ganze Umweg dauert und bringt.
- **Der Meteor fällt nicht mehr von selbst, nur weil nichts mehr zu schaffen ist** (Rückmeldung 27.12.2026: Man erfuhr nicht, was für welchen Weg gefehlt hätte). Die Gruppe wartet, jeder Weg zeigt, was fehlt, und ein Klick beendet den Lauf. Ausnahme: Hat in einem Lauf niemand geklickt, endet er auch ohne Klick, sonst wäre die Automatik keine mehr. Was am knappsten gefehlt hat, steht danach bei Last Stop, auch wenn eine Aufgabe zu lange gedauert hat. Kosten: ein Klick mehr je Lauf, im Test rund eine Minute bis zum Ende. Verworfen: nur nachträglich anzeigen (dann ist der Vergleich zwischen den Wegen weg).
- **Nebenquests führen nur zurück** an den Ort, von dem man kam, mit einem Klick und ohne Zeit. Niemand spielt denselben Ort im selben Lauf zweimal (Rückmeldung 26.12.2026: nach der Katze kam die Bar noch einmal).
- **Neue Wege dauern beim ersten Mal doppelt so lang** (Idee des Nutzers, 26.12.2026). Jeder Lauf, der direkt davor endet, **erkundet** sie und nimmt ein Drittel des Aufschlags weg. Nach drei Läufen ist er also auf jeden Fall weg, danach zählt nur noch die Stufe. Rätsel haben keinen Aufschlag, dort kostet der erste Besuch schon mehr, weil Sterne fehlen. Orte mit fester Dauer (zahlen, kaufen, bauen) haben auch keinen.
- **Nebel:** Zu sehen ist nur, wo jemand war, und die Nachbarn als Fragezeichen mit Tätigkeit. Nur der Turm ragt von Anfang an als Umriss heraus, als Ziel in Sichtweite.
- **Die Stadt hat Tiefe** (Idee des Nutzers, 26.12.2026): Der Zug hält ganz hinten, klein und im Dunst, der Weg führt nach vorn. Unterhalb der Mitte fällt das Gelände ab, dort stürzt Claude in den Blumenkeller. Vorn rechts steht der Turm, und jeder Ort darin liegt auf der passenden Höhe: Empfang und Lift unten, dann Fenster, Labor, Kantine, Treppe, Reaktor, Sitzung, Blandzilla auf dem Dach. Ein Test prüft die Reihenfolge.
- **Keine Linie läuft durch den Turm** oder unter einem fremden Ort durch, auch das prüft ein Test (Rückmeldung 27.12.2026).
- **Die Kante quer durch die Karte passt zur Geschichte:** Bis Fort Knoxious spielt alles oben, der Sturz in den Blumenkeller geht genau an ihr hinunter, danach folgen Bar, Kanal und Turm.
- **Der Hafen liegt am Wasser, der Kanal ist ein Abfluss,** der dorthin führt. Beide enden beim Boot.
- **Bedingungen und Funde stehen am Ort:** links oben, was er verlangt (ausgegraut, solange es fehlt), rechts oben, was es dort gibt. Eine Bedingung gilt immer für den ganzen Ort, egal woher jemand kommt. Der einzige Ort mit zwei Schlüsseln je nach Weg war der Kanal (Anzug oder Matrose). Der Matrose ist gestrichen, der Hafen führt jetzt direkt zum Boot. Ausprobiert und verworfen (Rückmeldung 27.12.2026): das Zeichen auf jeder Linie dorthin. Braucht jeder Weg dasselbe, gehört es an den Ort.

### Was gerade groß ist (28.12.2026)

**Links die Karte, rechts der Ort. Ein Minispiel ersetzt nur die Karte, sonst bewegt sich nichts.**

| Lage | Links, groß | Rechts |
|---|---|---|
| Unterwegs, Weg wählen | die ganze Karte | die Gruppe am Ort, darunter die Wege als Liste untereinander |
| Minispiel | oben Name, Kosten und Regel, darunter das Spielfeld, unten Ergebnis und Sterne | unverändert die Gruppe am Ort |
| „By heart“ und „Records“ | die ganze Karte, der Plan wird darauf gezeichnet | die Liste |

- **Der Weg dahin** (Rückmeldungen des Nutzers): Zuerst steckten auch die Minispiele in der schmalen Spalte. Danach war immer groß, was gerade dran ist, auch die Wegwahl mit Karten nebeneinander. Gespielt fühlte sich das schlechter an: Eine Liste untereinander neben der großen Karte wählt sich flüssiger. Zuletzt rückte die Karte im Minispiel als Ausschnitt nach rechts. Das ständige Springen störte, und im Minispiel braucht sie niemand.
- **Festes Querformat:** Die große Fläche ist in jedem Fenster etwa 10:7. Auf hohen Fenstern bleibt unten Rest. Einmal füllte sie die ganze Höhe und wurde zum Hochformat.
- **Ein Rahmen für alle sieben Spiele** (Idee des Nutzers, `src/squelch/Frame.svelte`): Kopf, Spielfeld und Ergebnis sitzen in jedem Spiel an derselben Stelle. Das Spielfeld wächst, bis Breite oder Höhe aufgebraucht ist. Im Kopf ist immer eine Zeile frei für das, was gerade wichtig ist, damit das Feld nicht springt. Rückgängig ist ein kleiner gebogener Pfeil oben rechts am Feld.
- **Boss:** Er ist das Größte im Kampf. Seine nächsten Züge stehen als schmale Reihe unter ihm, die eigenen Aktionen als kompakte Liste rechts. Vorher lagen sie über die ganze Breite verteilt, und jede Runde kostete eine lange Mausbewegung.
- **Rückgängig bleibt, statt nur neu zu beginnen** (Vorschlag, Nutzer noch unentschieden): Beim Wurm fällt ein Fehler oft erst nach mehreren Schritten auf. Ein Neubeginn hieße, alle richtigen Schritte noch einmal zu klicken, und das ist stures Klicken.
- **Offen:** ob auch in anderen Minispielen die Mauswege zu lang sind.

## 2. Bills, Stufe, Memories

| | Woher | Wofür | Weg beim |
|---|---|---|---|
| **Bills** | jeder Knoten | zahlen und kaufen an festen Orten | Meteor |
| **Gruppenstufe** | steigt von selbst mit allen verdienten Bills, auch den ausgegebenen | alle Wege schneller | Klassentreffen |
| **Memories** | alles, was zum ersten Mal passiert, neue Sterne, nach dem ersten Treffen je drei Halte eines Laufs | auswendig lernen | nie |

Das Klassentreffen hat zwei Wirkungen, Automatik und schnellere Läufe (Vorgabe des Nutzers, 26.12.2026). „By heart“ trennt dabei **Hinlaufen** und **Aufgabe**:

- **Walks by itself:** Die Gruppe läuft eine **Anzahl Halte** von selbst, immer von Last Stop aus. Jedes Klassentreffen bringt drei, mehr **Länge** ist ein Upgrade, jede Stufe kostet eine Memory mehr als die vorige (1, 2, 3, 4 …), egal wohin der Weg führt. Gespart werden nur die Klicks, Stunden und Bills kostet jeder Halt wie immer. **Kaufen und Wählen sind getrennt:** Gekauft wird nur die Länge, verteilt wird sie frei und jederzeit neu. Die Plätze stehen nummeriert nebeneinander, dieselben Nummern stehen auf der Karte. **Von selbst los** geht es nur nach einem Meteor, nie direkt nach dem Kauf oder einem Klassentreffen (Rückmeldung 26.12.2026: Die Gruppe rannte los, während noch Memories auszugeben waren). **Umplanen auf der Karte** (Idee des Nutzers, 27.12.2026): Ein Klick auf irgendeinen bekannten Ort legt den Weg dort hindurch. Davor bleibt alles bis zur letzten passenden Gabelung, dahinter geht der alte Weg weiter, sobald sich beide treffen. Ein Klick auf einen geplanten Halt lässt den Weg dort enden. Das Spiel sagt, wenn ein Halt hinten keinen Platz mehr hat oder ein Ort zu weit weg ist. **Wer neben dem Plan läuft, klickt selbst, und sobald die Gruppe wieder auf einem geplanten Halt steht, geht es von selbst weiter,** egal wie sie dorthin kam (Rückmeldung 27.12.2026: Nach einem Umplanen unterwegs musste man den ganzen restlichen Lauf klicken). Vorher zählte, ob der ganze bisherige Weg zum Plan passte. Neben dem Plan steht, ab welchem Ort es wieder losgeht. Verworfen: den Weg am angeklickten Ort immer enden zu lassen, dann müsste man alles dahinter neu setzen. An einer Gabelung fragt das Spiel nach der Richtung (Rückmeldung 26.12.2026: „Wieso sind da Kosten drin?“, vorher lag beides auf einem Knopf). Gibt es hinter einem gewählten Halt nur einen Weg, füllt das Spiel die freien Plätze selbst. Ist an einem geplanten Halt etwas Neues in Reichweite, hält die Gruppe an und wartet.
- **Knows the place by heart:** Was am Halt zu tun ist, bleibt Handarbeit, bis die Gruppe auch das lernt. Für einen einzelnen Ort zu zahlen lohnt nur, wenn er dadurch im Lauf etwas spart (Vorgabe des Nutzers): Er läuft dann von selbst **und kostet nur noch die halben Stunden**. Angeboten werden nur Rätsel auf dem eigenen Weg. Es läuft dann so gut wie der eigene Bestwert und lässt sich jederzeit wieder von Hand spielen.
- **Im Menü steht die Zeit still**, auch mitten in einer Aufgabe. Das Menü bleibt offen, bis der Spieler es verlässt, und die Aufgabe ist danach unverändert. Wer eine Aufgabe lernt, während die Gruppe davorsteht, muss sie nicht noch einmal von Hand machen (Rückmeldung 26.12.2026: Das Spiel sprang in die Aufgabe, bevor man sie lernen konnte).
- **Goes quicker:** Jeder Weg gehört zu einer **Spezialität** (Wachen, Gelände, Reden, Botengänge). Wer sie beherrscht, bringt sie den anderen bei: je Stufe 30 % weniger Zeit auf allen solchen Wegen, für immer, drei Stufen. Dazu stetiges Training, auch drei Stufen. An jedem steht der Stand („1/3“), volle bleiben sichtbar (Rückmeldung 27.12.2026: Die Grenze war nicht zu sehen). Bekannte Wege dauern nach dem Treffen ohnehin nur halb so lang.

**Warum Spezialitäten jetzt wieder:** Als Stufen je Figur haben sie andere Wege bestraft, weil Bills sofort und nach jedem Treffen neu zu verteilen waren. Als dauerhafter Kauf bestimmen sie nur die Reihenfolge, in der Wege schneller werden. Verworfen: ein allgemeiner Faktor allein (keine Wahl), Orte in beliebiger Reihenfolge lernen (unklar, welcher Weg gilt), jeder Halt einzeln mit eigenem Preis für Laufen und Aufgabe zusammen (vermischt zwei Dinge, der Nutzer wollte sie getrennt). Offen: Memories, die ein Rätsel leichter machen, statt es zu automatisieren.

Der Plan zeigt vorher, wie viele Stunden und Bills am Ende bleiben. Fehlt unterwegs etwas, hält die Gruppe an und sagt, was fehlt, statt still etwas anderes zu tun (Rückmeldung 26.12.2026: „sonst wird es ja irgendwas“). Ein Blumenbeet gilt im Plan nur für einen Lauf, weil das nächste mehr als doppelt so lange dauert und damit eine neue Entscheidung ist.

**Warum keine Stufen je Figur** (Rückmeldung 26.12.2026): Über die Hälfte der frühen Stunden war Barrels Sache, also bekam er alles. Andere Wege wurden dadurch bestraft. Verworfen: gesparte Stunden am Knopf anzeigen (behebt die Bestrafung nicht), Stufe nach dem besten einzelnen Lauf (ein gleich guter Lauf brächte nichts).

## 3. Entscheidungen, die etwas bringen

Anlass (Rückmeldung 26.12.2026): Zuerst gab es nur noch eine echte Wahl. Danach lag in jedem Abschnitt ein Tagweg und ein Nachtweg, und das war „ein reiner Zwang, dem Spiel zu folgen“: Die Uhrzeit gab die Antwort vor, brachte nichts und machte einen festgelegten Plan immer wieder falsch. Jetzt geht es an jeder Stelle um etwas anderes, und nicht jeder Abschnitt braucht eine Gabelung.

| Ort | Entscheidung |
|---|---|
| Nach Vaultron | Dächer: länger, bringen **Bretter**. Tunnel: kurz, bringt nichts |
| Bar Cloud Nine | **Dirty dishes:** Stunden gegen 45 Bills |
| Honest Hammer | **A pile of wheels:** 3 Stunden für einen Handkarren, alle Wege danach 25 % kürzer. Braucht Bretter, verbraucht sie aber nicht |
| Danach | **Zoll:** 110 Bills, 3 Stunden. **The queue:** umsonst, lang |
| Reactor No. 2 | **Hardware store:** Dosenöffner für 60 Bills. Ohne ihn gibt es bei Fort Knoxious keine 3 Sterne, bis alle fünf Figuren dabei sind, und bei Blandzilla nie. Auswendig zählt immer der Bestwert: einmal mit Öffner 3 Sterne holen, lernen, danach den Laden auslassen (Idee des Nutzers, 26.12.2026) |
| Danach | **Broken catwalk:** Bretter drüberlegen, sehr kurz. **Along the pipes:** lang, geht immer |
| Blumenkeller | **A bed of flowers:** jeder Lauf dauert für immer 5 Stunden länger. Fünfmal, jedes Beet kostet mindestens doppelt so viel wie das vorige, meist fast den ganzen Rest des Laufs |
| The Wobbly Table | **Hafen:** führt zum Boot, braucht nichts. **Smokers’ corner:** Angestellter, öffnet den Lift. Oder gleich weiter über Rush hour (Bills) oder Baustelle (Bretter), beide gleich lang |
| The dress code | **Taucheranzug:** einmalige, teure Nebenquest. Danach ist der Kanal für immer offen und der Weg zum Turm dauert weniger als ein Drittel |
| Boot | **Leiter** für 300 Bills |
| Company square | **Empfang:** lang, 140 Bills und ein **Besucherausweis**. **Lift** mit dem Angestellten. **Fenster** mit Leiter oder Brettern |
| Labor | **Kantine:** Sandwich für 300 Bills, 12 Stunden mehr |
| Labor nach oben | **Fifty-nine floors:** die Treppe, sehr lang, geht immer. **The executive lift:** 2 Stunden, nur mit dem Besucherausweis vom Empfang. Wer unten den langen Weg nimmt, spart ihn oben |
| Reactor No. 3 | **Window cleaners:** mit Leiter oder Brettern. **Board meeting:** länger, braucht nichts, 220 Bills. Ein Satz Bretter reicht für das Fenster unten oder die Gondel oben, die Leiter für beides |

**Die Bretter sind die Kernentscheidung.** Ob man sie holt und ob sich der Handkarren dazu lohnt, hängt vom Ziel des Laufs ab. Ein Test prüft das auf drei Gruppenstufen:

| Ziel | am schnellsten |
|---|---|
| Reactor No. 2 | keine Bretter holen |
| Fort Knoxious | Bretter für den Catwalk |
| Blandzilla | Bretter für beides, Handkarren und Catwalk |

**Der Handkarren verbraucht die Bretter nicht mehr** (Frage und Entscheidung des Nutzers, 31.12.2026: „Warum sollte ich hier A pile of wheels wählen?“). Vorher fehlten sie danach am Catwalk, und der lange Weg dort kostete mehr, als der Karren je einbrachte. Gespart auf dem schnellsten Weg, Stufe 8 mit drei Figuren:

| Lauf bis | vorher | jetzt |
|---|---|---|
| Fort Knoxious | −33 h | −2 h |
| Sword & Sandwich | −19 h | +11 h |
| Company square | −9 h | +21 h |
| Ende | +128 h | +159 h |

Für einen kurzen Lauf lässt man ihn also stehen, für einen langen nimmt man ihn mit. **Damit ist überholt,** dass ein Satz Bretter nur für eines von beidem reicht: Zwischen Karren und Catwalk wählt man nicht mehr. Für Catwalk, Fenster und Gondel gilt es weiter. Verworfen: ein stärkerer Karren (halbe Wege), er wäre bis Fort Knoxious eine Falle geblieben (−20 h). Und 20 statt 25 %: Bis Sword & Sandwich und Company square spart er damit rund ein Viertel weniger, und genau dort soll er sich jetzt lohnen.

**Warum der Plan dabei gültig bleibt:** Die Stufe macht alle Wege gleich viel schneller, sie dreht die Reihenfolge nicht um. Neu zu überlegen ist erst, wenn der Lauf weiter führen soll. Nur Spezialitäten verschieben die Grenzen etwas.

**Wie oft die Testspieler etwas nehmen**, wenn sie dort sind (zügig / langsam):

| | zügig | langsam |
|---|---|---|
| Dächer | 21 von 26 | 24 von 32 |
| Geschirr | 5 von 24 | 9 von 28 |
| Handkarren | 7 von 21 | 7 von 24 |
| Zoll zahlen | 19 von 20 | 10 von 23 |
| Dosenöffner | 11 von 18 | 9 von 21 |
| Catwalk mit Brettern | 15 von 17 | 18 von 20 |
| Hafen | 1 von 13 | 3 von 12 |
| Kanal | 6 von 13 | 2 von 12 |
| Empfang | 4 von 10 | 4 von 11 |
| Fenster | 4 von 10 | 4 von 11 |
| Sandwich | 5 von 6 | 6 von 6 |

**Einschränkung:** Die Schlange statt des Zolls nimmt der zügige nur einmal. Der Catwalk mit Brettern ist fast immer richtig, seit der Karren sie nicht mehr verbraucht. Das Sandwich ist fast immer richtig, weil am Ende genug Bills da sind, auch bei 600 Bills. Das ist also noch keine Entscheidung. Ob es sich nach Entscheidung anfühlt, zeigt nur das Spielen.

**Erst umständlich, dann leicht** (Vorgabe des Nutzers, 26.12.2026): Der Anzug macht den Hafen überflüssig, und das ist gewollt. Dafür muss er spät kommen. Mit 500 Stunden war er beim zweiten Besuch an der zweiten Bar bezahlbar, beim Nutzer wie bei beiden Testspielern. Mit 1600 schafft ihn der zügige beim vierten, der langsame beim neunten Besuch, wenn sie ihn zuerst wollen (bis 31.12.2026 waren es 1500, mit dem besseren Handkarren wäre er beim dritten dran gewesen). Wer Botengänge lernt, bekommt ihn früher. Seit dem Ausbau des Turms haben ihn beide vor dem Ende, wenn sie ihn einfach nebenbei nehmen: beim 7. und beim 11. von je 13 Besuchen. Verworfen: ein Wrack im Kanal als Belohnung, damit der Hafen nützlich bleibt.

Die Baustelle war mit 340 Stunden nie die beste Wahl. Mit 240 dauert sie so lang wie Rush hour und bringt Bretter statt mehr Bills.

**Preis der Beete** (Rückmeldung 26.12.2026: „sonst farmt man das zuerst, bevor man weitermacht“): Beim ersten Erreichen soll es knapp nicht reichen, danach alle zwei bis drei Läufe einmal. Gemessen mit einem Testspieler, der jedes Beet gießt, sobald es geht, in Läufen nach dem ersten Besuch im Keller:

| | Preise | zügig | langsam |
|---|---|---|---|
| vorher | 40, 96, 230, 553, 1327 | 0, 1, 2, 3, 4 | 0, 1, 2, 3, 5 |
| **jetzt** | 220, 1000, 2200, 4400, 8800 | 1, 3, 5, 17, 24 | 1, 3, 9, 15, 28 |

Bis 31.12.2026 kosteten die letzten drei 2000, 4000 und 8000. Mit dem besseren Handkarren kam das dritte Beet sonst direkt nach dem zweiten.

Weil ein Beet jetzt fast einen Lauf kostet, bringt es 5 statt 2 Stunden. Mit 2 Stunden wäre es ein schlechter Kauf. Ob jemand alle Beete gießt oder keines, macht bis zum Ende höchstens gut zwei Minuten aus. Verworfen: eine feste Wartezeit zwischen zwei Beeten (eine Sperre statt einer Entscheidung).

**Verworfen:**
- **Tag und Nacht:** siehe oben.
- **Versicherung beim Salesman** (Bills in den nächsten Lauf retten): braucht erst eine Stelle, die das verlangt, dann wäre es ein Rätsel über zwei Läufe (Einwand des Nutzers).
- **Gast an der Bar auswählen:** Mit Automatik wäre unklar, wer mitkommt. Deshalb steht jeder an einem eigenen Ort (Einwand des Nutzers).
- **Holz in beliebiger Menge wie in Increlution:** Der Plan müsste dann auch sagen, wie oft. Das Schöne daran, dass man später merkt, wofür man früher mehr gebraucht hätte, steckt trotzdem drin: Bretter vom Dach passen auch noch ans Fenster des Turms.
- Schmiede als eigener Weg am Zoll vorbei, Schwert über den Meteor hinaus behalten, je ein Bonus für jede Rätselart (siehe §1).

## 4. Tempo

Gemessen mit dem Testspieler. Seine Denkzeiten sind geschätzt (35 s beim ersten Mal, 8 s bei Wiederholung).

| | zügig | 1,5-mal langsamer und unsauber |
|---|---|---|
| erstes Klassentreffen | 16 min, Lauf 11 | 29 min, Lauf 16 |
| Ende | 43 min, 26 Läufe | 67 min, 34 Läufe |
| erster Sieg | nach 114 h von 122 | nach 115 h von 127 |

Bis ein Rätsel von selbst läuft, spielt er es 11 bis 19 Mal von Hand, Reactor No. 3 vier- bis fünfmal, Blandzilla einmal. Am Ende laufen 12 bis 13 Halte von selbst. Mit nur einer Memory je Meteor waren es 8, und Reactor No. 2 hätte er bis zu 20 Mal von Hand gespielt. Verworfen: drei feste Memories je Meteor, weil man sie auch für einen sofort abgebrochenen Lauf bekam. Eine je drei Halte bringt im Test 3 bis 6 je Lauf.

**Das Ende dauert länger** (Rückmeldung 26.12.2026: „Es ging unerwartet schnell“, Red Herring kam dazu und im selben Lauf war Schluss). Ursache: Zwischen Labor, Reactor No. 3 und Blandzilla lag kein einziger Weg. Mehr Stunden davor hätten denselben Schluss nur nach hinten geschoben. Jetzt gibt es dort zwei Aufstiege mit je zwei Wegen, und Empfang und Labor dauern länger.

| | vorher | jetzt |
|---|---|---|
| zweite Hälfte, zügig | 18 min, 9 Läufe | 27 min, 16 Läufe |
| zweite Hälfte, langsam | 24 min, 10 Läufe | 37 min, 18 Läufe |
| vom Labor bis zum Ende | bei beiden derselbe Lauf | 5 bis 6 Läufe später |
| Memories bis zum Ende | rund 115 | 170 bis 180 |

Fast jeder Lauf bringt dabei weiter etwas Neues. **Offen:** Dazugekommen sind Wege, kein neues Rätsel. „Start over“ kann zum Ausprobieren auch beim Klassentreffen beginnen.

**Der erste Sieg ist knapp** (Vorgabe des Nutzers, 27.12.2026). Vorher hatte der zügige Testspieler dabei 52 Stunden übrig und hätte zehn Meilensteine auf einmal bekommen. Jetzt sind es 8 und 12, weil die Sitzung 2600 und die Gondel 1600 Stunden kostet statt 2000 und 1200. Das Labor kostet dafür 500 statt 600. Am Tempo ändert das nichts. Die beiden Tabellen oben sind neu gemessen, die folgende nicht.

**Aufschlag für neue Wege**, noch auf der alten Karte gemessen als Läufe ohne neuen Ort (vor und nach dem Treffen zusammen, zügig, noch ohne Spezialitäten):

| | Läufe bis zum Treffen | ohne neuen Ort | höchstens am Stück |
|---|---|---|---|
| ohne Aufschlag | 9 | 10 | 2 |
| doppelt, ohne Erkunden | 19 | 30 | 9 |
| **doppelt, mit Erkunden** | 10 | 13 | 3 |

**Bar Cloud Nine:** Zwei Sterne sind mit Tofa das Maximum, etwa jede fünfzigste zufällige Reihenfolge schafft sie. Einfache Regeln („Ungeduldige zuerst“, „höchstes Trinkgeld zuerst“) bringen keinen Stern.

**Was die Figuren an der Bar bewirken, steht jetzt dort** (Rückmeldung 27.12.2026: „takes“ zeigte bei allen Gästen 0). Mit Red Herring kostet das erste Getränk keine Zeit, und die Anzeige rechnete für jeden Gast so, als wäre er der erste. Erklärt war das nirgends, Tofas und Airis’ Hilfe auch nicht.

**Spark gibt +3 statt +1 je Kugel davor** (Rückmeldung 27.12.2026: „wirkt viel zu schwach“). Nachgerechnet brauchte man ihn an keiner Schmiede für zwei oder drei Sterne. Jetzt ist er vorne wertlos und hinten stark und wächst mit längeren Schwertern (§7). Die Schwellen für zwei Sterne steigen mit, von 16 auf 18 und von 26 auf 27. Beste Sterne je Kugelsatz:

| | vorher | jetzt |
|---|---|---|
| Honest Hammer, am Anfang | 1 | 1 |
| mit Echo | 2 | 2, nur mit Spark |
| mit Echo und Finale | 3 | 3 |
| Sword & Sandwich, mit Echo | 1 | 1 |
| mit Echo und Finale | 2 | 2, nur mit Spark |
| mit Echo und Double | 2 | 3, nur mit Spark |
| mit allen | 3, eine Lösung | 3, drei Lösungen |

Am Tempo ändert das nichts. Verworfen: +2 je Kugel, dann ändert sich an den Sternen nichts.

### Bosse (nach der ersten Rückmeldung, 26.12.2026)

Der Nutzer fand die beste Lösung bei Vaultron sofort: nur Bash, und erst bei „Open“ schwingen. Nachgerechnet stimmte das, der Kampf war also kein Rätsel. Außerdem war die Strafe für einen Schwung in die Stacheln (zwei Runden) nur an einer Zahl zu sehen.

- **Neue Regel:** Stoppt Barrel einen Slam, taumelt der Boss und steht die nächste Runde offen. Wer nur auf „Open“ wartet, bekommt einen Stern, nur Bash gewinnt gar nicht.
- **Sichtbar:** Jeder Knopf zeigt vorher Schaden und Runden, verlorene Runden stehen rot in der Leiste, Was der Boss gerade tut, sieht man an ihm.
- **Zwei Arten von Bildern am Boss** (Nutzer, 30.12.2026, gilt in allen Kapiteln). Vorher gab es vier durcheinander, und die bewegte Faust passte zu keinem der anderen.
  - *Um den Boss herum* steht, was passiert, **wenn man ihn schlägt**: Stacheln, Stahlplatte.
  - *In der Ecke oben rechts* steht, was **er selbst tut**, immer gleich groß und still (`Sign.svelte`): rote Faust für den Slam, Zzz fürs Gähnen, Sterne für „Wide open“, ×2 beim Wegschauen, eine Flasche mit Vin Cent, ein Mond, wenn er selbst schläft (gestrichelt, wenn er gleich einschläft).
  - Dass er sich umdreht, zusammenfällt oder dunkler wird, bleibt. Besiegt kippt er jetzt überall um, vorher nur in Kapitel 3.
  - *Verworfen:* ein stählerner Arm hinter dem Boss (passt nicht zu neun verschiedenen Körpern, wirkte fremd) und Eckzeichen für alles (Stacheln und Platte sind die zwei Bilder, die am besten funktionieren).
- **„False trail“ geht nur alle vier Runden** (Rückmeldung 27.12.2026: Tofa, Red Herring, Claude war ein festes Muster). Der Boss drehte sich danach immer weg, egal was er vorhatte, seine Züge zählten also nicht mehr. Stur wiederholte Folgen aus bis zu drei Zügen brachten bei Vaultron und Fort Knoxious drei Sterne, jetzt bei keinem Boss mehr. Längere Folgen dürfen das (Einwand des Nutzers, nachgerechnet richtig): Jede mit bis zu fünf Zügen passt nur zu einem einzigen Boss, sie ist also seine Lösung. Beste Zeiten und Schwellen bleiben gleich. Verworfen: nur einmal je Kampf, dann wäre Blandzilla ohne Dosenöffner nicht mehr mit zwei Sternen zu schaffen.
- **Einen Slam stoppt nur noch Barrel** (Rückmeldung 28.12.2026: „Aerith“ wirke sehr stark und mache Barrel womöglich überflüssig). Nachgerechnet stimmte das: „Excuse me?“ hielt auch einen Slam auf. Ohne Barrel blieben bei Vaultron alle drei Sterne, ebenso bei Blandzilla und Baron Bale in voller Gruppe dieselbe Rundenzahl. Jetzt hört der Boss mitten im Slam nicht zu. Air is... muss eine Runde vorher reden, dann kommt er gar nicht erst. **Sie beugt vor, Barrel hält auf.**
  - Verworfen: zwei Schaden für Bash (Vorschlag des Nutzers). Ohne Barrel blieben bei Vaultron trotzdem drei Sterne. Auch eine Pause für „Excuse me?“ wie bei „False trail“ änderte dort nichts.
  - Dafür angepasst: **Blandzilla** beginnt mit dem Slam (Slam, Stahl, Stahl, Gähnen; Sterne bei 11, 8 und 7 Runden). Nach dem Gähnen war Air is... immer rechtzeitig. **Baron Bale** beginnt nicht mehr mit einem Slam, denn beim ersten Besuch ist Barrel nicht dabei und niemand könnte ihn aufhalten (Stahl, offen, Slam, Stacheln, offen, Slam; 25 Leben).
  - Ergebnis: Bei jedem Boss gibt es eine Gruppe, der ohne Barrel ein Stern fehlt. Ein Test prüft das. Ausnahme bleibt die volle Gruppe mit Dosenöffner bei Fort Knoxious, dort lenkt Red Herring den Slam ab.
- **Fehlt etwas für einen Stern, steht dort, was** (Rückmeldung 28.12.2026 zu Blandzilla: „Der Spieler denkt dann, dass er was falsch macht“). Drei Sterne gibt es dort nur mit dem Dosenöffner, am Stern stand aber bloß „not yet“, auch wenn schon alle Figuren dabei waren. Jetzt: „needs can opener“, „needs a marble“, „needs a friend“, in einer Challenge „not this time“. Wer den Hardware store noch nicht kennt, liest „needs a tool“. Das gilt für alle Spiele.
- **Die Leiste zeigt, was wirklich kommt** (Rückmeldung 28.12.2026: „Wie soll ein Spieler verstehen, dass er Pinch nehmen muss?“). Gar nicht, denn sie war falsch: Bei „Nodding off“ stand als Nächstes „Slam“, obwohl Big Funkus ihn verschläft, und Pinch versprach „steals Slam“, nahm in Wirklichkeit aber die Stacheln danach weg.
  - Jetzt stehen beim nächsten Zug beide Möglichkeiten: bei Big Funkus „loud: Slam / quiet: Fast asleep“, bei Baron Bale „hit: In pieces / else: Slam“. Pinch nennt den Zug, der tatsächlich wegfällt. Der Slam heißt „hits back“, denn wer den Boss vorher umhaut, wird nicht getroffen. Die Regeln und Ziele sind gleich geblieben. Ein Test vergleicht die Anzeige bei allen Bossen mit dem, was dann kommt.
  - Verworfen: eine Leiste, die sich beim Zeigen auf einen Knopf ändert (nimmt das Vorausdenken ab und springt ständig), und Schlaf, der die Züge anhält statt sie verstreichen zu lassen (dann ist es egal, wann man ihn weckt).
- **Regel für spätere Bosse:** Keine Folge aus bis zu drei Zügen bringt drei Sterne, keine längere passt zu zwei Bossen. Ein Test prüft beides. Dazu soll jeder neue Boss eine Eigenheit haben, gegen die der gewohnte Trick nicht hilft.
- „Tail up“ heißt jetzt „Spikes out“. Der alte Name war unklar und zu nah am Original.

## 5. Abstand zum Original

Der Nutzer will ausdrücklich keine Kopie. Eigene Karte, eigene Namen, eigene Rätsel, eigene Bilder: *Bills* statt Gil, *Marbles* statt Materia, *green tea* statt Mako, die Stadt heißt *The Grid*. **Offen:** Die Abfolge der Szenen (Reaktor, Sturz, Blumen, Bar, Turm) ist als Anspielung erkennbar. Das ist gewollt, vor einer Veröffentlichung aber rechtlich zu prüfen. Der Durchstich benutzt noch die alten Wörter.

## 6. Nicht genommen

- **Drei Wiederholungen bis zur Automatik** (mein Vorschlag): zu früh, dann ist sie keine Erlösung. Der Nutzer will etwa zehn.
- **Klassentreffen auf Knopfdruck oder nach Menge:** ein fester Ort in der Geschichte ist ein klareres Ziel.
- **Zufällige Rätsel:** feste lassen sich lernen und verbessern. Preis: Sie nutzen sich ab, deshalb die Automatik.
- **Stationsring, Kisten und Stufen der Stationen** aus dem Durchstich: ersetzt durch Karte und Bills.

## 7. Ideen für später

- **Chocobos** erst nach der Stadt, als Schlüssel für Gebiete: grün, blau, schwarz, gold.
- **Schmiede** (Idee des Nutzers): wächst auf zwei Wegen, längere Schwerter mit mehr Plätzen und neue Kugeln. Dazu **verbundene Plätze**, zum Beispiel eine Kugel, die nur auf ihren verbundenen Nachbarn wirkt. Die Wirkung ist noch offen. *(Nachtrag 28.12.2026: ausprobiert und gestrichen, weil immer dieselbe Kombination gewann. Stattdessen verlangt jede Schmiede etwas anderes, siehe [13_Weitere_Kapitel.md](13_Weitere_Kapitel.md).)*
- **Neue Orte, die Altes wertvoller machen:** Was man vorne liegen ließ, wird erst durch etwas weiter hinten interessant (Vorbild Increlution).
- **Hinweise zum Kaufen**, die sagen, was sich lohnt.
- **Weitere Nebenquests**, mehr einzelne Schlüsselszenen.

## 8. Prüfung gegen den Leitfaden

| Anti-Pattern | Lage |
|---|---|
| 1 Wände ohne Ventil | jeder Lauf bringt Bills und nach dem ersten Treffen Memories, kein Rätsel sperrt den Weg. Karten sagen, wie viele Bills oder Stunden fehlen, offene Sterne (☆) zeigen, was die Gruppe jetzt schon schaffen kann (Rückmeldung 26.12.2026: „Muss ich jetzt farmen?“, dabei fehlten 2 Bills und ein möglicher Stern) |
| 2 Zu früh automatisieren | erst nach dem ersten Klassentreffen, ein Ort nach dem anderen |
| 3 Nur größere Zahlen | neue Orte, Leute, Kugeln und Wege statt nur Stufen |
| 4 Zu viel auf einmal | vier Tätigkeiten, vier Spielarten, „By heart“ öffnet später. Neue Dinge kommen einzeln und nur dort, wo jemand schon war. An der zweiten Bar liegen aber bis zu sechs Möglichkeiten zugleich. Nach dem ersten Treffen liegen elf Käufe da, aber in drei Gruppen mit je einer Frage: weiter laufen, Aufgabe abgeben, schneller werden |
| 5 Eine Wahl ist immer die beste | ein Test prüft, dass jede Gabelung auf mehr als eine Art genommen wird und jeder Zusatz mal ja, mal nein. **Offen:** Die Schlange wird selten gewählt, siehe §3 |
| 6 Sinnlose Neustarts | bekannte Orte kosten nach dem Treffen die halbe Zeit, und wer vor etwas Neuem scheitert, erkundet es |
| 7 Dünnes Ende | besser: vom Labor bis zum Ende 5 bis 6 Läufe, danach Meilensteine und Challenges. **Offen:** Vor dem ersten Sieg spielt man Blandzilla nur einmal |
| 8 Klicks ohne Entscheidung | **offen:** der Weg bis Halt 4 ist jedes Mal gleich, bis die Wegplanung kommt |
| 9 Zu viele Währungen | zwei, die Stufe steigt von selbst. Bretter sind ein Gegenstand, keine Menge |
| 12 Zeitdruck | keiner: Die Uhr läuft nur, wenn die Gruppe unterwegs ist |
| 11 Humor als Ersatz | Karte und Rätsel tragen auch ohne Witz |

## 9. Nach der Stadt

### Entschieden (Nutzer, 27.12.2026)

- **Getrennte Kapitel:** eigene Karte, eigene 100 Stunden, eigene Memories. Die Schleife beginnt immer am Anfang des aktuellen Kapitels. Niemand sieht oder klickt Bekanntes noch einmal.
- **Frühere Kapitel sind freiwillig** und lohnen sich, weil der Abschluss besser werden kann.
- **Ein echtes Finale:** ein letzter Lauf vom Zug bis in den Krater, jedes Kapitel auf wenige Halte gefaltet, mit den eigenen besten Zeiten. Es erzählt die Geschichte noch einmal neu.

Warum nicht durchgehend: Beim Sieg laufen 12 von 22 Halten von selbst, für den Rest fehlen rund 165 Memories. Danach sind es 29 Sekunden Zusehen je Lauf, hochgerechnet zwei Minuten vor dem fünften Kapitel. Warum Memories im Kapitel bleiben: Sonst begänne das nächste sofort mit Automatik.

### Meilensteine (gebaut, 27.12.2026)

**Gezählt wird, wie lange der Lauf gedauert hat, nicht, was übrig ist** (Vorgabe des Nutzers). Beete und Sandwich schieben nur den Meteor, sonst wäre Farmen ein Meilenstein.

- **Zehn Stück, von 60 bis 15 Stunden, alle 5 Stunden einer.** Mehr als zehn will der Nutzer nicht.
- **Je 2 % kürzere Wege in allen Kapiteln**, zusammen höchstens 20 %. Aufgaben und feste Orte bleiben gleich. Gerechnet an der Stadt: Ein volles Kapitel macht das nächste rund 40 statt 43 Minuten lang, vier volle machen es rund 33. Mit 1 % wäre es kaum zu merken.
- **Warum 60:** Der erste Sieg dauert rund 115 Stunden. Der erste Meilenstein soll etwas verlangen, aber bald kommen.

| | zügig | langsam |
|---|---|---|
| erster Meilenstein nach dem Sieg | 3 min | 9 min |
| fünf | 12 min | 22 min |
| nach einer halben Stunde | 7 | 6 |
| dasselbe mit allen drei Fundstücken | 8 | 8 |

Die letzten beiden (20 und 15 Stunden) hat in dieser Zeit keiner geschafft. Sie sind der Grund, später zurückzukommen.

### Challenges (gebaut, 27.12.2026)

- **Seit dem 28.12.2026 kommen sie nach und nach:** eine mit jedem späteren Kapitel, das man schafft, zuerst „Not a single Bill“, dann „No fourth Meteor“, dann „Two stay at home“. Grund und Messung in [13_Weitere_Kapitel.md](13_Weitere_Kapitel.md) §3.
- **Frühestens ab dem ersten Sieg, mit eigenem Spielstand** (Vorgabe des Nutzers). Die Stadt steht still und geht danach genau dort weiter, auch nach Abbruch.
- **Start bei Stufe 0.** Alles, was schneller macht, gilt weiter: „Goes quicker“, Kugeln, Beete und Meilensteine. Was von selbst läuft, gilt nicht. Nebenquests, Memories und Push-ups gibt es dort nicht: Sonst würde es sich lohnen, dort zu farmen oder zu warten.
- **Kein Lauf scheitert an einer alten Lösung** (Rückmeldung 27.12.2026, gilt auch in der Stadt). Reicht die Zeit für das, was von selbst läuft, läuft es. Reicht sie nicht, wäre aber mit mehr Sternen noch zu schaffen, geht die Gruppe trotzdem hin und man löst die Aufgabe selbst. Welche Sterne zu spät kämen, ist an den Schwellen durchgestrichen. Vorher war der Ort gesperrt, auch wenn drei Sterne gereicht hätten. Geprüft wird nur die nächste Aufgabe. Kostet eine frühere mit einem Stern zu viel Zeit, wählt man dort selbst „Play it again“.
- **Der Plan bleibt zu Hause** (Rückmeldung 27.12.2026: „Man muss ja auf die Challenge reagieren“). Die Gruppe läuft nichts von selbst, bis man in der Challenge einen eigenen Plan macht, vor dem ersten Lauf oder später. Los geht es immer mit einem Klick. Gemessen hatte der alte Plan sogar geschadet: Von Hand brauchen beide Testspieler fast überall weniger Läufe, und der langsame schafft jetzt auch „No fourth Meteor“. Verworfen: ein Plan als Pflicht vor dem Start.
- **Jede Aufgabe löst man einmal neu von Hand,** in jeder Challenge (Rückmeldung 27.12.2026). Danach läuft sie dort von selbst, so gut wie gelöst. Das kostet anders als in der Stadt keine Memories, weil es in Challenges keine gibt, und gilt nur dort. Der Nutzer hat die Abweichung bemerkt und will sie so behalten (27.12.2026). Vorher galt das nur mit drei Figuren. Verworfen: jede Aufgabe in jedem Lauf von Hand, das wären in vier Läufen bis zu 40 statt 10, bei gleicher Lösung.
- **Fundstücke liegen ab dann in jedem Lauf in der Tasche.** So entsteht ein Kreis: Challenge, Fundstück, kürzerer Weg, neue Meilensteine.
- **Fundstücke wirken nur in ihrem Kapitel** (seit 28.12.2026). Vorher öffneten sie auch im anderen Abkürzungen und machten dort beim ersten Durchgang Wege überflüssig. Als Upgrade kommt das vielleicht mit dem Finale zurück.

| Challenge | zügig | langsam | Fundstück | spart auf dem schnellsten Weg |
|---|---|---|---|---|
| **Not a single Bill:** kein Zoll, keine Läden | Lauf 4, 9 min | Lauf 4, 16 min | Bretter | 2 h, später 1 h |
| **No fourth Meteor:** vor dem vierten Meteor hinaus | Lauf 3, 9 min | Lauf 4, 16 min, gerade so | Besucherausweis | 6 h, später 2 h |
| **Two stay at home:** nur drei, frei gewählt | Lauf 4, 9 min | Lauf 6, 18 min | Handkarren | 3 bis 4 h (vor dem 31.12.2026 5 h) |

- **Mit drei Figuren wird jedes der zehn Rätsel ein anderes.** Die Lösungen aus der Stadt passen dort nicht.
- **Offen:** Die Bretter sind das schwächste Fundstück.
- **Nur zwei Figuren:** in 45 min nicht geschafft, die Aufgaben allein kosten 69 Stunden oder mehr. Für später, mit Meilensteinen aus anderen Kapiteln.
- **Nur eine Figur geht nicht:** Die Aufgaben allein kosten mindestens 128 Stunden bei 110 im Lauf. Möglich wäre es höchstens bis Fort Knoxious.

### Pocket money ist gestrichen (Frage und Entscheidung des Nutzers, 29.12.2026)

Es lohnte sich fast nie. Gerechnet je Lauf nach dem Klassentreffen, über alle Wege, mit 0, 15, 30 und 45 Bills zum Start.

| | Kapitel 1 | Kapitel 2 |
|---|---|---|
| alle möglichen Sterne | nur in den ersten zwei Läufen: Stufe 2 spart einmal 45 h (Zoll statt Schlange), Stufe 1 und 3 je einmal 7 h | nie, keine Stufe |
| überall ein Stern weniger | in den ersten gut zehn Läufen, meist 1 bis 7 h; Stufe 3 bringt über Stufe 2 hinaus selten etwas | nie, keine Stufe |
| Testspieler, Pocket money geschenkt | bis zum Ende zwischen 1,9 min schneller und 2,4 min langsamer | auf die Minute gleich |

- **Ursache:** Geld ist nicht knapp. Mit allen Sternen ändern ab dem dritten Lauf nach dem Klassentreffen selbst 5000 Bills zum Start nichts. **Höhere Beträge helfen also nicht.**
- **Ersatz geprüft: neue Wege kosten beim ersten Mal weniger extra.** Zu schwach, und die erste Stufe bringt wieder nichts.
- **Ersatz geprüft: ein Ding bleibt über den Meteor in der Tasche.** Wirkt in fast jedem Lauf (1 bis 18 h), und was sich am meisten lohnt, wechselt. In der Stadt sind das aber genau Handkarren, Bretter und Ausweis, also die Belohnungen der drei Herausforderungen.
- **Gebaut:** Beim nächsten Laden kommen die bezahlten Memories zurück (4, 10 oder 19).
- **Folge für das Tempo:** Der Testspieler braucht für die Stadt 44 statt 43 Minuten, für die Squelchlands 41 statt 43, wer schludert zwei bis drei Minuten weniger. Der erste Weg hinaus kann lockerer ausfallen: in der Stadt mit bis zu 57 Stunden Rest, wenn die Gruppe schon im Lauf davor direkt unter dem Dach stand, in den Squelchlands mit bis zu 38. Zwei Tests lassen das jetzt zu.

### Vorschlag: Obergrenzen, die spätere Kapitel anheben (Idee des Nutzers, 27.12.2026, noch nicht gebaut)

Jedes „Goes quicker“ und die Push-ups enden nach drei Stufen. Das begrenzt den ersten Durchgang, und eine spätere Ebene kann die Grenze anheben.

- **Auslöser: der Abschluss eines späteren Kapitels,** zum Beispiel eine Stufe mehr je Kapitel. Dann lohnt sich der Weg zurück, und die letzten Meilensteine werden erreichbar.
- **Nicht die Meilensteine selbst:** Sie würden das anheben, was sie misst, und sich gegenseitig hochschaukeln.
- **Vor dem Bau zu messen:** Eine vierte Stufe macht die Wege einer Spezialität noch einmal 30 % kürzer. Das wirkt viel stärker als ein Meilenstein.

### Womit jedes Kapitel beginnt (Idee des Nutzers, 27.12.2026, für Kapitel 2 gebaut)

Der Zug passt nur in die Stadt. Danach beginnt jede Schleife bei dem, womit die Gruppe gerade reist:

| Abschnitt | Anfang der Schleife |
|---|---|
| In der Stadt | Zug |
| Gleich danach | zu Fuß, dann Chocobo |
| Über das Meer | Schiff |
| Später | Luftschiff |

- **Das Reisemittel ändert auch die Karte:** Zu Fuß geht es nur von Ort zu Ort, mit dem Luftschiff sucht man sich aus, wo der Lauf beginnt. So bekommt jedes Kapitel eine eigene Regel statt nur neuer Bilder.
- **Der Zug kommt im Finale wieder,** weil es ganz vorn beginnt.
- **Annahme:** Die Reihenfolge stammt aus der Erinnerung des Nutzers und ist nicht gegen das Original geprüft.

### Nicht genommen

| Idee | Warum |
|---|---|
| Fundstücke im normalen Lauf, für sehr viel Zeit | prüft dasselbe wie die Meilensteine, nämlich genug Vorsprung. Im Kapitel selbst gibt es das schon: Anzug und Beete |
| Drei Kapitelsterne | knapp verfehlt heißt umsonst gelaufen (Einwand des Nutzers) |
| Punkte für allgemeine Fähigkeiten, Upgrades für Memories | eine Währung mehr, lädt zum Laufenlassen ein |
| Übrige Stunden als Maßstab | Beete und Sandwich würden zählen, ohne dass jemand schneller war (Einwand des Nutzers) |
| Übriges Geld, Stufe, Uhrzeit als Maßstab | bestraft Kaufen, belohnt nur Farmen, bestraft Nachdenken |
| Fertige Kapitel laufen unsichtbar mit und bringen Startgeld | koppelt die Kapitel, lädt zum Warten ein |
| Ein fertiges Kapitel als ein Halt am Anfang jedes Laufs | jedes Kapitel hinge an den Stunden aller davor |

## 10. Durchsicht vor dem Ausrollen (30.12.2026)

Der Testspieler hat beide Kapitel und alle sechs Challenges gespielt, dabei wurden rund 1.660 Zustände in der echten Oberfläche geöffnet und alle Texte gelesen. Kein Fehler, kein abgeschnittener Text. Behoben:

- **Ziel oben rechts:** Nach dem Klassentreffen stand dort weiter „Next class reunion“, obwohl das Dach gemeint war. Jetzt „Way out of the city“, in Kapitel 2 vorher „Tenants’ meeting“.
- **Falscher Ort:** Nach Captain Kaboom hieß es „Out of the city“.
- **Doppelter Text:** Mehrere neue Wege hinter einem Ort gaben je einen fast gleichen Absatz, am Wobbly Table vier. Jetzt ein Satz mit dem kürzesten.
- **Gesichter:** Der Büroangestellte sah aus wie Wi-Fi und der Kapitän in der Bar wie Baron Bale, die beide erst in Kapitel 2 auftreten. Ein Test hält das fest.
- **Barrel genannt, obwohl er fehlt:** beim Slam und bei der Zündschnur.
- **Reaktor:** Die Regel sagte nicht, wie man jemanden an eine Tür stellt.
- **First try counts:** „Always with your best stars. Here the first try stands“ widersprach sich.
- **Kleine Zahlen:** „−<1 h“ und Vergleiche wie „2 h → 2 h“ sind weg.
- **Start over** bietet „At the class reunion“ nur noch im Entwicklungsserver an. Es überspringt das halbe Kapitel und war nur zum Testen da.
- **Handy:** Die Seite zeigt sich dort immer 1.280 Pixel breit, also vollständig, aber klein. Quer ist sie spielbar, gedacht bleibt sie für den Rechner.

„gut“, „nervt“ und „Notizen kopieren“ sind seit dem 30.12.2026 ausgebaut (Entscheidung des Nutzers), samt dem Mitschreiben im Hintergrund. Unten steht nur noch „Start over“. Rückmeldungen kommen jetzt direkt im Gespräch.

## 11. Einführung (30.12.2026)

**Anlass:** Der erste fremde Testspieler fand den Anfang chaotisch und wusste nicht, was er tun soll. Der Nutzer vermisste das Tutorial. Es gab es nur im Durchstich (`src/journey/guide.ts`), beim Umstieg auf die Karte war es liegen geblieben. Die Durchsicht (§10) hat das nicht bemerkt.

**Wie im Durchstich, dort bewährt:** eine kurze Zeile nach der anderen an der Stelle der Regel, der gemeinte Teil leuchtet, der passende Zug blättert weiter, „?“ zeigt alles noch einmal. Texte in `src/grid/guide.ts`, höchstens vier Zeilen je Spielart. Sie erklären Regeln und verraten keine Lösung (frühere Rückmeldung: der Hinweis war zu direkt).

| Wo | Was erklärt wird |
|---|---|
| Alle sieben Spielarten | beim ersten Mal, in beiden Kapiteln. Kapitel 2 erklärt nur, was neu ist |
| Karte, erster Lauf | Wege kosten Stunden; Bills heben die Stufe; nichts mehr erreichbar ist kein Scheitern |
| Karte, zweiter Lauf | bekannte Wege dauern halb so lang |
| By heart, beim ersten Mal | gehen, können, schneller; die Ansicht rollt mit |

**Gestaffelt statt alles auf einmal** (Leitfaden §4 Nr. 4): Bills und Stufe erscheinen erst mit den ersten Bills. „The first time: +22 h“ und „Wait for the Meteor“ fehlen im ersten Lauf, solange es weitergeht. Oben rechts steht jetzt das Ziel im Klartext („Goal: stop 10 before the Meteor falls“), die Startszene nennt den Grund.

**Außerdem:** Unter den Sternen steht „takes 10 h“ statt „10 · 10 h“. Der Pfeil über dem Boss war kein Tutorial, sondern sein erhobener Arm beim Slam; jetzt ist es eine Faust (seit 30.12.2026 still in der Ecke, §4). Am Reaktor lässt sich nichts mehr öffnen, solange niemand vor einer Tür steht.

**Wer sieht es:** Was jemand in irgendeinem Kapitel schon gemacht hat, wird nicht erklärt. Start over in Kapitel 1 bringt alles zurück. Gemerkt wird es im Browser (`incrementalfantasy.grid.guided`), nicht im Spielstand.

**Offen:** Ob das reicht, zeigt erst jemand, der das Spiel nicht kennt.

## 12. Optik (seit 30.12.2026)

**Anlass:** Der Nutzer wollte die Optik verbessern, die Bar zuerst als Muster. Boss und Schlange waren schon Szenen, Bar, Schmiede und Reaktor dagegen Kästen auf Lila. Und drei Sterne standen nur als kleine Zeile rechts, während links schon wieder die Karte lag.

**Regel für alle Spiele: Das Brett ist der Ort.** Was man anklickt, steht im Raum, und eine Anzeige ist, wo es geht, ein Gegenstand darin. Regeln und Handgriffe bleiben gleich.

**Bar (gebaut):** Die Gäste stehen im Lokal, mit Trinkgeld über dem Kopf und einem Schild vor sich. Wer bedient wird, setzt sich an den Tresen, und der Tresen ist die Zeitleiste. Wer zu spät dran ist, geht, sein Glas bleibt stehen. Neu als Auskunft: Wer auf einen Gast zeigt, sieht am Tresen, wie lange das Getränk dauern würde und wann der Gast geht. Das verrät nichts, was nicht schon als Zahl dasteht. Red Herrings Getränk ohne Zeit hat einen eigenen Platz vor der ersten Stunde.

**Nach jeder selbst gespielten Aufgabe (gebaut):** Statt der Karte steht das große Feld kurz für die Gruppe und die Sterne da, mit Stunden, Bills und allem Neuen. Je mehr Sterne, desto höher springen sie, bei dreien regnet es Konfetti. Ein Klick geht sofort weiter. Was von selbst läuft, feiert nicht: Dort wäre es nur Wartezeit. Gibt es etwas Neues, bleibt das Bild eine Sekunde länger (`SEC.proud`), sonst dauert alles so lange wie vorher.

**Schmiede (gebaut, nachdem der Nutzer die Bar gesehen hatte):** Das Schwert liegt vor dem Feuer auf dem Amboss, die Löcher sind in der Klinge. Beim dritten Schwert (Pick & Mix) kippt es auf einem Keil. Die Murmeln liegen in Mulden auf der Werkbank. Alle sieben Mulden sind von Anfang an da, die leeren zeigen „?“. Das ersetzt den Satz „The others are out there somewhere“. Bei „Forge it“ schlägt der Hammer zweimal zu, und die Klinge glüht.

**Reaktor (gebaut):** Die Türen sind Stahltore in der Wand, wer noch keine hat, wartet davor. Sind alle Zeichen da, gehen die Torflügel auf, und dahinter leuchtet der Tee. Bei „Open the doors“ geht hinein, wer eine offene Tür hat, die anderen rütteln an ihrer.

**Karte:** Namen stehen jetzt über den Figuren. Das Schild mit den Stunden rückt neben den Ort, wo es sonst einen Namen verdecken würde. Nachgemessen an allen Orten beider Kapitel in vier Ständen: Keines der 248 Schilder verdeckt mehr einen Namen.

**Offen:** ob das Siegbild auch nach vielen Wiederholungen nicht stört.

**Nicht genommen:** Ton. Der Nutzer spielt solche Spiele stumm und erwartet das auch von anderen. Ein bloßes Hintergrundbild hinter den Kästen: billiger, aber es bliebe ein Formular. Die Fristen aller Gäste dauerhaft am Tresen: zu viel auf einmal.
