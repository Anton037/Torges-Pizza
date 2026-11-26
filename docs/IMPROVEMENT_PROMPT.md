# FIVE NIGHTS AT TORGE'S (`v3.0`) — Master-Overhaul Prompt & Design Blueprint

> **Zielsetzung:** Verwandle *Five Nights at Torge's* von einem prototypischen Low-Poly-Browserprojekt in ein **hochwertiges, spürbar unheimliches, flüssiges First-Person-Horror-Erlebnis** im Geist von *Five Nights at Freddy's 1 & 4*, *FNaF Plus* und *Chilla's Art: The Closing Shift* — mit echten **reinen Audio-Survival-Phasen**, messerscharfer HD-WebGL2-Beleuchtung, handgefertigten Horror-Assets und trockenem, bodenständigem deutschem Imbiss-Humor rund um **Torge, Anton, Tom, Hauke, Spezi & Döner**.

---

## 1. Visuelle Neuausrichtung (Weg vom „Billig-Look“)

### 1.1 Scharfe WebGL2-Horror-Pipeline (`src/render/webgl/`, `src/render/postShader.js`)
- **Adaptive HD-Auflösung statt matschigem 400p-Upscaling:** Desktop rendert nativ bei `720p–860p`, Mobile Landscape bei `500p–600p`; dynamische Auflösung senkt nur bei anhaltend `< 44 FPS` ab.
- **Chiaroscuro-Beleuchtung & GGX/Fresnel-Shader (`lighting.js`):**
  - Dramatisch abgesenktes Grundlicht (`ambient ≈ 0.14` statt `0.78`), sodass Ecken, Seitentüren und die offene Mittel-Durchreiche in echtem Schwarz verschwinden.
  - **Cook-Torrance GGX Specular** auf nassen Fliesen & gebürstetem Edelstahl, **Fresnel-Rim-Konturen** an Silhouetten im Dunkeln, **ACES-Filmic-Tonemapping** und weiche **768×768 PCF-Schatten**.
  - **Glatte Vertex-Normalen (`computeSmoothNormals`)** für organische Körper/Köpfe statt flacher Pappkarton-Facetten.
- **Volumetrische Lichtkegel & Gewitter-Atmosphäre (`SceneView.js`, `props3d.js`):**
  - Additive Staub-/Lichtkegel an der flackernden Deckenröhre, der taktischen Taschenlampe und Antons suchendem Handylicht.
  - Animierter Regen auf Seitenfenstern & Hinterluke plus seltene ferne Gewitterblitze.
  - Hängende, fettige **PVC-Lamellenvorhänge** in der offenen Mittel-Durchreiche; belebte Theke (CRTs, Spezi-Dose, Bon-Spieß, Soßenflaschen, Ventilator, Kassettentelefon).
  - Saubere **180°-Kamerazentrierung** beim Umdrehen (`S`), damit die Vorbereitungszeile (Dönerspieß, Fritteuse, Spezi-Zapfer, Hauptsicherung, Abluftventil, Hinterluke) immer perfekt im Bild liegt.

### 1.2 Hochauflösende Horror-Assets & anatomische 3D-Rigs (`public/assets/`, `characters3d.js`)
- **Individuelle, verstörende VHS-Horror-Gesichts- & Porträt-Texturen (WebP):** Für Chef Torge, Lost Anton, Schnorrer Tom, Boss Hauke und das durchnässte Enten-Kostüm — genutzt auf 3D-Köpfen, in der Personalakte, in Custom Night und bei subliminalen Jumpscare-Blitzen (weiterhin überschreibbar über `public/overrides.json`).
- **Echte, bedrohliche 3D-Proportionen statt Strichmännchen:** Breite Schultern, glaubwürdige Körpersilhouetten, Schürzen/Jacken ohne klaffende Hüftkästen, schwerer Gang, unnatürliches Kopfzucken und markante Requisiten (Torges Gusseisenpfanne & schiefe Messingkrone, Antons kalt leuchtendes Smartphone, Toms klirrender Pfand-Rucksack, Haukes massiger Schatten, das aufgedunsene gelbe Enten-Kostüm mit menschlichen Augen im Schnabelgitter).
- **Authentische 3-Uhr-Imbiss-Plakate, Preistafeln & Halluzinations-Blitze:** Scharf lesbare, leicht fettige deutsche Aushänge mit trockenem Torge/Anton/Tom/Hauke-Witz sowie kurze FNaF-1-artige Augenlos-/Masken-Halluzinationen bei extremer Anspannung.

---

## 2. Gameplay- & Audio-Horror-Überarbeitung (FNaF-4-Elemente!)

