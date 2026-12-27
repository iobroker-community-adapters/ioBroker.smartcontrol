'use strict';

/**
 * Return missing intermediate object ids for one adapter object id.
 * Example: smartcontrol.0.targetDevices.Kueche.Deckenlicht
 * -> smartcontrol.0.targetDevices, smartcontrol.0.targetDevices.Kueche
 *
 * @param {string} objectId Full or namespace-relative object id
 * @param {string} namespace Adapter namespace, e.g. smartcontrol.0
 * @returns {string[]} Parent ids from the first level under the instance to the direct parent
 */
function getParentObjectIds(objectId, namespace) {
    if (!objectId || typeof objectId !== 'string' || !namespace || typeof namespace !== 'string') {
        return [];
    }

    if (objectId === namespace) {
        return [];
    }

    const fullId = objectId.startsWith(`${namespace}.`) ? objectId : `${namespace}.${objectId}`;
    if (!fullId.startsWith(`${namespace}.`)) {
        return [];
    }

    const parts = fullId.split('.');
    const parents = [];
    // Skip adapter name and instance number. Stop before the object itself.
    for (let i = 3; i < parts.length; i++) {
        parents.push(parts.slice(0, i).join('.'));
    }
    return parents;
}

module.exports = { getParentObjectIds };
