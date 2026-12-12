'use strict';

/**
 * Antwort auf die Admin-Nachricht `getStateUsages` (js-controller: StateUsagesRequest / StateUsagesAnswer).
 *
 * Warum: Der Admin zeigt im Objektbaum, wo ein Datenpunkt vorkommt, und warnt vor dem Löschen.
 * Er fragt nur Instanzen mit `common.supportedMessages.stateUsages`. Ohne diese Liste gilt
 * z. B. `sonoff.0.Kueche.POWER` als unbenutzt, obwohl es Ziel oder Auslöser in der Config ist.
 *
 * Vorbild: ioBroker.scenes `collectSceneUsages` — ein Eintrag pro Stelle, nicht nur pro ID.
 * SmartControl hat die IDs fest in den Tabellen (nicht erst zur Laufzeit).
 */

const PHRASES = {
    motion: {
        en: 'Motion sensor "%s"',
        de: 'Bewegungsmelder "%s"',
        ru: 'Датчик движения "%s"',
        pt: 'Sensor de movimento "%s"',
        nl: 'Bewegingssensor "%s"',
        fr: 'Détecteur de mouvement "%s"',
        it: 'Sensore di movimento "%s"',
        es: 'Sensor de movimiento "%s"',
        pl: 'Czujnik ruchu "%s"',
        uk: 'Датчик руху "%s"',
        'zh-cn': '运动传感器 "%s"',
    },
    brightness: {
        en: 'Brightness',
        de: 'Helligkeit',
        ru: 'Яркость',
        pt: 'Luminosidade',
        nl: 'Helderheid',
        fr: 'Luminosité',
        it: 'Luminosità',
        es: 'Luminosidad',
        pl: 'Jasność',
        uk: 'Яскравість',
        'zh-cn': '亮度',
    },
    other: {
        en: 'Other trigger "%s"',
        de: 'Anderer Auslöser "%s"',
        ru: 'Другой триггер "%s"',
        pt: 'Outro gatilho "%s"',
        nl: 'Andere trigger "%s"',
        fr: 'Autre déclencheur "%s"',
        it: 'Altro trigger "%s"',
        es: 'Otro disparador "%s"',
        pl: 'Inny wyzwalacz "%s"',
        uk: 'Інший тригер "%s"',
        'zh-cn': '其他触发器 "%s"',
    },
    targetOn: {
        en: 'Target "%s" on',
        de: 'Ziel "%s" ein',
        ru: 'Цель "%s" вкл',
        pt: 'Alvo "%s" ligar',
        nl: 'Doel "%s" aan',
        fr: 'Cible "%s" marche',
        it: 'Target "%s" on',
        es: 'Objetivo "%s" on',
        pl: 'Cel "%s" włącz',
        uk: 'Ціль "%s" увімк',
        'zh-cn': '目标 "%s" 开',
    },
    targetOff: {
        en: 'Target "%s" off',
        de: 'Ziel "%s" aus',
        ru: 'Цель "%s" выкл',
        pt: 'Alvo "%s" desligar',
        nl: 'Doel "%s" uit',
        fr: 'Cible "%s" arrêt',
        it: 'Target "%s" off',
        es: 'Objetivo "%s" off',
        pl: 'Cel "%s" wyłącz',
        uk: 'Ціль "%s" вимк',
        'zh-cn': '目标 "%s" 关',
    },
    condition: {
        en: 'Condition "%s"',
        de: 'Bedingung "%s"',
        ru: 'Условие "%s"',
        pt: 'Condição "%s"',
        nl: 'Voorwaarde "%s"',
        fr: 'Condition "%s"',
        it: 'Condizione "%s"',
        es: 'Condición "%s"',
        pl: 'Warunek "%s"',
        uk: 'Умова "%s"',
        'zh-cn': '条件 "%s"',
    },
    enumTarget: {
        en: 'Enum target "%s"',
        de: 'Enum-Ziel "%s"',
        ru: 'Цель-перечисление "%s"',
        pt: 'Alvo enum "%s"',
        nl: 'Enum-doel "%s"',
        fr: 'Cible enum "%s"',
        it: 'Target enum "%s"',
        es: 'Objetivo enum "%s"',
        pl: 'Cel enum "%s"',
        uk: 'Ціль enum "%s"',
        'zh-cn': '枚举目标 "%s"',
    },
};

/**
 * @param {keyof typeof PHRASES} key
 * @param {string|undefined} lang
 * @param {string} [arg]
 * @returns {string}
 */