### 2.1 „LAUSCHEN“ — Stille-Modus & Lüfter-Abschaltung (`L` / Taste)
- **Taktische Audio-Stille:** Mit **`L`** (oder dem **LAUSCHEN**-Knopf) schaltest du den lauten Thekenventilator & Abzug vorübergehend ab und lehnst dich ins Dunkel.
- **Risiko gegen Klarheit:** Ohne Lüfter steigt die Küchenhitze spürbar schneller, aber der Raum fällt in beklemmende Stille (nur Regen + leiser Herzschlag), während **3D-Stereo-Geräusche massiv geschärft werden**:
  - **Linke Tür (`-0.88`):** Feuchtes, raues Atmen & dumpfes Handy-Vibrieren (Anton).
  - **Rechte Tür (`+0.88`):** Schweres Keuchen & leises Alu-Dosenklirren (Tom).
  - **Mittel-Durchreiche (`0.0`):** Langsames Gusseisen-Schaben & tiefes Raunen (Torge).
  - **Hinterluke (hinten):** Leises Knöchelklopfen an nassem Glas (Tom).
  - **Hinter dem Stuhl:** Schweres, nasses Stoffrascheln (Enten-Kostüm).

### 2.2 FNaF-4-Tür-Atmen, Signal-Ausfälle & „Blind-Schicht“
- **Atem-Check vor dem Licht (Nacht 2+):** Steht Anton oder Tom bereits unmittelbar hinter dem offenen Rollladen, hörst du beim Lauschen ihr **unmittelbares Atmen**. Wer ihnen im Nahbereich blind das grelle Flurlicht ins Gesicht wirft, beschleunigt ihren Einbruch dramatisch — besser **zuerst lauschen, bei Atem sofort den Rollladen (`Q`/`E`) schließen**, bis die Schritte wieder abziehen!
- **Elektromagnetische Signal-Störungen (Nacht 3+):** Gelegentliche Gewitter-Störungen legen die CCTV-Monitore für `9–13 s` lahm — du überlebst in dieser Phase **ausschließlich nach Gehör, Stereo-Ortung und Lichtdisziplin**.
- **Custom-Night-Mutator `blind_shift` („Blind-Schicht · Nur Gehör“):** Alle Kameras senden nur noch Audio & Rauschen — reines FNaF-4-Hör-Überleben.

### 2.3 Tonfall: Echter Horror trifft trockenen Imbiss-Humor
- **Während der Schicht:** 100 % ernste, beklemmende 3-Uhr-Atmosphäre ohne billige Slapstick-Popups.
- **Persönlichkeit & Inside-Jokes organisch in der Welt:**
  - Trockene, schwarzhumorige Kassetten-Ansagen im FNaF-1-Phone-Guy-Stil (Nacht 1–5, von kurioser deutscher Imbiss-Bürokratie bis zum echten Bandriss-Grauen).
  - Skurril-unheimliche Mitternachts-Bons (*„Döner komplett, extra scharf — Kunde: Definitiv nicht Tom“*, *„2× Spezi eiskalt — Tisch: Hinterm Vorhang“*, *„Dürüm ohne Zwiebeln — Lieferort: Unter der Theke“*).
  - Authentische Kündigungs-/Schichtberichte nach dem Jumpscare, plus interaktive Easter Eggs (Poster-Nase *HONK*, Spezi-Dose *KSSSH*, Quietsche-Ente, Code `1-9-8-7`).

---

## 3. Sounddesign (`src/audio.js`)
- Durchgehender Regen-auf-Glas-Teppich + ferne Donnerschläge synchron zu Fensterblitzen.
- 50-Hz-Leuchtstoffröhren-Brummen, das beim Flackern oder Sicherungsausfall abreißt.
- Realistisch geformte `AudioBuffer`-Foley-Bank: **nahes raues Atmen (`closeBreath`)**, **Handy-Vibrationsbrummen (`phoneBuzz`)**, **Glasklopfen (`glassTap`)**, **echter Poster-Hup-Ton (`honk`)**, **Spezi-Zischen (`speziOpen`)**, **Gusseisen-Schaben**, **Pfanddosen-Klirren**, **nasse Sneaker** und **fünf mehrschichtige, schockierende Jumpscare-Schreie**.

---

## 4. UI-Veredelung, Performance & Verifikation
- Nicht-blockierendes Kassetten-Transkript (verdeckt niemals die Mittel-Durchreiche!).
- Schlanke, taktile Industrie-Schalter-Optik (PC & Mobile Landscape, Daumenziele ≥ 44 px, Pointer-Capture).
- Automatische Unit-Tests (`npm test`), schlanker Produktions-Build (`npm run build`), sowie Live-Screenshot- & WebGL2-Kontrolle über Headless Chromium ohne Konsolenfehler.
