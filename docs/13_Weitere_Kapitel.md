# Die weiteren Kapitel

Stand 27.12.2026. Baut auf dem ersten Kapitel auf ([12_Karte.md](12_Karte.md)), das der Nutzer ganz durchgespielt und vorerst für gut befunden hat. **Kapitel 2 ist gebaut und wartet auf sein Urteil, der Rest ist Entwurf.**

**Verhältnis zu [10_FF7_Reise.md](10_FF7_Reise.md):** Geschichte, Orte und Figuren kommen von dort. Die getrennten Kapitel mit echtem Finale ersetzen den vorläufigen Schluss dort: Air is... geht am Ende von Kapitel 3 verloren und wird erst im Finale gerettet.

**Kennzeichnung:** *Gerechnet* heißt mit einem Wegwerf-Modell geprüft ([Skripte](spec/assets/sim/kapitel2/)), nicht im Spiel getestet. *Annahme* heißt ungeprüft.

---

## 1. Auf einer Seite

**Jedes Reisemittel stellt eine neue Frage an die Karte.** Das trennt die Kapitel, nicht die Kulisse.

| Kapitel | Reisemittel | Frage | Neue Spiele | Am Ende |
|---|---|---|---|---|
| **1 The Grid** (gebaut) | Zug | Was nehme ich mit? | Reaktor, Boss, Bar, Schmiede | aus der Stadt |
| **2 The Squelchlands** (gebaut) | zu Fuß, dann Choco | **Welchen Vogel reite ich?** | Übertreiben, Schlange, Vogel anlocken | das Schiff legt ab |
| **3 The Far Shore** | Schiff | **Wo gehe ich an Land?** | Licht, Wortgefecht | Air is... geht verloren |
| **4 The Whole Sky** | Luftschiff | **Welche vier von acht?** | Du bist der Boss, verkehrte Spiele | der Weg in den Krater ist offen |
| **Finale** | alles nacheinander | Reicht es, um sie zu retten? | ein Kampf mit allen acht | Schluss |

**Je Kapitel rund zehn Rätsel,** davon etwa sechs in neuen Spielarten. Die übrigen sind bekannte mit einem eigenen Dreh.

**Warum nicht alle neu:** Der Wunsch war „nur wenige direkt wiederverwenden“, und das stimmt für unveränderte Kopien. Ganz ohne Bekanntes fehlt aber das Gefühl, besser geworden zu sein, und jede neue Spielart muss erklärt werden. Bosse gibt es deshalb in jedem Kapitel, alles andere höchstens ein- bis zweimal.

## 2. Was gleich bleibt

- **Alles, was sich in der Stadt bewährt hat:** 100 Stunden, Sterne, Gruppenstufe, Memories je Kapitel, „By heart“, Klassentreffen in der Mitte, zehn Meilensteine, drei Challenges, erster Sieg knapp.
- **Mitgenommen werden** Kugeln („yours for good“) und Meilensteine. Alles andere beginnt neu. Fundstücke wirken nur in dem Kapitel, aus dem sie kommen (§3).
- **Jedes Kapitel beginnt mit drei Figuren, und zwar mit anderen.** Gerechnet an der Stadt: Schon mit drei statt fünf Figuren wird jedes Rätsel ein anderes. Bis zum Ende werden es sechs.
- **Drei Sterne gibt es meist erst, wenn später jemand dazukommt,** wie bisher.
- **Vorschlag: Fertige Kapitel heben die Obergrenze** von „Goes quicker“ in allen früheren um eine Stufe *(nicht gebaut, Wirkung vorher messen, siehe §12)*.

---

## 3. Kapitel 2: The Squelchlands (gebaut)

Im Spiel zweiter Knopf oben links. Code: Orte in `src/grid/squelchlands.ts`, Bild in `src/grid/Land.svelte`, Tests in `tests/land.test.ts`. Die Regeln sind dieselben wie in der Stadt, es gibt nur einen zweiten Datensatz.

**Die Geschichte:** Claude, Tofa und Air is... verlassen die Stadt durch die Hintertür. Severance will übers Meer, also brauchen sie ein Schiff. In Quaintsville erzählt Claude sein ganzes Leben.

