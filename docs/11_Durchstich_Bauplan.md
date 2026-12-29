# Bauplan: Durchstich der FF7-Reise

**Stand:** 25.12.2026, vom Nutzer freigegeben. Konzept: [10_FF7_Reise.md](10_FF7_Reise.md).

**Ziel:** einmal durch das ganze Spiel, alles nur angedeutet. Der Durchstich beantwortet eine Frage: **Zieht der Kreislauf?** Ob ein einzelnes Minispiel auf Dauer trägt, prüft er nicht.

**Rahmen:** eine Probe neben dem Spiel, wie `raid.html`. Das alte Spiel bleibt unberührt, es wird nichts committet. Code und Texte im Spiel auf Englisch, nur die beiden Knöpfe aus §7 auf Deutsch.

---

> **Weiter seit 26.12.2026:** Das erste Kapitel gibt es als eigene Probe mit Karte, siehe [12_Karte.md](12_Karte.md).

## 1. Umfang

| Drin | Nicht drin |
|---|---|
| Disc 1 mit 14 Orten | Disc 2 und 3 |
| sechs Stationen, je eine echte Entscheidung | Ausbaustufen der Stationen |
| Meteor, Reunion, wer sich erinnert, Koffer | Nebengeschichten, Wetten, Gambits |
| Air is... stirbt, Rettung, vorläufiges Ende, weiterlaufen | eigene Szenen außer Anfang, Klassentreffen, Tod, Rettung |
| schnelles und echtes Tempo, Einstiege mitten im Spiel | Ton, Einstellungen, Feinschliff |
| Knöpfe „gut“ und „nervt“ | |

**Spielzeit:** im schnellen Tempo gerechnet 45 bis 60 Minuten, echt gespielt vermutlich eher 90.

---

## 2. Was schon da ist

| Brauchen wir | Liegt in |
|---|---|
| Spielregeln und Zahlen | [sim/journey/j3.mjs](spec/assets/sim/journey/j3.mjs), Einstellungen `G` in `cfg.sh`, schnelle Varianten in `quick.mjs` |
| Orte, Figuren, Meteor, Animationen aller sechs Stationen | [pitch/index.html](pitch/index.html), Skriptteil: `bg`, `hero`, `meteor`, `ST`, `PL`, `route`, `reunion`, `loss`, `last`. Bilder erzeugt [pitch/art.py](pitch/art.py), dort fehlt noch ein Export als PNG |
| Bildschirmaufbau | Abschnitt „Das ganze Spiel“ im Pitch: links die Reise, rechts sechs Stationen, unten die Strecke |
| Muster für Probe, Tests und Testspieler | `raid.html`, `src/raid/`, `tests/raid.test.ts` |

**Kürzel im Modell:** Hindernisse `W` Wachen, `K` Kämpfe, `G` Gelände, `B` Besorgungen, `S` Gerede. Stationen `raid`, `forge`, `ranch`, `bar`, `stage` nehmen je eines davon ab, `fort` verlängert die Zeit. `H` ist der Lebensbalken bis zum Meteor, `cost()` der Zeitpreis eines Schritts, `need()` das Material für die nächste Stufe, `R` der dauerhafte Bonus, `rem` die Stationen, an die sich jemand erinnert.

---

## 3. Die Reise

- **Drei Schritte je Ort:** Gabelung mit zwei bis drei Wegen, Engstelle, Boss. Das entspricht `per: 3` im Modell.
- **Jeder Weg zeigt drei Dinge:** Hindernis, Zeitpreis, Material für welche Station.
- **Bekanntes läuft von selbst** auf der zuletzt gewählten Route. Neues hält an und wartet auf dich.
- **Kein Zeitdruck:** Der Meteor bewegt sich nur bei Schritten.
- **Boss:** eine Wahl aus drei Angriffen. Der falsche kostet Zeit, verlieren kann man nicht. Bekannte, klar schwächere Bosse fallen von selbst.
- **Drei reisen mit.** Jeder Held macht eine Art Hindernis billiger.
- **Koffer** (entfallen, siehe §10, Echte Routen): ein Platz ab der ersten Reunion, später zwei. Vor jedem Lauf wählst du, was mitkommt: Choco (ein Gelände gratis), Uniform (eine Wache gratis) oder altes Schwert (ein Boss sofort).

---

## 4. Die sechs Stationen

Jede verlangt eine **andere Art zu denken**. Sonst fühlen sich sechs kleine Spiele wie eines an.

