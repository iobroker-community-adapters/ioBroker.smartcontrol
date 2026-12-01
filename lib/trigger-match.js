'use strict';

const { isNumComparatorMatching } = require('./num-comparator');

/**
 * Prüft, ob der aktuelle Datenpunkt-Wert noch zum Auslöser passt.
 *
 * Warum: Nach „Zone an nach x Sekunden“ muss der Adapter nochmal schauen,
 * z. B. ob das Fenster noch offen ist (#4). Die Regeln sind dieselben wie
 * beim ersten Auslösen in main.js (Vergleichsoperatoren, sonst ==).
 *
 * Zeit-Auslöser haben keinen Live-Datenpunkt → immer true.
 *
 * @param {unknown} currentVal      aktueller State-Wert
 * @param {unknown} configuredVal   Wert aus der Auslöser-Tabelle
 * @param {string} [tableId]        tableTriggerDevices | tableTriggerMotion | tableTriggerTimes
 * @returns {boolean} true wenn der aktuelle Wert noch zum Auslöser passt
 */
function isTriggerStateMatching(currentVal, configuredVal, tableId) {
    if (tableId === 'tableTriggerTimes') {
        return true;
    }

    // Andere Auslöser: `> 20`, `<= -5` usw.
    if (tableId === 'tableTriggerDevices' && typeof configuredVal === 'string') {
        const res = isNumComparatorMatching(currentVal, configuredVal);
        if (res.isComparator) {
            return !!res.result;
        }
    }

    // wie main.js: lockerer Vergleich (!=), damit Zahl 1 und '1' zusammenpassen
    if (configuredVal != undefined && configuredVal != currentVal) {
        return false;
    }
    return true;
}

/**
 * Zone-Option „nach Verzögerung nochmal prüfen“ – nur bei explizit true.
 *
 * Warum: Standard muss wie früher bleiben (Issue-Review #370). Alte Configs
 * haben das Feld nicht → undefined zählt als aus.
 *
 * @param {unknown} zoneOption  Wert der Zone-Spalte recheckAfterDelay
 * @returns {boolean}
 */
function isRecheckAfterDelayEnabled(zoneOption) {
    return zoneOption === true;
}

/**
 * Den aktuellen Auslöser-Datenpunkt nach der Wartezeit nochmal lesen?
 *
 * Warum: BWM und Toggle/Taster sind oft nur kurz true. Nach onAfter wäre
 * der State schon wieder false – dann würde die Zone nie mehr angehen.
 *
 * @param {{ triggerIsMotion?: boolean, triggerIsToggle?: boolean, mimicMotion?: boolean, triggerIsTime?: boolean }} trigger
 * @returns {boolean}
 */
function shouldRecheckTriggerState(trigger) {
    if (!trigger) {
        return false;
    }
    // Impuls: Bewegung, Taster (isToggle), verknüpfter Schalter, Zeit ohne State
    if (trigger.triggerIsMotion || trigger.triggerIsToggle || trigger.mimicMotion || trigger.triggerIsTime) {
        return false;
    }
    return true;
}

module.exports = {
    isTriggerStateMatching,
    isRecheckAfterDelayEnabled,
    shouldRecheckTriggerState,
};
