Die Einstellungen stehen **unter** diesem Kasten, in denselben fünf Blöcken. Nach Änderungen oben **Konfiguration prüfen**, dann speichern.

---

## 1. Bewegungsmelder

**Helligkeit (Bri) nicht prüfen falls Zone an**

Für Bewegungsmelder mit Helligkeits-Datenpunkt: Soll die Helligkeit **ignoriert** werden, wenn die zugehörige Zone **bereits an** ist?

*Grenze* in der Melder-Tabelle ist der obere Schwellwert: darüber wird bei Bewegung nicht mehr eingeschaltet. Schaltet der Melder aber Licht, liegt die Helligkeit danach oft **über** der Grenze — dann würde keine weitere Bewegung mehr erkannt.

Mit dieser Option wird die Helligkeit **nicht** geprüft, solange die Zone schon an ist.

---

## 2. Zeitplan und Astro

**Setze 0:00/2:00, falls kein night/nightEnd verfügbar**

Je nach Koordinaten in den ioBroker-Systemeinstellungen gibt es z. B. in Deutschland im Sommer oft kein `night` und `nightEnd`. Wenn die Option an ist, setzt der Adapter dann `night = 00:00` und `nightEnd = 02:00`.

---

## 3. Auslöser

**Trigger-ACK** — Datenpunkte unter `javascript.x`, `0_userdata.0`, `alias.x`, …

Änderungen unter **Adapter-Instanzen** lösen nur aus, wenn `ack = true`. Für **eigene** Datenpunkte kannst du das hier ändern:

- **Nur ack:false** — `ack:true` ignorieren
- **Nur ack:true** — `ack:false` ignorieren
- **Egal** — `ack:true` oder `ack:false`. Kann doppelt schalten, wenn kurz nacheinander unack und ack kommen. Dagegen hilft die nächste Option.

**Min. Sekunden zwischen gleichen Auslösern**

Aus Stabilität: derselbe Auslöser wird ignoriert, wenn er vor weniger als x Sekunden schon ausgelöst hat. Weniger als 1 Sekunde ist nicht erlaubt.

---

## 4. Logging

**JSON-Log-Einträge (0–500)**

Der Adapter schreibt `smartcontrol.x.info.log.zoneActivations.json` und `smartcontrol.x.info.log.switchedTargetDevices.json`. Sobald eine Zone ausgeführt oder ein Ziel geschaltet wurde, steht das als JSON darin (neuester Eintrag oben). Maximum 500, Standard 100. `0` schaltet das JSON-Log aus.

**Erweiterte Info-Log-Ausgaben**

Aus: Im Level Info nur wenige Zeilen beim Start/Stop, Rest nur im Debug-Log.  
An: mehr Info-Zeilen, weiterhin weniger als Debug.

---

## 5. Eingabe-Validierung

**Auch deaktivierte Tabellenzeilen prüfen**

Prüft inaktive Zeilen (z. B. ob der Datenpunkt existiert). Sinnvoll, weil du Zeilen über `smartcontrol.x.options.` aktivieren kannst — die Gültigkeit steht dann schon beim Adapter-Start fest, nicht erst beim Einschalten über den Datenpunkt.