| Station | Denkart | Eine Runde, 10 bis 30 Sekunden |
|---|---|---|
| **Reaktor** | zuordnen | Drei Türen mit Symbolen, fünf Helden mit je zwei Symbolen. Wer geht wo hinein? |
| **Schmiede** | Reihenfolge | Drei Materia in eine Reihe legen. Eine verstärkt, eine verdoppelt die nächste, eine wiederholt die vorige. Der Wert ändert sich sofort sichtbar |
| **Fort Condo** | platzieren | Drei Werfer auf fünf Balkone verteilen, die Bahn des Meteors ist zu sehen |
| **Choco-Ranch** | entdecken | Zwei Vögel kreuzen. Eine Sammlung mit Schattenrissen zeigt, was noch fehlt |
| **Bar** | abwägen | Drei Aufträge, einen annehmen: schnell und klein, lang und groß, oder etwas Seltenes |
| **Theater** (ersetzt durch das Wortgefecht, siehe §10) | merken | Die Wache fragt, drei Antworten stehen zur Wahl. Was richtig war, steht ab dann im Drehbuch, auch nach dem Meteor |

**Neu gegenüber dem Konzept:** Das Theater fragt nicht mehr, wer welche Rolle spielt. Das wäre wieder ein Zuordnen gewesen. Sich Antworten zu merken passt außerdem zur Zeitschleife.

**Für alle gilt:**

- Eine Runde kostet Material und bringt immer eine Stufe. **Eine gute Wahl gibt bis zu 40 % des Materials zurück.** Es gibt keinen Fehlschlag.
- Die Lieferungen im Kreis sind sichtbar: Reaktor → Schmiede → Fort → Ranch → Bar → Theater → Reaktor.
- Eine Station öffnet sich an dem Ort, den das Modell in `ST[…].from` nennt.

---

## 5. Neustart und Automatik

- **Meteor:** weißes Licht, Zug, nächster Lauf. Bekannte Läufe rauschen vorbei.
- **Reunion:** löst du selbst aus, mit Vorschau. Sie zahlt nur für Neues (`gainNow`). Weg sind Stufen und Erfahrung, der Wiederaufbau kostet ein Fünftel.
- **Wer erinnert sich?** (ersetzt durch Posten und Meilensteine, siehe §10) Nach jeder Reunion wählst du einen Helden und die Station, die er übernimmt. Bekannte Stufen macht er sofort, neue zum doppelten Preis.

---

## 6. Das vorläufige Ende

1. Erreichst du zum ersten Mal Ort 14, stirbt Air is... Danach steht das Ziel fest: rechtzeitig dort sein.
2. **Kommst du mit mindestens 30 % der Zeit an, rettest du sie.** *(Annahme, am Testspieler einstellen)*
3. Sie setzt an: „*Air is—*“, und es erscheint „*Please insert Disc 2.*“
4. **Danach läuft es weiter:** Der Meteor wird mit jeder Rettung 10 % schneller, gezählt wird, wie oft du sie rettest.

---

## 7. Damit dein Gefühl ankommt

**Zwei Knöpfe, immer sichtbar: „gut“ und „nervt“.** Bei „nervt“ fragt das Spiel mit einem Klick nach dem Grund, weil „nervt“ allein nicht sagt, was zu ändern ist:

*zu oft · zu lang · verstehe ich nicht · egal, was ich wähle · zu viel auf einmal · etwas anderes*, dazu ein freiwilliges Textfeld.

Gespeichert werden Ort, Lauf, Station, Spielzeit und die letzten Aktionen. Zusätzlich misst das Spiel, wie lange Entscheidungen dauern und wie oft jede Station gespielt wird. Ein Knopf kopiert alles als Text.

### Was mit „nervt“ passiert

**Verbessern geht vor Streichen** (Vorgabe des Nutzers vom 25.12.2026). Eine Mechanik kann im Kern gut sein, und nur ein Aspekt stört. Für jede Meldung:

1. Welcher Aspekt stört: Häufigkeit, Länge, Verständlichkeit, Wirkung oder Menge?
2. Was ist der interessante Kern, der bleiben muss?
3. Zwei oder drei Änderungen vorschlagen, die nur diesen Aspekt treffen.
4. Einbauen und neu spielen.

Gestrichen wird erst, wenn auch die Verbesserungen nicht helfen. Das entscheidet der Nutzer.

---

## 8. Tempo und Einstiege

- **Schnell** ist die Voreinstellung: Werte aus `quick.mjs`, Variante „3 steps per place“. Verkürzt werden Preise und Wartezeiten, nie die Zeit zum Nachdenken.
- **Echt** nutzt die Einstellungen `G`.
- **Einstiege im echten Tempo:** Beginn, Ende von Abend 1, Abend 5, Abend 8 *(gebaut: Abend 1, 2 und 3, siehe §10)*. Der Testspieler erzeugt die Spielstände. So lässt sich prüfen, ob etwas langweilt, das beschleunigt nicht auffällt.

---

## 9. Reihenfolge und Abnahme

1. Regeln als reine Funktionen in `src/journey/`, dazu Testspieler und Tests. Keine Oberfläche, bevor der Testspieler durchkommt.
2. Reise mit Meteor und Vorspulen, spielbar in `journey.html`.
3. Sechs Stationen.
4. Reunion, wer sich erinnert, Koffer.
5. Ende, Einstiege, zwei Knöpfe.
6. Selbst im Browser durchspielen und nachbessern.