| Wer | Kommt dazu |
|---|---|
| Claude, Tofa, Air is... | von Anfang an |
| Barrel | in der Mine, er arbeitet dort „nur vorübergehend“ |
| Wi-Fi | an der Schmiede, nachdem sie euch vielleicht schon ausgeraubt hat |
| Red Herring | im Schiff, in Uniform. Niemandem ist etwas aufgefallen |

**Wie man hinkommt:** Der Knopf erscheint mit dem ersten Sieg über Blandzilla und leuchtet, bis man das erste Mal dort war. Jedes Kapitel hat seinen eigenen Spielstand, das andere steht still. Mit hinüber gehen Kugeln und Meilensteine, in beide Richtungen. Während einer Challenge ist der Wechsel gesperrt.

### Die Regel: drei Wege durchs ganze Land

Berge oben, Straße in der Mitte, Wasser unten. **Ein Vogel je Lauf,** gewählt auf dem Hof nach Baron Bale. Name und Wirkung stehen vor dem Kauf da.

| Vogel | Kann | Woher |
|---|---|---|
| **Banana** (gelb) | alle Straßen in halber Zeit | sofort, 45 Bills je Lauf |
| **Mint** (grün) | über Berge und Bäume, zu den Möwen | Ei vom Grat, einmalige lange Nebenquest, dann 70 Bills je Lauf |
| **Mouthwash** (blau) | durchs Wasser, zum Delfin, von außen ans Bullauge | Ei aus dem Schilf, ebenso |

**Gemessen im Spiel: Der beste Vogel hängt vom Ziel ab.** Stunden bis dorthin bei Stufe 12, alle Aufgaben mit drei Sternen:

| Ziel | zu Fuß | Banana | Mint | Mouthwash |
|---|---|---|---|---|
| The Toll Worm | 11 | 11 | **9** | 14 |
| Big Funkus | 16 | 15 | **14** | 19 |
| The edge of the wood | 25 | **20** | 23 | 21 |
| Pick & Mix | 30 | **25** | 27 | 26 |
| The officers’ mess | 63 | 50 | 47 | **46** |
| Captain Kaboom | 156 | 142 | 140 | **139** |

Zuerst war Mouthwash nirgends die beste Wahl. Sie bekam deshalb zwei eigene Wege: Der Delfin wirft euch auch direkt zur Uniform, und das Bullauge am Schiff geht von außen ohne Erz auf. Ein Test wacht darüber, dass keine der drei überall gewinnt.

### Entscheidungen

| Ort | Entscheidung |
|---|---|
| Quaintsville | **Any questions?** 110 Stunden, 34 Bills. **Out of the window:** kurz, bringt fast nichts |
| Hof | welcher Vogel, oder keiner |
| The Ore Snore | **Loose ore:** kostet Zeit, setzt später den Lastenaufzug in Gang und schlägt das Bullauge ein |
| Wald | **The shady short cut:** kurz, aber danach sind **alle Bills weg**. **Round the wood:** lang. **Over the tree tops:** mit Mint oder Brettern |
| Hinauf zum Hafen | **Nine hundred steps:** sehr lang. **The goods lift:** nur mit Erz. **A helpful dolphin:** nur mit Mouthwash oder Pfeife |
| Im Hafen | **Somebody’s uniform** für 300 Bills, öffnet auch **The gangway**. Wer sich im Wald hat ausrauben lassen, hat das Geld nicht. **Customs:** lang, geht immer |
| Zum Schiff | **Among the crates:** lang. **The gangway:** mit Uniform oder Ausweis. **With the gulls:** mit Mint |
| Im Schiff | **The engine room:** lang, bringt Bills. **A stuck porthole:** mit Erz oder Mouthwash |

### Die zehn Rätsel

Alle liegen auf dem Pflichtweg. Beim ersten Besuch sind zwei Sterne das Höchste, nur beim letzten Boss drei.