function phrase(key, lang, arg) {
    const row = PHRASES[key];
    const text = (lang && row[lang]) || row.en;
    return arg === undefined ? text : text.replace('%s', arg);
}

/**
 * Echte State-ID? Leere Felder und reine Namen (ohne Punkt) zählen nicht.
 *
 * @param {unknown} id
 * @returns {id is string}
 */
function isStateId(id) {
    return typeof id === 'string' && id.includes('.');
}

/**
 * @param {Array} list
 * @param {string} id
 * @param {Array<'read'|'write'|'trigger'>} access
 * @param {string[]} where
 * @param {boolean} active
 * @param {string|undefined} objectId
 */
function pushUsage(list, id, access, where, active, objectId) {
    if (!isStateId(id)) {
        return;
    }
    const usage = { id, access, where };
    if (objectId) {
        usage.objectId = objectId;
    }
    // false nur setzen, wenn die Zeile aus ist — Admin blendet aktive sonst als „an“
    if (!active) {
        usage.active = false;
    }
    list.push(usage);
}

/**
 * @param {object[]|undefined} rows
 * @param {(row: object, active: boolean) => void} visit
 */
function eachRow(rows, visit) {
    if (!Array.isArray(rows)) {
        return;
    }
    for (const row of rows) {
        if (!row || typeof row !== 'object') {
            continue;
        }
        const active = row.active !== false;
        visit(row, active);
    }
}

/**
 * Alle Stellen aus der Instanz-Config, an denen eine fremde ID steht.
 *
 * @param {object|null|undefined} config native/this.config
 * @param {{ lang?: string, objectId?: string }} [options]
 * @returns {StateUsage[]}
 */
function collectStateUsages(config, options) {
    const lang = options && options.lang;
    const objectId = options && options.objectId;
    const usages = [];
    if (!config) {
        return usages;
    }
    const nameOf = row => (typeof row.name === 'string' && row.name ? row.name : '?');

    eachRow(config.tableTriggerMotion, (row, active) => {
        const label = phrase('motion', lang, nameOf(row));
        // Melder: Wert lesen und auf Wechsel reagieren (Blitz + Auge)
        pushUsage(usages, row.stateId, ['read', 'trigger'], [label], active, objectId);
        pushUsage(usages, row.briStateId, ['read'], [label, phrase('brightness', lang)], active, objectId);
    });

    eachRow(config.tableTriggerDevices, (row, active) => {
        pushUsage(usages, row.stateId, ['read', 'trigger'], [phrase('other', lang, nameOf(row))], active, objectId);
    });

    eachRow(config.tableTargetDevices, (row, active) => {
        const name = nameOf(row);
        pushUsage(usages, row.onState, ['write'], [phrase('targetOn', lang, name)], active, objectId);
        pushUsage(usages, row.offState, ['write'], [phrase('targetOff', lang, name)], active, objectId);
    });

    eachRow(config.tableConditions, (row, active) => {
        pushUsage(usages, row.conditionState, ['read'], [phrase('condition', lang, nameOf(row))], active, objectId);
    });

    eachRow(config.tableTargetEnums, (row, active) => {
        pushUsage(usages, row.enumId, ['read'], [phrase('enumTarget', lang, nameOf(row))], active, objectId);
    });

    return usages;
}

/**
 * Nur die angefragten IDs; ohne `ids` die ganze Liste (Admin fragt oft eine ID).
 *
 * @param {Array} usages
 * @param {string[]|undefined} ids
 * @returns {Array}
 */
function filterStateUsages(usages, ids) {
    if (!ids || !ids.length) {
        return usages;
    }
    const wanted = new Set(ids);
    return usages.filter(usage => wanted.has(usage.id));
}

/**
 * @param {object|null|undefined} config
 * @param {{ ids?: string[], lang?: string }|null|undefined} message
 * @param {string} [instanceObjectId] z. B. system.adapter.smartcontrol.0
 * @returns {{ version: 1, usages: Array }}
 */
function buildStateUsagesAnswer(config, message, instanceObjectId) {
    const lang = message && message.lang;
    const usages = collectStateUsages(config, { lang, objectId: instanceObjectId });
    return {
        version: 1,
        usages: filterStateUsages(usages, message && message.ids),
    };
}

module.exports = {
    collectStateUsages,
    filterStateUsages,
    buildStateUsagesAnswer,
};