**Fertig ist der Durchstich, wenn**

- der Testspieler in vier Welten im schnellen Tempo in 40 bis 70 Minuten das Ende erreicht und nie länger als eine Minute nichts zu tun hat,
- jede der sechs Stationen benutzt wird und keine mehr als ein Viertel der Zeit frisst,
- eine Reunion ohne Neues nichts zahlt,
- Neuladen den Spielstand behält,
- ein neuer Spieler ohne Erklärung weiß, was er als Nächstes tun kann. Höchstens ein kurzer Satz pro Bildschirm.

**Worauf der Nutzer beim Spielen achten soll:** Will ich nach dem Meteor sofort weiter? Merke ich, dass eine Station der anderen hilft? Fühlen sich die sechs Spiele verschieden an?

**Danach** geht es in die Breite, zuerst bei dem, was Spaß macht. Dann hat jede Station eine eigene Schnittstelle, und mehrere können parallel ausgebaut werden.

---

## 10. Abweichungen beim Bau

Stand 25.12.2026. Zahlen stammen vom Testspieler, seine Denkzeiten sind geschätzt.

### Reise

| Anders als geplant | Warum |
|---|---|
| 13 Orte mit je drei Schritten, der 14. ist die Ankunft | Dort gibt es nichts zu räumen, nur die Szene |
| Schwierigkeit steigt erst sanft, dann steiler | Bei gleichmäßiger Steigung war der Anfang zäh oder das Ende geschenkt |
| Eine Reise ohne neuen Schritt wird jedes Mal 20 % kürzer, bis auf 35 % | Ersetzt das Vorspulen aus dem Modell. Niemand sieht lange dieselbe Strecke |
| **Neues wartet immer auf dich, Bekanntes nie.** Auch ein neuer Boss, den das alte Schwert gratis macht, stellt sein Rätsel | Die Regel gilt überall, dadurch startet nichts mal von selbst und mal nicht |
| Falscher Angriff kostet den halben Kampf, dann darfst du neu wählen | Ohne zweite Chance wäre Raten gleich teuer wie Lesen |
| Bosse lassen Kisten fallen, vor einer Engstelle liegen meist die passenden | In Welt 4 konnte man sich sonst festfahren (Test vorhanden) |
| Reiseziele „Far“ und „für eine Station sammeln“ neben dem eigenen Weg | Sonst müsste man für jede Station den Weg einzeln umklicken |
| Helden halbieren zwei Hindernisarten statt einer | Dieselben Symbole gelten im Reaktor, man lernt sie nur einmal |
| (Koffer inzwischen entfallen) Koffersachen räumen, was die Reise am weitesten bringt | Erst halfen sie am ersten zu schweren Hindernis. Dann brachte mehr Stärke manchmal eine kürzere Reise |

### Stationen

| Anders als geplant | Warum |
|---|---|
| Lieferung heißt: eine Runde zum halben Preis | Ein Aufschlag auf die Wirkung war nirgends zu sehen, ein halber Preis schon |
| Keine Stufengrenze je Ort | Der steigende Preis bremst schon genug |
| Ranch, Fort und Theater starten stärker | Sie öffnen spät und hätten sonst viele Runden Rückstand |
| Kisten für geschlossene Stationen bleiben liegen | Eine Belohnung darf nicht verfallen |
| Ranch: Sind alle Vögel gefunden, kommen Bestellungen für bekannte | Sonst gab es dort irgendwann nichts mehr zu überlegen |
| Bar: der lange Auftrag schließt sie für zwei Reisen, der seltene hilft einer anderen Station | Damit alle drei etwas kosten |

### Neustart und Ende

| Anders als geplant | Warum |
|---|---|
| Bekannte Stufen kommen nach dem Klassentreffen von selbst zurück, für ein Fünftel der Kisten | Von Hand waren das 40 bis 50 leere Klicks |
| (ersetzt, siehe Zeile „Posten und Meilensteine“) Wer sich erinnert, bleibt zu Hause | Macht aus dem Geschenk eine Entscheidung: Automatik gegen Reisegruppe |
| Das Klassentreffen empfiehlt sich erst, wenn es mindestens drei Schritte bringt, nach 80 gleichen Reisen ab einem | Beantwortet „wann lohnt es sich“, ohne es zu verbieten |
| **Rettung:** Die Reise darf nur noch rund ein Drittel der Zeit brauchen, die mit allem Bekannten möglich wäre. Meist heißt das 90 bis 95 % Restzeit statt 30 % | Mit einem niedrigen festen Ziel gelang die Rettung fast nebenbei. Jetzt liegen drei bis fünf Minuten dazwischen |
| Die große Rettungsszene kommt einmal, danach läuft das Spiel ohne Halt weiter und zählt | Alle paar Sekunden anzuhalten hätte genervt |

### Echtes Tempo: gut drei Abende statt acht

