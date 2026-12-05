Hier erfasst du **andere Geräte als Auslöser**: Wandschalter, Wohnungstür, Küchenfenster, „jemand setzt sich“, usw.

| Spalte | Pflicht | Beschreibung |
|--------|:-------:|--------------|
| Aktiv | Ja | Aktiviert/deaktiviert diese Zeile. Ist sie aus, ignoriert der Adapter sie. Unter **Weitere Optionen → Eingabe-Validierung** kannst du auch deaktivierte Zeilen prüfen lassen. |
| Name | Ja | Beliebiger Name.<br><br>**Tipp:** Punkte als Trenner, z. B. `Wohnzimmer.Schalter`, `Küche.Fenster`. In **4. Zonen** erscheinen die Auslöser gruppiert („Wohnzimmer“, „Küche“). |
| SC-Userstate | — | Siehe **State** unten. |
| State | Ja | **Ohne** SC-Userstate: ein **existierender** Datenpunkt (Auswahl über `…`).<br><br>**Mit** SC-Userstate: nur den **Kurznamen** eintragen, keine Objekt-ID. Der Adapter legt nach dem Speichern `smartcontrol.x.userstates.<Kurzname>` an. Beispiel: Kurzname `HeimkinoAn` → `smartcontrol.0.userstates.HeimkinoAn`. Den setzt du dann auf den **State-Wert**, um auszulösen.<br>Typ **boolean**, wenn der State-Wert `true` oder `false` ist, sonst **String**.<br><br>Anwendungsfall: Du brauchst einen Auslöser wie „Heimkino an“ (z. B. Alexa), ohne extra Datenpunkt von Hand anzulegen. |
| State-Wert | Ja | Sobald der Datenpunkt **diesen Wert** hat, löst der Auslöser aus. `true`, `false`, Zahlen wie `144`, oder Text wie `ABCDEF`.<br>Vor Zahlen: `<`, `>`, `>=`, `<=`, `!=` oder `<>`. Temperatur über 20 °C: `>20`.<br>Leerzeichen und Anführungszeichen außen werden entfernt. |
| Ziele aus | Nein | Normalerweise schaltet der Auslöser die Ziele **ein** (1. Zielgeräte → State/Wert für an). Mit diesem Haken werden sie **aus**geschaltet (State/Wert für aus).<br>Hinweis: Ist **Toggle** an, wird **Ziele aus** ignoriert. |
| Toggle | Nein | Taster: Ziele aus → der Auslöser schaltet **ein**; Ziele an → er schaltet **aus**. Ob „an“ gilt, kommt vom *State zum Einschalten* unter **1. Zielgeräte**.<br>Hinweis: **Ziele aus** und **Toggle** gleichzeitig: **Ziele aus** wird ignoriert. |
