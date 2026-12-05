Unter **Pro Zielgerät** kannst du pro Gerät in **dieser Zone** den AN-Wert und eine extra Verzögerung setzen. Die Felder liegen direkt unter der Zielgeräte-Auswahl, nicht in einem Extra-Dialog.

- **AN-Wert nur dieses Gerät:** überschreibt *Wert für an* aus **1. Zielgeräte**. Leer = unverändert.
- **extra Verzögerung nur dieses Gerät (s):** zusätzlich zur Zonen-Verzögerung *Verzögerung vor AN*. `0` oder leer = keine extra Wartezeit für dieses Gerät.

Beispiele:

- Fernseher: AN-Wert `Radio Chillout`, extra Verzögerung `20` — Strom sofort (Zone), TV 20 s später mit anderem Wert.
- Nur Verzögerung `30` — gleicher AN-Wert wie in 1. Zielgeräte, Gerät 30 s später.

Alter Schreibweise `{val:…, delay:…}` in der Tabelle gibt es in dieser UI nicht mehr; die zwei Felder speichern dasselbe.