| Nr. | Ort | Spiel | Dreh |
|---|---|---|---|
| 1 | The duck pond | **Schlange** | klein, „es ist nur ein Baby“ |
| 2 | Claude’s life story | **Übertreiben** | die Rückblende |
| 3 | The farm | **Vogel anlocken** | Banana wird gefangen |
| 4 | Baron Bale | Boss | fällt nach jedem Treffer zu einem Haufen zusammen, dann trifft eine Runde lang nichts. Viele kleine Schläge lohnen sich nicht. Es hilft Red Herring |
| 5 | The Toll Worm | **Schlange** | groß |
| 6 | Big Funkus | Boss | schläft. Solange er schläft, zählen Treffer doppelt. Claude und Barrel sind laut und wecken ihn. Es hilft Wi-Fi: Sie stiehlt den nächsten Zug des Gegners. Danach **Klassentreffen**: die Mieterversammlung in Fort Condo |
| 7 | The edge of the wood | **Vogel anlocken** | |
| 8 | Pick & Mix | Schmiede | fünf Plätze, das Schwert muss auf dem mittleren **ausgewogen** liegen: Was eine Seite mehr hat als die andere, zählt nicht. Der dritte Stern verlangt die neue Kugel. Warum so, steht unter der Tabelle |
| 9 | The officers’ mess | **Übertreiben** | bringt die Kugel **Twin**: +4 auf ihrem Platz und +4 auf dem gegenüber |
| 10 | Captain Kaboom | Boss | seine Lunte brennt fünf Runden, dann kostet es vier zusätzliche. Barrel tritt sie aus. Es hilft Red Herring |

**Je Brett nur ein Helfer mit eigener Regel** (30.12.2026, Entscheidung des Nutzers für das ganze Spiel): Wi-Fi schaut bei Baron Bale und Captain Kaboom zu, Red Herring bei Big Funkus und bei Claudes Lebensgeschichte. Alle Grenzen und Sterne bleiben, denn für keinen dritten Stern braucht man dort beide. Ausnahme ist die Offiziersmesse. Abwägung und Verworfenes in [14_Spielideen.md](14_Spielideen.md) „Eine Hilfsfigur im ganzen Spiel“.

**Kein Standardgriff an der Schmiede** (Rückmeldungen des Nutzers, 28.12.2026: „Double Twin Echo ist eine brutale Kombination“, nach dem Verschieben der Verbindung „Twin Echo ist die Mega-Combo“, dann: „Wenn der verbundene Slot mehr schadet, als dass er nützt, dann einfach weg damit. Oder ändere die Regeln.“). Die verbundenen Plätze sind gestrichen, Twin wirkt anders, und das Schwert muss ausgewogen sein.

| Stellschraube | Ergebnis |
|---|---|
| Lage der Verbindung (alle zehn) | Twin liegt in jedem der besten Schwerter darauf |
| Faktor der Verbindung (×1,5, ×2, ×3, +5, +10, nur bei ungleichen Werten) | ändert fast nichts, der Kern bleibt derselbe |
| Twin ändern (fester Wert, Gegenstück zu Spark, gegenüber) | hilft in dieser einen Schmiede, in der nächsten gewinnt wieder dieselbe Vierergruppe |
| Echo nur halb oder ohne Verdopplung | verschiebt den Kern nur |
| Obergrenze je Kugel, ein doppeltes, totes oder schon besetztes Loch | dieselben vier Kugeln in anderer Reihenfolge |
| Überschuss einer Seite zählt halb | besser, aber halbe Punkte und schwerer zu lesen |
| **Überschuss zählt gar nicht** | gebaut |

- **Ursache:** Solange nur „möglichst viel“ zählt, gewinnen immer dieselben starken Kugeln. Das gilt auch ohne Twin und ohne Verbindung: Mit fünf Plätzen und den sechs Kugeln aus der Stadt enthalten alle neun besten Schwerter Double direkt vor Spark.
- **Jetzt:** Sterne bei 20, 28 und 36. Ohne Twin höchstens 30, mit fünf verschiedenen Schwertern. Mit Twin höchstens 40, sieben Schwerter ab 36. Außer Twin muss keine Kugel dabei sein. Zwei Kugeln allein bringen höchstens 16, drei höchstens 24.
- **Bleibt:** Von den fünf besten Schwertern ohne Twin lassen sich drei (alle mit Double, Fire, Echo vorne) mit einem einzigen Tausch auf drei Sterne bringen, die beiden anderen muss man umbauen.
- **Einzelne Murmeln tauschen** (Rückmeldung des Nutzers, 29.12.2026: Wer nur die zweite tauschen wollte, musste alle wieder herausnehmen). Ein Klick füllt weiter das erste leere Loch. Herausnehmen lässt das Loch leer, nichts rutscht nach. Ziehen setzt eine Murmel in ein bestimmtes Loch, tauscht zwei oder nimmt eine heraus. Gilt für alle drei Schmieden. Ein leeres Loch zählt nichts: Spark zählt Murmeln, Echo und Double wirken darüber hinweg, Opener und Finale brauchen ihr Loch. Nachgerechnet bringt eine Lücke nur an dieser Schmiede etwas, und nur mit höchstens vier Murmeln, nie drei Sterne.
- **Regel für spätere Schmieden:** Jede verlangt etwas anderes vom Schwert, nicht stärkere Kugeln oder Löcher. Stadt: möglichst scharf. Pick & Mix: ausgewogen. Vorgemerkt: das schwächste Schwert (siehe „Verkehrte Spiele“). Ein Test prüft bei Pick & Mix, dass außer Twin keine Kugel in allen guten Schwertern steckt, kein Paar in drei Vierteln davon, und dass wenige Kugeln allein nicht reichen.
- Rechnung: [forge_demands.mjs](spec/assets/sim/kapitel2/forge_demands.mjs).