Acht Abende gibt der Inhalt des Durchstichs nicht her. Gestreckt entstanden entweder Pausen von einer halben bis ganzen Stunde oder 300 gleiche Runden an einem Abend. Das bestätigt den Befund aus [10_FF7_Reise.md](10_FF7_Reise.md): Strecken macht leer, Länge kommt aus Orten.

- Abgestimmt auf die Welt der Einstiege: Rettung nach etwa 2,2 Abenden, in den drei anderen Welten nach 2,0 bis 2,2. Seit „Farm und Push“ (26.12.2026) nach 1,6 bis 2,2 Abenden, die längste Pause liegt je nach Welt bei 6 bis 19 Minuten.
- Am ersten Abend ist rund drei Viertel der Zeit nichts zu tun, die längste Pause dauert etwa 8 Minuten. Ohne neuen Schritt vergehen höchstens rund 25 Minuten.
- Einstiege deshalb: Beginn sowie nach Abend 1, 2 und 3.
- Die Spielstände liegen fertig in `src/journey/saves.json`, weil ihre Berechnung den Browser rund zehn Sekunden anhalten würde. Neu erzeugen: siehe `tests/journey.test.ts`.
- Zeit, in der das Fenster zu war (höchstens zwei Nächte), wird danach mit zwölffachem Tempo nachgeholt und oben im Bild angezeigt.

### Nach dem ersten Spielen (Rückmeldung des Nutzers, 25.12.2026)

