'use strict';

/**
 * Aus-Timer nach Bewegung gelten pro Zone, nicht pro Melder.
 *
 * Warum: Zwei BWM im selben Raum dürfen nicht zwei parallele Timer starten.
 * Sonst schaltet der zuerst abgelaufene Timer das Licht aus, obwohl der
 * andere Melder erst später auf "keine Bewegung" gegangen ist (Issue #147).
 */

/**
 * Aktive Bewegungsmelder, die in der Zone als Auslöser stehen.
 *
 * @param {Array<{active?: boolean, name?: string}>} tableTriggerMotion - Tabelle Bewegungsmelder
 * @param {string[]|undefined|null} zoneTriggerNames - Auslöser-Namen der Zone
 * @param {string} [excludeName] - optional: diesen Melder weglassen (z. B. der, der gerade false gemeldet hat)
 * @returns {string[]}
 */
function getMotionTriggerNamesInZone(tableTriggerMotion, zoneTriggerNames, excludeName) {
    const motionNames = [];
    if (Array.isArray(tableTriggerMotion)) {
        for (const row of tableTriggerMotion) {
            // Nur aktive Melder: deaktivierte Zeilen zählen nicht zur Zone
            if (row && row.active && row.name) {
                motionNames.push(row.name);
            }
        }
    }
    const names = [];
    if (!Array.isArray(zoneTriggerNames)) {
        return names;
    }
    for (const name of zoneTriggerNames) {
        if (motionNames.includes(name) && name !== excludeName) {
            names.push(name);
        }
    }
    return names;
}

/**
 * Andere aktive Bewegungsmelder derselben Zone (ohne den aktuellen Melder).
 * Warum ohne aktuellen: beim Start des Aus-Timers ist der eigene Melder gerade false geworden.
 *
 * @param {Array<{active?: boolean, name?: string}>} tableTriggerMotion
 * @param {string[]|undefined|null} zoneTriggerNames
 * @param {string} currentTriggerName
 * @returns {string[]}
 */
function getOtherMotionTriggerNames(tableTriggerMotion, zoneTriggerNames, currentTriggerName) {
    return getMotionTriggerNamesInZone(tableTriggerMotion, zoneTriggerNames, currentTriggerName);
}

/**
 * Verknüpften Mimic-Pfad nur nutzen, wenn Sek verknüpft wirklich eine Wartezeit ist.
 * Leer / 0 / NaN: Schalter ist nur Listeintrag, kein Extra-Timer und kein Löschen des Melder-Timers.
 *
 * @param {unknown} linkedDuration
 * @returns {boolean}
 */
function shouldAttachMimicPath(linkedDuration) {
    const n = parseInt(String(linkedDuration), 10);
    return Number.isFinite(n) && n >= 1;
}

/**
 * Sonoff/Tasmota sendet POWER oft minütlich mit demselben Wert (Telemetrie).
 * Das ist kein neuer Tastendruck – Auslöser dürfen darauf nicht nochmal laufen.
 *
 * @param {unknown} previousVal - letzter verarbeiteter Wert, undefined = erster Lauf
 * @param {unknown} newVal
 * @returns {boolean}
 */
function isUnchangedTriggerValue(previousVal, newVal) {
    if (previousVal === undefined) {
        return false;
    }
    return previousVal === newVal;
}

/**
 * skip  = anderer Melder der Zone ist noch true → keinen Aus-Timer starten
 * restart = Zone ist frei von Bewegung → bestehenden Timer ersetzen (nicht parallel)
 *
 * @param {boolean} otherMotionStillTrue
 * @returns {'skip'|'restart'}
 */
function zoneMotionOffTimerAction(otherMotionStillTrue) {
    return otherMotionStillTrue ? 'skip' : 'restart';
}

module.exports = {
    getMotionTriggerNamesInZone,
    getOtherMotionTriggerNames,
    zoneMotionOffTimerAction,
    shouldAttachMimicPath,
    isUnchangedTriggerValue,
};