Regeln, Bestwerte und Rückmeldungen zu den drei neuen Spielen: [14_Spielideen.md](14_Spielideen.md). Für die Bosse geprüft: Kein Muster aus bis zu drei Zügen bringt drei Sterne, und kein Muster aus bis zu vier passt auf zwei Bosse.

### Tempo

Testspieler, der mit allen sechs Kugeln aus der Stadt kommt:

| | zügig | langsam und ungenau | zum Vergleich: Stadt |
|---|---|---|---|
| Klassentreffen | 12 min, Lauf 8 | 24 min, Lauf 12 | 14 min |
| erster Sieg | 42 min, Lauf 27 | 59 min, Lauf 30 | 41 und 67 min |
| Läufe ohne Neues | 4 | 4, höchstens zwei hintereinander | |
| erster Meilenstein nach dem Sieg | | 10 min | 9 min |
| acht Meilensteine | | 46 min | 60 min |

**Zweimal nachgebessert:** Zuerst lagen zwischen Offizierskasino und Schluss nur zwei sehr lange Wege, das ergab zehn Läufe ohne Neues. Jetzt liegen dort sieben Orte mehr. Danach waren die letzten beiden Wege noch zu lang, das waren fünf.

**Auffällig:** Die Schlange braucht 11 bis 14 Klicks und wird bis zum Klassentreffen rund neunmal von Hand gelaufen, mehr als jedes Rätsel der Stadt. Nervt das, wäre das Mildeste, eine schon gelöste Aufgabe auf Klick noch einmal so ablaufen zu lassen, ohne die halben Stunden von „By heart“.

### Challenges und Fundstücke

| Challenge | zügig | langsam | Fundstück | in Kapitel 2 | in der Stadt |
|---|---|---|---|---|---|
| **Nobody rides:** kein Vogel | Lauf 5, 10 min | Lauf 7, 18 min | Wanderstiefel | Straßen 25 % kürzer | über den kaputten Steg ohne Bretter |
| **Nobody else comes:** nur die ersten drei | Lauf 13, 16 min | Lauf 11, 21 min | Delfinpfeife | der Delfin auch ohne Mouthwash | der Kanal ohne Anzug |
| **First try counts:** jede Aufgabe nur einmal | Lauf 5, 10 min | Lauf 10, 17 min | Uniform | Landungsbrücke ohne Kauf | der Lift ohne den Angestellten |

**Umgebaut am 28.12.2026 (Rückmeldung des Nutzers): Challenges kamen zu früh.** Fundstücke aus der Stadt öffneten in Kapitel 2 sofort Wege und nahmen beim ersten Durchgang Entscheidungen weg. Besuche des Testspielers bis zum ersten Sieg, zügig / langsam:

| Fundstück aus der Stadt | Ort | ohne | mit |
|---|---|---|---|
| Handkarren (Lastenaufzug) | Loose ore | 6 / 10 | 2 / 1 |
| | Nine hundred steps | 6 / 4 | 1 / 1 |
| Bretter (Baumwipfel) | Over the tree tops | 1 / 1 | 9 / 5 |
| Besucherausweis (Landungsbrücke) | Somebody’s uniform | 6 / 5 | 6 / 6, kaum ein Unterschied |

