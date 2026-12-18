'use strict';

/**
 * Wert aus einer Konfigurations-Zeile für den Spiegel-State unter options.* umwandeln.
 *
 * Warum: typeof null === 'object', dadurch landete ein leeres briThreshold/duration
 * über JSON.stringify als String "null" in einem number-State (#397).
 * Leere Zahl -> null, ungültige Zahl -> null, sonstiges leeres Feld -> nicht schreiben.
 *
 * @param {string} statePath like 'smartcontrol.0.options.TriggerMotion.Hallway.briThreshold'
 * @param {unknown} raw value from the config row
 * @returns {{skip: boolean, val?: any}}
 */
function getOptionStateValue(statePath, raw) {
    if (statePath.endsWith('briThreshold') || statePath.endsWith('duration')) {
        if (raw == null || String(raw).trim() === '') {
            return { skip: false, val: null };
        }
        const val = parseInt(String(raw), 10);
        return { skip: false, val: Number.isNaN(val) ? null : val };
    }
    if (raw == null) {
        return { skip: true };
    }
    if (typeof raw == 'object') {
        return { skip: false, val: JSON.stringify(raw) };
    }
    return { skip: false, val: raw };
}

module.exports = {
    getOptionStateValue,
};