| Rückmeldung | Änderung |
|---|---|
| Reaktor und Schmiede erst nach einer Weile verstanden, ein kleines Tutorial wäre gut | Die erste Runde jeder Station ist geführt: ein bis vier kurze Zeilen, der gemeinte Teil leuchtet, der passende Zug blättert weiter. „?“ zeigt sie erneut |
| Unklar, was die richtige Kombination ausmacht und ob das Maximum erreicht ist | Das Bestmögliche steht immer daneben („13, best is 24“, „5 of 6 covered“), bei vier Sternen „perfect“ |
| Unklar, ob man mehrere Runden machen soll und was sie genau bringen | Jede Station nennt die Zahl der Stufen, mit denen die Gruppe am nächsten Hindernis vorbeikommt, und die Station, die am wenigsten braucht. Dieselben Zahlen stehen links bei „Helps“ |
| Boss: unklar, dass es ein Rätsel ist, alle drei Antworten wirkten gleich | Unter dem Satz steht, dass nur eine Antwort passt und was richtig und falsch kosten. Dass der gelbe Satz der Hinweis ist, wird nicht gesagt, das soll man selbst merken. Auf den Knöpfen steht nur noch die Antwort selbst. Nach einem Fehler steht dort, was passiert ist |
| Das Vorstürmen der Figuren gefällt | Kam bisher nur bei leichten, bekannten Schritten, im echten Tempo also selten. Jetzt stürmt die Gruppe in beiden Tempi auf jedes Hindernis zu und danach weiter |
| Reaktor und Schmiede werden repetitiv: Lösung finden, anwenden, wieder von vorn | **Eine gute Antwort hält.** Zwei, drei oder vier Sterne lassen eine, zwei oder drei weitere Stufen von selbst folgen, zum normalen Preis. Dafür zahlen Sterne keine Kisten mehr zurück, nur die Bar zahlt noch. Bis zur Rettung sind es im Mittel 62 statt 107 Runden, im echten Tempo rund 195 statt 340 |
| Weg ändern nur zufällig entdeckt, die Symbolleiste sagt nicht, was dort war | Die Strecke zeigt drei Orte mit allen Schritten beim Namen, mit Stunden und Kisten. Die Zeilen füllen sich, während die Gruppe durchläuft. An jeder Gabelung stehen die anderen Wege als „or“-Knöpfe, beim Zeigen springt die Marke dorthin, wo die Reise dann endet |
| Reaktor hat ein festes Muster: Tür mit zwei Symbolen suchen, passende Figur hinein, der Rest ergibt sich | **Neues Rätsel: Nicht alle Türen gehen auf.** Jede bringt unterschiedlich viel Materia, man wählt aus. Geprüft in 40 Rätseln: Weder die reichste Tür noch das eine passende Paar ist immer richtig. Ab Stufe 8, 14 und 20 kommen Türen mit Sonderregeln dazu (Bonus mit der linken Tür, nur eine Person, Bonus je Person). Die Schmiede bekommt ab Stufe 7, 13 und 19 neue Materia (Ice, Poison, Rainbow) |
| Eine Gabelung ändert nur eine Stelle, der Rest dahinter bleibt gleich. Gewünscht: Umwege mit Fundstück und Abkürzungen, die sich mit wachsender Stärke lohnen | **Echte Routen je Ort**, siehe unten |
| Unklar, wann sich eine Änderung lohnt und warum manches blinkt | Eine Route blinkt nur, wenn sie mindestens einen Schritt weiter bringt, und trägt die Zahl („Road +6“). „Helps“ nennt zu jeder Hilfe die Wirkung („+5 steps“, „saves 3 h“, „1 level“) |
| „Helps“ schlug Figuren vor, die das Hindernis halbieren, ohne den Verlust der ausgewechselten zu zählen. Nach dem Tausch stand die nächste da, im Kreis | Jeder Tausch wird für die ganze Reise durchgerechnet und nur gezeigt, wenn sie weiter kommt („Red Herring for Barrel +5 steps“). Ein Test prüft aus jeder möglichen Gruppe, dass die Vorschläge nie im Kreis laufen |
| Lange an einem Hindernis gestanden, ohne zu sehen, ob es vorwärts geht | Über dem Hindernis hängt ein Balken, sobald die Arbeit daran mindestens 1,5 Sekunden dauert, darunter würde er flimmern. Grün heißt, es klappt. Rot heißt, die Zeit reicht nicht, und der Balken bleibt dort stehen, wo der Meteor fällt |
| Prozentzahlen an den Routen erklären sich nicht | Stunden statt Prozent, dazu im Klartext „leaves 24 h“ oder „time runs out at The dress code“. Über den Karten steht, wann der Meteor fällt |
| Unklar, was „My way“ und die Sammelknöpfe unterscheidet. Am Anfang führten alle zur selben Reise | Ein Sammelknopf zeigt, wie viele Kisten er **mehr** bringt als der eigene Weg („149, 101 more“). Bringt er nicht mehr, ist er grau („same as mine“). „My way“ leuchtet, sobald das Sammeln nichts mehr bringt. Dabei behoben: Sammeln brachte manchmal weniger als der eigene Weg, weil die Kisten am letzten, nicht ganz geschafften Ort fehlten. Zum Ausgleich steigen die Preise etwas stärker (schnell 1,37, echt 1,285 je Stufe) |
| Das Spiel steht scheinbar | Kein Fehler nachstellbar. An neuen Gabelungen und Bossen wartet es auf eine Wahl, zeigte dabei aber teils „×12“ an. Jetzt steht dort „Your turn“, im Zeitbalken „paused until you pick a route“, und jede wählbare Route trägt einen grünen Knopf „Go“. Ein grüner Rahmen allein sah aus, als wäre die Karte schon gewählt |
| Man sieht nicht, welche Fundstücke man hat und welche bleiben | Feste Leiste neben der Gruppe mit allen fünf, immer in derselben Reihenfolge: „for good“ (gold), „active“ (grün), „ahead“ (nächste Reise holt es), „detour“ (liegt noch da), „ready!“ oder „too hard“ (Side quest), „?“ (unbekannt). Ein Klick zeigt den Ort auf der Karte |
| Nur drei Orte sichtbar, frühere und spätere nur über die schmale Leiste | **Tafel mit allen 13 Orten**: je Ort eine Spalte, je Route ein Feld, jedes direkt klickbar. Grün steht dort nur, was sich lohnt („+2“ Schritte, „−3 h“). Darunter ein Ort im Vergleich, alle Routen mit Stunden nebeneinander, mit dem Mausrad blätterbar. Seitliches Ziehen ist entfallen, weil nichts mehr verdeckt ist |
| Es geht so schnell, dass man mit der Auswahl nicht hinterherkommt | **Pause-Knopf** im Bild, die Stationen bleiben offen. „Helps“ stellt die vorgeschlagene Route mit einem Klick gleich um, statt sie nur zu zeigen. So machte es der Figurentausch schon |
| Nach einem Klassentreffen ließ sich eine Station abgeben, die man erst einmal gespielt hatte. Danach löste die Automatik auch Rätsel, die man nie gesehen hat | Abgeben geht erst ab Stufe 5. Eine Station, die von selbst läuft, hält vor jedem neuen Zehner an (10, 20, 30 …), den spielt man einmal selbst. Schon erreichte Zehner kommen weiter von selbst zurück. Die Kachel pulsiert dann und trägt ein „!“. Kosten: Die Automatik ist nicht mehr ganz unbeaufsichtigt, im schnellen Tempo höchstens zweimal je Station, im echten vier- bis fünfmal. Mildere Alternative wäre nur die Grenze ab Stufe 5 gewesen, dann bekäme man die schweren Rätsel aber weiter nie zu sehen |
| Wer eine Station übernahm, war egal: Alle konnten es gleich gut, und die Figur fehlte nur auf der Reise. Im Reactor waren fünf Zufällige statt der eigenen Leute | **Posten und Meilensteine** (Entscheidung des Nutzers, 26.12.2026). Automation und Figuren sind getrennt, siehe unten |

### Echte Routen (ersetzt die Gabelungen aus §3)