Schneller wurde der erste Sieg dadurch nicht. Seitdem gilt:

1. **Fundstücke wirken nur im eigenen Kapitel.** Trotzdem helfen sie überall: Kürzere Läufe bringen Meilensteine, und die verkürzen alle Wege in allen Kapiteln. Die Spalte des jeweils anderen Kapitels oben beschreibt Wege, die gebaut, aber zu sind.
2. **Jedes geschaffte Kapitel öffnet in jedem früheren eine weitere Challenge.** Die erste der Stadt kommt mit dem Ende von Kapitel 2, die zweite mit Kapitel 3, die dritte mit Kapitel 4. Bei Kapitel 2 sind es Kapitel 3, 4 und das Finale. Gesperrte stehen mit Schloss und Bedingung unter „Records“. Schon gewonnene bleiben offen.
3. **Später, mit dem Finale oder dem großen Reset (§12):** ein Upgrade, das Fundstücke in allen Kapiteln wirken lässt (Idee des Nutzers).

**Was das kostet:** Solange Kapitel 3 fehlt, ist nur eine der sechs Challenges neu erreichbar. **Zu messen, sobald es mehr Kapitel gibt:** „No fourth Meteor“ wird mit Meilensteinen aus anderen Kapiteln leichter, die Grenze von vier könnte dann zu großzügig sein.

**Nicht genommen:** Fundstücke warten, bis man das andere Kapitel einmal geschafft hat (eine Regel mehr, die man anzeigen muss). Nur staffeln (das Fundstück nach Kapitel 2 würde Kapitel 3 genauso treffen). Andere Belohnungen (ein neuer Weg ist die stärkste, Prozente gibt es schon bei den Meilensteinen).

### Anders als im Entwurf

| Entwurf | Gebaut | Warum |
|---|---|---|
| Wurm mit Fähigkeiten, Fort, Verladen | Übertreiben, Schlange, Vogel anlocken | Auswahl des Nutzers. Fort Condo ist nur noch Kulisse |
| Challenge „Claude is seasick“, ohne Claude | „Nobody else comes“ | Claude erzählt die Geschichte und geht an der Schlange vorbei, ohne ihn gibt es beide Spiele nicht |
| Uniform öffnet das Offizierskasino | öffnet die Landungsbrücke | Rätsel liegen immer auf dem Pflichtweg |
| Handkarren bringt das Erz mit und kürzt alle Wege | wirkt nur in der Stadt | 25 % auf alles wäre in jedem Kapitel das beste Fundstück, und der Aufzug machte das Erz überflüssig |
| dritter Vogel „After Nine“ | nicht gebaut | erst wenn die letzten Meilensteine nach etwas verlangen |
| fertige Kapitel heben die Obergrenze von „Goes quicker“ | nicht gebaut | erst nach dem Spielen, siehe §12 |

---

## 4. Kapitel 3: The Far Shore

**Die Regel: Wo gehe ich an Land?** Jeder Lauf beginnt auf dem Schiff. Es gibt vier Häfen, und wer einen einmal erreicht hat, kann dort beginnen. So lässt sich der Anfang überspringen, wie es sich der Nutzer für das späte Spiel gewünscht hat.

**Warum das eine Wahl bleibt:** Am Ende steht der Ancient Attic, und der verlangt in jedem Lauf einen **Schlüssel**. Den gibt es an drei Stellen: vorn im Fizz Saucer als Theaterpreis, in der Mitte im Spukhaus, hinten beim Sammler für sehr viele Bills. Wer spät anlegt, spart Zeit, hat aber weder Schlüssel noch Geld. *(Annahme: noch nicht gerechnet.)*

**Orte:** Costa del Sofa, Fizz Saucer, Stargazer Gulch, Mount Nibble, Ghosttown Estates, Blastoff Burg, Ancient Attic. Bilder und Bosse gibt es für alle schon aus dem Durchstich.

**Gruppe:** Claude, Air is... und Red Herring gehen an Land, die anderen sind seekrank. Dazu kommen Barrel, Vin Cent (schläft im Keller des Spukhauses) und Cider in Blastoff Burg.

