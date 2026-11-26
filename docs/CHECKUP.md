# Checkup für Torges-Pizza (`v3.0.0`)

> Spiele eine frische Schicht am Desktop oder Handy im Querformat — mit Kopfhörern für echtes Richtungshören und optional mit stummem Ton + Akustik-Untertiteln. Kannst du den ersten Bon ohne Tastatur abschließen? Kannst du im Lausch-Modus (`L`) allein am Atmen, Handy-Brummen, Glasklopfen und Pfannen-Schleifen erkennen, vor welcher Tür die Gefahr lauert? Überstehst du ab Nacht 3 die Gewitter-Signalstörungen ohne Kamerabild?

| Bereich | Stärke | Ergebnis des Checkups (`v3.0.0`) |
| --- | --- | --- |
| Spielfluss & Gehör-Horror | Pflicht-Bons + **Lausch-Modus (`L`)** erzeugen klassische FNaF-4/FFPS-Spannung: Lüfter aus = glasklares Richtungshören, aber steigende Kabinenhitze (`+0,42/s`). Ab Nacht 2 bestraft blindes Türlicht bei offenem Tor! | Gewitter-Signalstörungen (ab Nacht 3) und der neue Custom-Night-Mutator **Blind-Schicht** zwingen zu echtem Nur-Gehör-Überleben. `180°`-Wende zentriert sauber auf die Rückwand. |
| Grafik & Atmosphäre | HD-Chiaroscuro-WebGL2 mit winkelgewichteten geglätteten Normalen, GGX-Specular, Fresnel-Rim, `768×768` PCF-Soft-Shadows, ACES-Filmic-Tonemapping & volumetrischen Lichtkegeln. | Maßgeschneiderte 90er-VHS-Horror-Gesichtstexturen (`public/assets/`), PVC-Streifenvorhang in der Durchreiche, anklickbare Theken-Spezi & Mini-Ente, FNaF-1-artige augenlose Halluzinations-Blitze und ein klarer Kassetten-Streifen oben links (blockiert niemals die Durchreiche). |
| Audio & Barrierefreiheit | 14 offline gebackene Foley-Samples (inkl. feuchtem Tür-Atmen, Handy-Vibration, Glasklopfen, Poster-Honk, Enten-Quieken, Spezi-Zischen) + Regen-auf-Glas-Loop + `180°`-Stereo-Pan-Inversion. | Optionale Akustik-Untertitel in den Einstellungen zeigen nun auch Tür-Atmen, Handy-Brummen, Glasklopfen, Gusseisen-Schleifen und Gewitter-Störungen richtungsgenau an. |
| Technik & Tests | Schlanke, modulare Architektur ohne externe 3D-Frameworks (`gl-matrix` + eigener WebGL2-Renderer); 37 automatisierte Unit-Tests + Live-Playwright-Visual-Audit. | `npm run check` (`37/37` Tests + Vite-Build) läuft in ~2 Sekunden durch; adaptive Auflösung (`540p–860p`, `360p` Boden) hält Desktop & Mobil flüssig. |

## Vergleich & Design-Inspiration

- **Five Nights at Freddy's 4 & FFPS:** Das Abschalten des eigenen Kabinenlüfters (`LAUSCHEN [L]`), um feuchtes Atmen vor der Tür zu hören — verbunden mit dem Risiko eines tödlichen Licht-Fehlers — liefert echten psychologischen Horror ohne billige Jumpscare-Inflation.
- **The Joy of Creation & Chilla's Art „The Closing Shift“:** Die Verzahnung aus realer Imbiss-Arbeit (Döner, Fritteuse, Spezi, Gewitter vor den nassen Scheiben) und enger 2-Stationen-Überwachung macht Torges Imbiss greifbar, unheimlich und unverwechselbar.