- **Main road:** zwei Hindernisse und Kisten. Kostet immer mindestens 10 der 100 Stunden (bis 26.12.2026: 3), egal wie stark die Gruppe ist, solange der Ort nicht übersprungen wird.
- **Side road:** zwei andere Hindernisse, mehr Kisten für eine andere Station, ebenfalls 10 Stunden.
- **Detour:** zwei andere Hindernisse und 15 Stunden Weg, dafür ein Fundstück, das bis zum Meteor eine Hindernisart auf ein Viertel verkürzt. Drei Orte haben einen.
- **Side quest:** ein leichtes und ein sehr schweres Hindernis (viermal so lang wie eine Abkürzung), an zwei Orten. Man schafft sie **einmal**: Das Fundstück bleibt für immer, und der Weg wird zur Side road mit Kisten (Wunsch des Nutzers, 26.12.2026: ein dauerhaftes Fundstück soll verdient sein, und der Weg danach nicht sinnlos). Die schwere Hälfte gehört immer zu der Station, die früher öffnet, damit man darauf hinarbeiten kann. Solange die Zeit nicht für die ganze Quest reicht, lässt sie sich nicht antreten.
- **Shortcut:** ein sehr hartes Hindernis, keine Beute, aber keine feste Laufzeit. Schwach lohnt sie sich nicht, später fast immer. **Das ist gewollt (Entscheidung des Nutzers, 25.12.2026):** Im späten Spiel will man die vorderen Orte überspringen und schnell nach hinten kommen. Abkürzungen werden deshalb nicht an Fundstücke oder andere Bedingungen gebunden.
- Danach treffen sich alle Routen beim Boss.
- **Fundstücke wirken von selbst, sobald man sie hat** (Entscheidung des Nutzers, 25.12.2026: Plätze zu vergeben ergibt keinen Sinn). Zwei bleiben **für immer** (Side quest): Roller skates und Bigger sword. Drei halten **bis zum Meteor** (Detour): MegaCorp cap, Lost Choco und Fake mustache. Die zeitweiligen enden mit der Reise, nicht erst beim Klassentreffen (vom Nutzer am 26.12.2026 bestätigt). Sonst käme die Wahl zwischen Umweg und Abkürzung viel seltener vor. Der Koffer ist damit entfallen, auch als Belohnung der Klassentreffen.
- **„Far“ ist entfallen** (kam am 26.12.2026 als „Push“ zurück, siehe „Farm und Push“). Es wählte immer selbst die beste Strecke und nahm damit genau die Entscheidung weg, die jetzt zählt. „Collect“ sammelt weiter für eine Station und lässt den eigenen Weg unberührt.
- **Jede Reise hat immer 100 Stunden.** Das Fort bremst den Meteor, dadurch kostet alles weniger Stunden, und die Zahlen bleiben klein und vergleichbar. Zwischenstand waren Prozent, die sagten dem Nutzer nichts. Jede Route sagt außerdem in Worten, wie viele Stunden sie übrig lässt oder an welchem Hindernis die Zeit ausgeht.

Was es kostet: mehr zu lesen an jeder neuen Gabelung (zwei Hindernisse statt eines), und wer sammelt, muss selbst auf „My way“ zurückschalten. Mildere Alternative wäre gewesen, nur Fundstücke an bestehende Gabelungen zu hängen. Dann bliebe aber genau das Bemängelte: Hinter der Wahl käme immer dasselbe.

Der Testspieler ändert seinen Weg je Spiel rund 22-mal, etwa 16-mal davon zur Abkürzung und 4-mal zum Umweg.

### Farm und Push

Rückmeldung des Nutzers (26.12.2026): Es wird zu viel, und es ist schwer nachzuvollziehen, was man gerade hat. Vorne kostet jeder Ort immer noch 3 Stunden, obwohl man längst stärker ist. Er wollte leichte Orte überspringen, dabei aber immer rund vier Shortcuts behalten, die etwas bringen.