| Spiel | Wie oft | |
|---|---|---|
| **Licht** (neu) | 3 | Ein Strahl fällt durchs Fenster, jeder hält einen Spiegel. Wie viele Kristalle leuchten? Air is... teilt den Strahl, Cider zündet einen zweiten an |
| **Wortgefecht** (aus dem Durchstich) | 2 | nach der Idee des Nutzers, mit festen Gegnern. Hier wächst nicht die Gruppe, sondern was man selbst gelernt hat: Verlorene Wechsel bringen den Konter fürs nächste Mal |
| Verladen, Reaktor | je 1 | im Reaktor öffnet Vin Cent nur dunkle Türen |
| Boss | 3 | Her Jelliness, Slime of the Times, The Thing in the Attic |

**Gerechnet für Licht:** Wer die Spiegel einzeln an die gerade beste Stelle hält, findet nur in 14 von 772 vorausgewählten Rätseln die beste Lösung.

**Der Schluss:** Air is... geht allein voraus zum stillen See. „*I have to tell you something. Air is—*“ Danach ist sie weg, und kein Neustart ändert etwas daran. Das ist der Grund, weiterzuspielen.

## 5. Kapitel 4: The Whole Sky

**Die Regel: Vier von acht.** Der Krater ist verschlossen, vier große Kugeln öffnen ihn. Acht liegen über die Welt verteilt, das Luftschiff fliegt überall hin, 100 Stunden reichen nur für vier. Jeder Ort hat zwei Arten von Wegen, und **jede große Kugel macht eine Art viel kürzer**. Es kommt also darauf an, welche man holt und welche zuerst.

**Gerechnet, und dabei einmal verworfen:** Mein erster Gedanke war freie Reihenfolge, alle Orte müssen besucht werden. Das ist keine Entscheidung: Immer zum nächstgelegenen zu fliegen kostet nur 4 bis 13 % mehr. Mit der Auswahl sieht es anders aus:

| Strategie | dauert länger als die beste |
|---|---|
| die vier kürzesten Orte | 14 bis 26 % |
| immer der gerade kürzeste | 6 bis 11 % |
| die vier kürzesten sind die richtigen vier | nur in 12 bis 18 % der Fälle |

**Gruppe:** Claude hat sich krankgemeldet, **Tofa führt**. Dazu Cider und Wi-Fi, später Barrel, Vin Cent und Red Herring. Claude kommt zum Schluss zurück.

| Spiel | |
|---|---|
| **Du bist der Boss** (neu, zweimal) | In Claudes Fieberträumen spielst du Vaultron und Blandzilla. Die Helden handeln nach Regeln, die du kennst, du wählst Stacheln, Stahl oder Gähnen |
| **Verkehrte Spiele** (je einmal) | Reaktor: Alle Türen müssen zu bleiben. Schmiede: das schwächste Schwert, damit Claude es heben kann |
| Wurm, Fort, Licht, Verladen (je einmal) | schwerer, mit anderer Gruppe |
| Boss (zweimal) | |

**Abweichung von der Stadt:** Dort lagen alle Rätsel auf dem Pflichtweg. Hier lässt man in jedem Lauf vier aus, weil genau das die Entscheidung ist.

## 6. Finale: Einmal alles

**Ein Lauf vom Zug bis in den Krater.** Jedes Kapitel ist auf vier Halte gefaltet und kostet ein Sechstel der eigenen Bestzeit. Der Krater kostet 25 Stunden. *(Erste Zahlen, zu messen.)*

| Bestzeit im Schnitt | Ergebnis |
|---|---|
| 115 h, gerade erst gesiegt | knapp nicht: 102 von 100 |
| bis 112 h | der Meteor ist aufgehalten |
| **bis 67 h** | dazu reicht es für den **Umweg zum stillen See**, 30 Stunden. Air is... ist gerettet und beendet ihren Satz |

- **So lohnt es sich zurückzugehen, ohne dass es Pflicht wird.** Das gute Ende verlangt in jedem Kapitel ungefähr den ersten Meilenstein. Ein Ende bekommt jeder.
- **Severance kämpft mit einer Phase je Kapitel:** Stacheln wie in der Stadt, dann jagt er wie der Wurm, dann blendet er mit Licht, zuletzt spielt er dein Spiel gegen dich. Alle acht sind dabei.

---

## 7. Reicht es?

