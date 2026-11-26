# FIVE NIGHTS AT TORGE'S (`v3.0.0` · 03:00 AM Schließdienst)

Psychologischer First-Person-Nachtschicht-Horror in **Torges geschlossenem Mitternachts-Imbiss** (*FNaF 1 / FNaF 4 / FFPS* trifft *Chilla's Art „The Closing Shift“*) — komplett im eigenen **HD-Chiaroscuro-WebGL2-Renderer** + **Vite `8.3`** umgesetzt:

- **Chiaroscuro-WebGL2-Grafikengine (GGX PBR + 768px Soft Shadows + ACES Filmic):** Winkelgewichtete geglättete Normalen, Cook-Torrance-GGX-Specular, Fresnel-Silhouetten-Rim-Lighting, `768×768` 4-Tap-PCF-Soft-Shadows, volumetrische Lichtkegel, adaptives `540p–860p` HD-Rendering, 4-Tap-Specular-Bloom und maßgeschneiderte 90er-VHS-Horror-Gesichtstexturen (`public/assets/`).
- **Lausch-Modus (`LAUSCHEN [L]`) & echtes Nur-Gehör-Gameplay (*FNaF 4 / FFPS*):** Schalte per `L` den Kabinenlüfter komplett stumm — plötzlich hörst du prasselnden Nachtregen, schweres Atmen vor den offenen Toren, Antons vibrierendes Handy im dunklen Westflur, Toms dreifaches Glasklopfen und Torges Gusseisen-Schleifen hinter den PVC-Streifenvorhängen. Risiko/Belohnung: Ohne Lüfter heizt die Kabine schneller auf (`+0,42/s`), und ab Nacht 2 reizt blindes Türlicht einen wartenden Stalker!
- **Gewitter-Signalstörungen & Blind-Schicht-Mutator:** Ab Nacht 3 lassen nächtliche Gewitterblitze die visuellen Kameras zeitweise ausfallen — für 11–14 Sekunden zählen nur noch dein Gehör (`L`), die akustische Küche (`CAM 6`) und eiserne Nerven. Im Custom-Night-Szenario **„Blind-Schicht (Nur Gehör)“** bleiben sämtliche Bild-Kameras die ganze Nacht tot.
- **2-Stationen-Wachkabine (`180°`) + Unter-Theke-Versteck:** Vorne sicherst du linke & rechte Stahlrollläden, lauschst in die Dunkelheit und leuchtest die **türlose Mittel-Durchreiche mit PVC-Lamellenvorhang** ab; um `180°` gedreht (mit sauberer automatischer Zentrierung auf den Arbeitsbereich) bedienst du **Dönerspieß, Fritteuse, Spezi-Tütenstation, Abluftventil, Hinterluke** und den **physischen Hauptsicherungs-Hebel**; unter der Edelstahltheke hältst du bei Einbruch den Atem an.
- **Trockener deutscher Imbiss-Humor als Kontrast zum Horror:** Kassetten-Einweisungen, skurrile Mitternachts-Bons, Speisekarte, anklickbare 3D-Theken-Spezi (mit kurzem Adrenalin-Boost), quietschende Mini-Gummiente und klassisches Poster-Honk (`H`) — ohne jemals die beklemmende 3-Uhr-Atmosphäre zu brechen.
- **3 spielbare 3D-VHS-Kassetten & 3D-Figurenteller:** *Tape 01 · Flur-Kontrolle*, *Tape 02 · Hinterzimmer-Inventur* und *Tape 03 · Kühlhaus-Schlussrunde* — spielbar nach den Schichten 1–3 sowie jederzeit im **VHS-Archiv** samt interaktivem 360°-Modell- & Jumpscare-Inspektor.
- **Reiner Kosmetik-Nacht-Kiosk (`0 %` Pay-to-Win):** Verdientes Trinkgeld (`€`) schaltet ausschließlich 3D-Theken-Sammlerstücke, Wandplakate und VHS-Bandfilter frei.
- **Optionale Drop-In-Overrides ohne 404-Fehler:** Eigene Gesichter oder Sprachaufnahmen lassen sich jederzeit über [`public/overrides.json`](./public/overrides.json) einbinden (siehe [`public/README-OVERRIDES.md`](./public/README-OVERRIDES.md)).

---

## Die 5 Bedrohungen in der Nachtschicht

| Akte | Rolle & Route | Taktischer Konter |
| :--- | :--- | :--- |
| **Chef Torge** | Schichtleiter · `1A → 1B → 6 → Offene Mittel-Durchreiche` (3 Tiefenstufen) | Rollläden halten ihn im offenen Mittelgang **nicht** auf. Im Lausch-Modus (`L`) verrät ihn sein Gusseisen-Schleifen; **Taschenlampe (`F`)** gezielt in die Durchreiche richten, Pflicht-Bons nicht schleifen lassen und Hitze `< 70 °C` halten. |
| **Lost Anton** | West-Flur (`1A → 1B/5 → 2A/3 → 2B → Linkes Tor → Kabine`) | Erst **lauschen (`L`)**: Hörst du Atmen oder Handy-Brummen links, **sofort linken Rollladen (`Q`)** schließen (ab Nacht 2 reizt blindes Flurlicht ihn!). Bei Video-Hijack Kamera wechseln oder `X` drücken. Schlüpft er in die Kabine: **sofort unter die Theke (`C`)** ducken und **Atem anhalten (`Space`)**! |
| **Schnorrer Tom** | Lärm-Jäger (`1A → 1B → 6/4A → Rechtes Fenster ODER Hinterluke`) | Wird durch Elektromesser-, Fritteusen- und Abluftlärm angelockt. Verrät sich durch Pfanddosen-Klappern & dreifaches Glasklopfen. **Rechten Rollladen (`E`)** schließen, per **Küchengong (`X` auf `CAM 6`)** weglocken oder um **`180°` drehen (`S`)** und ihn an der **Hinterluke anleuchten (`F`)**. |
| **Boss Hauke** | Lager-Vorhang (`CAM 1C → CAM 2A Sprint → Linkes Tor`) | Regelmäßig `CAM 1C` prüfen oder per **`X`** zurückdrängen. Bei Beben & schweren Schritten **linken Rollladen (`Q`)** schließen: Der Aufprall hält ihn auf, **wirft aber hinten die Hauptsicherung raus** (`180°` drehen + Hebel **`R`** hochziehen!). |
| **Das Enten-Kostüm** | `180°`-Anomalie · Durchnässtes Imbiss-Maskottchen | **STRIKTES LICHTVERBOT:** Steht das zusammengesackte gelbe Kostüm plötzlich vor oder hinter dir (oder raschelt beim Lauschen direkt hinter dir), **niemals die Taschenlampe (`F`) einschalten** — sofort wegdrehen (`S`), unter die Theke (`C`) oder Monitor (`Space`) öffnen! |

---

[Im Browser spielen](https://anton037.github.io/Torges-Pizza/) · [Spiel- und Technik-Checkup](./docs/CHECKUP.md) · [v3.0 Overhaul-Spezifikation](./docs/IMPROVEMENT_PROMPT.md)

## Steuerung (PC & Mobile Landscape)

Auf dem Handy im Querformat zeigt die kompakte Kameraauswahl die Raumnamen an. Wenn du während des Schichtstarts die App wechselst, wartet die Nacht im Pausenmenü. Der erste Bon in Nacht 1 gibt dir 12 Sekunden mehr Zeit und erklärt jeden Arbeitsschritt direkt an der Taste.

### PC (Maus + Tastatur)
- `Mausränder` / `A`, `D` / `◀`, `▶` — Innerhalb der aktuellen Station umschauen
- `L` — **Lausch-Modus (`LAUSCHEN`)**: Lüfter abschalten für glasklares Richtungshören (erhöht Kabinenhitze!)
- `S` / `Tab` / `↓` — **`180°`-Wende** zwischen Vorderer Theke und Hinterer Vorbereitungsstation (automatisch zentriert; bzw. unter der Theke wieder aufstehen)
- `C` / `Strg` — **Unter die Edelstahltheke ducken** / aufstehen
- `F` — **Taschenlampe** ein-/ausschalten (Durchreiche, Seitentüren & Hinterluke)
- `Q` / `E` — **Linker / Rechter Stahlrollladen** (Vorne) · an der Rückwand bedient `E` (halten/tippen) den aktuellen **Bon-Arbeitsschritt** (1. Dönerspieß → 2. Fritteuse → 3. Spezi & Tüte)
- `W` / `R` — **Linkes / Rechtes Flurlicht** (Vorne) · an der Rückwand zieht `R` die **Hauptsicherung** wieder hoch
- `V` — **Abluft-Ventil** öffnen (senkt Fritteusen-Hitze, dämpft kurzzeitig Flurgeräusche)
- `Leertaste` — **CCTV-Monitor** auf-/zuklappen · unter der Theke: **Atem anhalten** (gedrückt halten)
- `1`–`0` — Kameras `CAM 1A`–`CAM 6` direkt wählen
- `X` — **Kontext-Gegenmaßnahme im CCTV** (*IR-Stroboskop `−1 %`*, *Flur-Dampfstoß `0 %`* auf `2B`/`4B` ab `45 %` Hitze oder *Küchengong `0 %`* auf `CAM 6`/`4A`)
- `M` — Kassettenband stummschalten · `H` — Poster-Hupe · `Esc` / `P` — Pause
- **Direkte 3D-Interaktion:** Alle Schalterkästen, Spezi-Dose, Mini-Ente, Wandposter, Dönerspieß, Fritteusenkorb, Packstation, Hauptsicherung, Abluftventil und Hinterluke lassen sich direkt im 3D-Raum anklicken/halten.

### Smartphone / Tablet (Querformat / Landscape) — 100% Mobile-First
- **Automatischer Vollbildmodus:** Beim Start der Schicht wird Vollbild + Querformat-Sperre angefordert (Browserleiste aus, keine versehentlichen Systemgesten — wird bei Rückkehr ins Menü automatisch beendet).
- **HD-Chiaroscuro-WebGL2 (v3.0):** Adaptives Rendering (`540p–860p`, `360p` Sicherheitsboden) mit GGX-Specular, `768×768` PCF-Schatten, anisotroper Filterung und 4-Tap-Bloom hält UI-Text gestochen scharf und die Bildrate geschmeidig.
- **Halte-sichere Buttons & daumengroße Ziele (`≥ 44 px`):** ARBEITEN & ATEM ANHALTEN nutzen Pointer-Capture, Vibration signalisiert kritische Ereignisse (inkl. Gewitter-Störungen & Tür-Atmen), und die Aktionsleiste enthält `LAUSCHEN` vorne wie hinten.
- **Wischen links/rechts** zum Umschauen · **Nach unten wischen** = Unter die Theke ducken · **Nach oben wischen** = Aufstehen.
- **Optionale Akustik-Untertitel:** In den **Optionen** zuschaltbar für barrierefreies Richtungshören (inkl. Atmen, Handy-Brummen, Glasklopfen & Gusseisen-Schleifen).

---

## Lokal starten, testen & bauen

```bash
npm install
npm run dev     # Entwicklungsserver starten
npm run check   # Alle 37 Unit-Tests (node --test) + Produktions-Build (vite build)
```