- **Eine Frage je Reise:** *Farm* nimmt die Wege mit den Kisten, die am meisten Stufen bringen, zurückliegende Stationen zählen also mehr. *Push* kommt so weit wie möglich. Beide zeigen vorher Kisten und Ziel, Push leuchtet, sobald er Neuland erreicht. Das ersetzt „My way“ und die sechs Sammelziele.
- **Einzelne Wege lassen sich anheften** (`pins`), nötig ist es nie. Ein zweiter Klick gibt den Ort wieder frei, ein Klassentreffen löst alle.
- **Der neueste Ort und die vier davor werden immer gespielt** (`SKIP.keep`). Ältere überspringt der Zug, sobald alle Wege dort samt Boss zusammen unter 1 Stunde kosten. Sie kosten keine Zeit und liefern alles von allen Wegen, auch das Fundstück eines Detours. Eine offene Side quest bleibt etwas, das man gezielt ansteuert.
- **Fußweg 10 statt 3 Stunden,** damit ein Shortcut vor der Front wirklich etwas spart. Gemessen: Ab etwa Minute 10 sind genau fünf Orte offen, ein Push nutzt meist drei bis fünf Shortcuts und spart damit rund 36 Stunden. Farm bringt gemessen im Mittel das 1,9-Fache eines Push, gerechnet in Stufen (92 Lagen in vier Welten).
- **Kisten verspricht die Vorschau nur bis dorthin, wo schon jemand war.** Ein unbekannter Ort zählte erst mit, dadurch hielt Farm den Push oft für besser und ließ sichtbare Kisten liegen.
- **Kisten werden nach Menge verteilt, nicht nach Anzahl der Lieferungen.** Vorher bekam der Reactor von Ort 8 bis 11 keine. Dadurch haben sich in laufenden Spielständen Hindernisse und Kisten einzelner Orte geändert.
- **Zahlen in Stufen statt Faktoren:** Auf den Stationen steht „Fights: 5 short“ statt „÷4.3B“, in der Werkstatt eine Summe („Strength 79 = Forge 19 + Travellers 5 + …“). Entfallen sind außerdem die Wegvorschläge bei „Helps“ und der doppelte Hinweis in der Werkstatt.
- **Preis:** Die Wege sucht jetzt das Spiel. Ein Knopf wie Push („Far“) war gestrichen worden, weil er die Wahl abnahm. Er ist zurück, weil die eigentliche Wahl Farmen oder Pushen ist.
- **Bekannte Schwäche:** Push lohnt sich genau dann, wenn er Neuland erreicht. Eine echte Abwägung wird daraus erst mit einem Vorrat, den man dabei verbraucht.

**In der Hinterhand, nicht gebaut: Elixiere** (Idee des Nutzers aus einem ähnlichen Spiel). Farmen sammelt sie, Push trinkt sie, jedes verlängert die Reise um etwa 10 Stunden. **Kein Limit**, dafür bleibt **bei jedem Meteor nur die Hälfte** übrig, nicht erst beim Klassentreffen (Vorgabe des Nutzers). So startet jede Reise höchstens mit etwa so vielen, wie eine Farm-Reise bringt, und Horten begrenzt sich selbst. Meist fehlen rund 45 bis 55 Stunden bis zum nächsten Schritt. Die Fundstücke bleiben vorerst, wie sie sind.

### Posten und Meilensteine

- **Automation kommt über Déjà-vu-Meilensteine** (`marks` je Tempo, schnell 30, 60, 95, 130, 160, 185). Nichts wird ausgegeben. Eine Automation je Klassentreffen wäre einfacher, ließe sich aber mit vielen Treffen für +1 Déjà vu erschleichen.
- **Fünf Leute bleiben immer beim Spieler**, drei im Zug, zwei zu Hause. Genau diese fünf sind im Reactor. Verworfen: Helfer aus der Gruppe abziehen und den Reactor mit vier oder drei Leuten spielen, dafür gibt er zu wenig her (Einwand des Nutzers).
- **Jeder weitere hat einen Posten** an einer passenden Station und viertelt dort dauerhaft das Hindernis. Höchstens drei, denn es gibt acht Figuren. Fort Condo hat keinen, weil keine Eigenschaft zur Zeit passt. Ein Viertel statt der Hälfte, weil die Wahl sonst oft egal war. So liegen meist ein bis zwei Schritte zwischen der besten und der schlechtesten Besetzung.
- **Zwei nummerierte Schritte in der Auswahl** (Rückmeldung des Nutzers, 26.12.2026): „1 What runs itself?“ zeigt alle Stationen mit ihrem Stand, „2 Who has a post?“ die Figuren. Vorher standen die Posten oben und darunter nur die Stationen ohne Automation. Das sah aus, als gehörte beides zusammen und als wären unten die Stationen ohne Figur.
- **Der nächste Meilenstein steht immer im Kasten „Class reunion“**, als Balken mit dem Déjà vu, das ein Klassentreffen jetzt dazugäbe. Vorher stand dort nur „One more station runs itself“, das klang, als wäre es schon passiert.
- **Automationen lassen sich bei jedem Klassentreffen tauschen** (Wunsch des Nutzers, 26.12.2026). Die bisherigen sind vorbelegt, niemand muss etwas klicken. Ein Klick nimmt eine weg, der nächste vergibt sie neu. Man darf auch einen Platz offen lassen und die Station wieder selbst spielen. Preis: Die Wahl hat etwas weniger Gewicht, dafür lässt sich eine Fehlwahl korrigieren.
- **Umbesetzen geht bei jedem Klassentreffen.** An jeder Figur steht vorher, was der Wechsel bringt oder kostet („+1 step“, „costs 31 h“), gerechnet mit der jeweils besten Gruppe im Zug.
- **Alte Spielstände:** Übernommene Stationen laufen weiter von selbst. Die Helfer bekommen einen passenden Posten.
- **Tempo:** Die Posten machten das Spiel schneller. Ausgeglichen mit steilerem Preis (schnell 1,38, echt 1,294) und etwas schwereren Hindernissen im schnellen Tempo (`slope` 1,65).
- **Was es kostet:** zwei Entscheidungen statt einer bei den ersten drei Klassentreffen, und im Reactor bis zum nächsten Umbesetzen dieselben fünf Gesichter.