**Ehrlich: Es wird kürzer als früher geplant.** Die Stadt dauert im Test 43 bis 67 Minuten bis zum ersten Sieg. Vier Kapitel und das Finale ergeben grob drei bis fünf Stunden, mit Meilensteinen und Challenges acht bis zehn *(Annahme)*. [10_FF7_Reise.md](10_FF7_Reise.md) rechnete mit 12 bis 14 Abenden. Das passt zur Vorgabe „erst flach durchs ganze Spiel, danach in die Breite“. Länger wird es durch mehr Orte je Kapitel, nicht durch höhere Preise.

## 8. Nicht genommen

| Idee | Warum |
|---|---|
| Parade im Hafen: Soldaten mit Befehlen in dieselbe Richtung drehen | *gerechnet:* Nur in 6 von 4095 Stellungen hilft jede neue Figur, und selbst dort ist mit drei Figuren perfekt, wer immer den größten Schritt nimmt |
| Freie Reihenfolge als Regel für das Luftschiff | *gerechnet:* siehe §5 |
| Vögel züchten als Rätsel | Welche zwei Eltern passen, ist entweder bekannt oder geraten. Als einmalige Nebenquest bleibt es |
| Safe knacken, Detektivfälle | Rätsel sind fest. Wer die Lösung einmal kennt, tippt sie nur noch ab, und neue Figuren ändern nichts |
| Rennen im Fizz Saucer | Kräfte einteilen hat fast immer eine offensichtliche beste Lösung *(Annahme)*. Vielleicht später als Nebenquest |
| Schiff mit begrenztem Laderaum für Gegenstände | Plätze zu vergeben hat der Nutzer beim Durchstich verworfen |
| Zwei Gruppen gleichzeitig | jedes Rätsel hätte viele Lösungen, und der Plan müsste sagen, wer wohin geht |
| Fahrplan für das Schiff | dieselbe Bevormundung wie Tag und Nacht |

## 9. Wo ich unsicher bin

1. **Ob sich Kapitel 2 anders anfühlt als die Stadt.** Der Vogel ist die einzige neue Kartenregel. Gemessen ist nur, dass die Wahl vom Ziel abhängt, nicht, ob man das beim Spielen merkt. Der Testspieler nimmt fast immer Banana und ist damit nur wenig langsamer.
2. **Die neuen Spiele beim zehnten Mal.** Die Schlange braucht die meisten Klicks von allen Rätseln, siehe §3 Tempo.
3. **Den Verlust von Air is...** tragen nur Texte und Bilder. Wird die Szene ein Witz, verpufft das Finale.
4. **Kapitel 3 und 4 sind mit Absicht grob** und nennen noch Spiele, die der Nutzer inzwischen verworfen hat (Fort, Verladen auf dem Schiff). Was gilt, steht in [14_Spielideen.md](14_Spielideen.md).

## 10. Reihenfolge

1. ~~Die drei neuen Spiele allein~~, gespielt und angenommen.
2. ~~Kapitel 2 als Karte, Übergang~~, gebaut, **wartet auf das Urteil des Nutzers**.
3. Kapitel 3, Kapitel 4, Finale, jeweils zuerst die neuen Spiele auf einer Probeseite.
4. Mit dem Finale: Entscheidung über den großen Reset (§12).

## 11. Prüfung gegen den Leitfaden

| Punkt | Lage |
|---|---|
| Neue Systeme statt größerer Zahlen (§4 Nr. 3) | je Kapitel eine neue Kartenregel und zwei bis drei Spielarten |
| Zu viel auf einmal (§4 Nr. 4) | in Kapitel 2 drei neue Spiele an den Halten 2, 3 und 5, jedes mit einer einzigen Regel. Wer dazukommt, wird erst dann erklärt |
| Eine Wahl ist immer die beste (§4 Nr. 5) | für die Vögel und die großen Kugeln gerechnet, für die Häfen noch offen |
| Sinnlose Neustarts (§4 Nr. 6) | ein neues Kapitel beginnt von Hand. Das hat der Nutzer so entschieden, damit es nicht sofort automatisch läuft |
| Dünnes Ende (§4 Nr. 7) | Finale mit zwei Ausgängen, der bessere verlangt Verbesserungen in allen Kapiteln |
| Altes wieder wertvoll machen (§5) | jedes neue Kapitel öffnet Challenges in den früheren, Meilensteine wirken überall, verkehrte Spiele in Kapitel 4, Phasen im letzten Kampf |
| Zu viele Währungen (§4 Nr. 9) | keine neue |
| Humor als Ersatz (§4 Nr. 11) | alle neuen Spiele sind ohne Witz gerechnet |

## 12. Der große Reset (Idee des Nutzers, 27.12.2026, nicht gebaut)

**Die Idee:** Wie in Grass Cutting setzt ein Meilenstein alles zurück, auch die Ebenen darunter. Danach geht dieselbe Strecke deutlich schneller, und das Mühsame automatisiert sich bald wieder. Um eine feste Laufzahl geht es ausdrücklich nicht. Variante: Beim ersten großen Reset **wählt** man, was man bekommt, und spielt danach anders.

**Was es schon gibt:** Das Klassentreffen setzt die Stufe zurück und bringt Memories. Der Kapitelwechsel ist ein halber großer Reset: Stufe, Memories, Bills und Fundstücke bleiben zurück, Kugeln und Meilensteine kommen mit.

**Gemessen: Die Wahl passt besser, als ich dachte.** Ein Kapitel ganz von vorn, mit verschiedenen Boni:

| Bonus | Stadt | Kapitel 2 | So spielt es sich |
|---|---|---|---|
| keiner | 41 min, 852 Klicks | 42 min, 1138 Klicks | |
| **Alle Aufgaben laufen sofort von selbst, mit drei Sternen** | 15 min, 266 Klicks | 15 min, 259 Klicks | viele kurze Läufe, man entscheidet nur noch über Wege |
| **Alle Wege in einem Zehntel der Zeit** | 16 min, 234 Klicks | 18 min, 347 Klicks | vier bis fünf Läufe, alle Aufgaben von Hand |
| alle Wege in einem Drittel | 28 min, 520 Klicks | 27 min, 626 Klicks | dazwischen |
| alle sechs Figuren von Anfang an | 36 min, 820 Klicks | 35 min, 942 Klicks | kaum zu spüren |

Die beiden fetten Zeilen kosten gleich viel Zeit und fühlen sich verschieden an. Das ist eine echte Wahl des Spielstils, ohne Upgrades zum Anklicken.

**Wo er hinpasst:** nach Kapitel 4, vor dem Finale. Dort braucht man bessere Zeiten in allen Kapiteln, und nach dem ersten knappen Scheitern gibt es einen Grund: Diesmal nimmt der Meteor alles mit. Zurück auf null gehen Stufen, Memories und Gelerntes in allen Kapiteln. Karte, Kugeln, Fundstücke und Meilensteine bleiben.

**Was dagegen spricht:**

- **Der Inhalt ist beim zweiten Mal derselbe.** In Grass Cutting ist das egal, dort trägt die Zahl. Unsere Rätsel sind fest, wer sie kennt, tippt die Lösung ab. Mit „Wege in einem Zehntel“ löst man rund 25 bis 30 Aufgaben je Kapitel noch einmal von Hand.
- **Ohne neues Ziel ist er ein sinnloser Reset** (Leitfaden §4 Nr. 6). Schneller zu sein reicht nicht, es muss danach etwas gehen, was vorher nicht ging: eine vierte Stufe bei „Goes quicker“, ein neuer Weg je Kapitel oder das bessere Ende.
- **Er entwertet die Memories.** Laufen alle Aufgaben von selbst, bleibt bei „By heart“ weniger zu kaufen.

**Was dafür spricht, seit dem 28.12.2026:** Der Reset könnte freischalten, dass Fundstücke in allen Kapiteln wirken. Die Wege dafür sind gebaut und bis dahin zu. Danach ist jede Karte wirklich eine andere, nicht nur schneller. Das entschärft den ersten und den zweiten Punkt oben zum Teil.

**Mildere Alternative:** Fertige Kapitel heben die Obergrenze in den früheren an ([12_Karte.md](12_Karte.md) §9). Auch das macht altes Gelände wieder lohnend und nimmt nichts weg, bietet aber keine Wahl.

**Empfehlung:** Nicht jetzt. Zwei Kapitel sind zu wenig, um sie zurückzusetzen, und das Ziel dahinter ist das Finale, das es noch nicht gibt. Mit dem Finale zusammen entscheiden, dann mit der Wahl zwischen den beiden fetten Zeilen.