Bewusste Abweichung von der Abnahme in §9: Mit weniger Runden ist das Ende im schnellen Tempo nach 34 bis 42 statt nach 45 bis 49 Minuten erreicht. Die Strecke dafür zu verlängern brachte Wartezeiten von zwei bis vier Minuten oder die gestrichenen Runden zurück. Offen bleibt, ob die Rätsel selbst mit der Zeit genug Neues bringen.

### Theater: das Wortgefecht

Rückmeldung des Nutzers (26.12.2026, Theater Stufe 40): Alle Antworten sind bekannt, es wird nur noch abgefragt. Seine Idee war der Schwertkampf aus Monkey Island, dazu die Vorgabe: Das Spiel darf umfangreicher sein als die anderen, braucht dann aber deutlich weniger Runden.

- **Duell, sechs Wechsel:** Der Gegner sagt einen Spruch, du wählst den passenden Konter. Danach wirfst du ihm einen Spruch hin. Auf einen Spruch, dessen Konter du kennst, weiß er meist nichts (ein Punkt). Auf einen offenen weiß er ihn meist (halber Punkt), und der Konter gehört dir. Die Wahl ist also punkten oder lernen.
- **Was die Wahl bringt, steht nur im ersten Duell auf den Knöpfen.** Danach muss man selbst wissen, zu welchem Spruch man schon einen Konter hat, das ist der Kern des Spiels (Rückfrage und Vorschlag des Nutzers, 26.12.2026). Zum Nachsehen klappt man auf der leeren Bühne die bekannten Konter aus, ohne den Spruch dazu. Bleibt die Liste offen, ist sie auch beim nächsten eigenen Zug offen. Die Sprüche stehen gemischt, damit der Platz nichts verrät.
- **Drachenkönig, fünf Wechsel:** Er kommt an jedem Zehner, sobald fünf bekannte Konter noch neue Sprüche von ihm haben. Seine Sprüche hat man nie gehört, die Konter passen aus einem anderen Grund. Auswendiglernen hilft nicht, man muss den Witz verstehen. Ist er noch nicht so weit, gibt es dort ein normales Duell.
- **Bis zu zehn Stufen je Vorstellung** (die anderen Stationen: vier). Jeder Wechsel zählt anteilig bis zum nächsten Zehner, die letzten zwei Stufen davor laufen immer durch. Sonst entstanden kleine Vorstellungen für ein einziges Level.
- **Ende:** Sind alle 18 Konter bekannt und die 36 Sprüche des Drachenkönigs verbraucht, ist das Stück ausverkauft, und das Theater läuft ganz von selbst, auch über Zehner.
- **Gemessen:** im schnellen Tempo 3 bis 4 Vorstellungen bis kurz nach der Rettung statt 8 bis 10, im echten Tempo etwa 10 in fünf Abenden. Die Rettung kommt etwa zur gleichen Zeit, insgesamt sind es im Mittel 59 statt 66 Runden.
- **Texte:** 18 Konter mit je drei Sprüchen in `duel.ts`. `near` nennt Konter, die fast genauso gut passen. Sie stehen nie zusammen zur Wahl.
- **Alte Spielstände:** Die Stufen bleiben, das Textbuch beginnt mit drei Kontern, und die Erklärung erscheint noch einmal.
- **Verworfen:** Vorgemachtes nachspielen (nur Knöpfe merken), das Original genau nachbauen (Kämpfe dauern zu lang), Launen der Wache oder unleserliches Skript (prüft weiter nur Bekanntes). Milder wäre gewesen, nur an den Zehnern neue Fragen zu stellen, dazwischen bliebe es beim Abfragen.
- **Risiko:** Das Spiel trägt nur, wenn die Witze zünden, und es ist englischer Wortwitz.

### Gemessen im schnellen Tempo

Stand 26.12.2026 mit Farm und Push. Kleinster, mittlerer und größter Wert aus 8 Läufen in vier Welten:

| | kleinster | mittlerer | größter |
|---|---|---|---|
| Rettung nach Minuten | 35 | 37 | 39 |
| Runden an den Stationen | 63 | 66 | 70 |
| Klassentreffen | 4 | 5 | 6 |
| erstes Klassentreffen nach Minuten | 6 | 7 | 8 |
| längste Zeit ohne etwas zu tun, Sekunden | 22 | 45 | 48 |
| längste Zeit ohne neuen Schritt, Minuten | 2,0 | 3,0 | 3,6 |
| Anteil der meistgenutzten Station | 12 % | 14 % | 14 % |

**Bekannte Schwäche:** Die erste echte Wand steht in Quaintsville (Schritt 10, etwa Minute 6 bis 9).
