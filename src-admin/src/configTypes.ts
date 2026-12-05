/** Gemeinsame Zeilenformen — dieselben Native-Keys wie in io-package.json. */

export interface NamedRow {
    active?: boolean;
    name?: string;
}

export const NAME_TABLES = [
    'tableTargetDevices',
    'tableTargetEnums',
    'tableTargetURLs',
    'tableConditions',
    'tableTriggerMotion',
    'tableTriggerDevices',
    'tableTriggerTimes',
    'tableZones',
] as const;

export type NameTableId = (typeof NAME_TABLES)[number];

/** Welche Native-Felder TabHost als „dieser Reiter geändert“ zählt. */
export const DIRTY_TAB_WATCH: Record<string, string[]> = {
    _tabDevices: ['tableTargetDevices', 'tableTargetEnums', 'tableTargetURLs'],
    _tabConditions: ['tableConditions'],
    _tabTriggers: ['tableTriggerMotion', 'tableTriggerDevices', 'tableTriggerTimes'],
    _tabZones: ['tableZones'],
    _tabOptions: [
        'motionIgnoreBriIfZoneOn',
        'fixNightNightEnd',
        'triggerStatesAck',
        'limitTriggerInterval',
        'jsonMaxEntries',
        'extendedInfoLog',
        'validateDeactivatedRows',
    ],
};

/** Alle Native-Keys, die Speichern/Prüfen betreffen — für eine schlanke Signatur statt JSON.stringify(ganzes Formular). */
export const NATIVE_WATCH_KEYS = [...new Set(Object.values(DIRTY_TAB_WATCH).flat())];

export function nativeSig(data: Record<string, unknown>): string {
    const picked: Record<string, unknown> = {};
    for (const key of NATIVE_WATCH_KEYS) {
        picked[key] = data[key];
    }
    return JSON.stringify(picked);
}

export interface ExecutionRow {
    active?: boolean;
    start?: string;
    end?: string;
    mon?: boolean;
    tue?: boolean;
    wed?: boolean;
    thu?: boolean;
    fri?: boolean;
    sat?: boolean;
    sun?: boolean;
    additionalConditions?: string[];
    additionalConditionsAll?: boolean;
    never?: string[];
    neverAll?: boolean;
}

export interface ZoneRow extends NamedRow {
    triggers?: string[];
    targets?: string[];
    onAfter?: string | number;
    recheckAfterDelay?: boolean;
    offAfter?: string | number;
    neverOff?: string[];
    neverOffAll?: boolean;
    executeAlways?: boolean;
    executionJson?: string;
    infoText?: string;
    targetsOverwrite?: Record<string, { val?: string; delay?: string | number } | string>;
}

type VerifyMap = Record<string, boolean>;

function verifyStore(): VerifyMap {
    const w = window as Window & { __smartcontrolVerifyOk?: VerifyMap };
    if (!w.__smartcontrolVerifyOk || typeof w.__smartcontrolVerifyOk !== 'object') {
        w.__smartcontrolVerifyOk = {};
    }
    return w.__smartcontrolVerifyOk;
}

/**
 * smartcontrol.0 / smartcontrol.1 — zwei Instanz-Dialoge dürfen sich nicht die Prüfung teilen.
 *
 * @param instanceId
 */
function verifySlot(instanceId?: string): string {
    return instanceId || '_';
}

/**
 * Flag: letzte Prüfung war grün — Save frei, Tab-Kreuze aus.
 *
 * @param ok
 * @param instanceId z. B. smartcontrol.0
 */
export function setVerifyOk(ok: boolean, instanceId?: string): void {
    verifyStore()[verifySlot(instanceId)] = ok;
}

/**
 * @param instanceId z. B. smartcontrol.0
 */
export function isVerifyOk(instanceId?: string): boolean {
    return !!verifyStore()[verifySlot(instanceId)];
}

export function namesFrom(table: NamedRow[] | undefined): string[] {
    return (table || []).map(row => row.name).filter((n): n is string => !!n && n.trim() !== '');
}

export function snapshotNames(data: Record<string, unknown>): Record<NameTableId, string[]> {
    const snap = {} as Record<NameTableId, string[]>;
    for (const tableId of NAME_TABLES) {
        snap[tableId] = namesFrom(data[tableId] as NamedRow[]);
    }
    return snap;
}

/**
 * Nur echte Umbenennung einer Zeile — nicht Zeilen tauschen.
 * Beim Verschieben ändern sich mehrere Indizes; das darf Zonen nicht umschreiben.
 *
 * @param oldList
 * @param newList
 */
export function singleRename(oldList: string[], newList: string[]): { from: string; to: string } | null {
    // Neue Zeilen werden unten angehaengt. Dann ist newList laenger — trotzdem umbenennen,
    // sonst bleibt in der Zone der alte Name und die Auswahl wirkt leer.
    if (newList.length < oldList.length) {
        return null;
    }
    const n = oldList.length;
    const diffs: { from: string; to: string }[] = [];
    for (let i = 0; i < n; i++) {
        if (oldList[i] !== newList[i]) {
            diffs.push({ from: oldList[i], to: newList[i] });
        }
    }
    if (diffs.length !== 1 || !diffs[0].from || !diffs[0].to) {
        return null;
    }
    return diffs[0];
}

function replaceInList(list: string[] | undefined, from: string, to: string): string[] | undefined {
    if (!list) {
        return list;
    }
    return list.map(item => (item === from ? to : item));
}

function renameInExecutionJson(raw: string | undefined, from: string, to: string): string | undefined {
    if (!raw) {
        return raw;
    }
    try {
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) {
            return raw;
        }
        const next = (parsed as ExecutionRow[]).map(row => ({
            ...row,
            additionalConditions: replaceInList(row.additionalConditions, from, to),
            never: replaceInList(row.never, from, to),
        }));
        return JSON.stringify(next);
    } catch {
        return raw;
    }
}

/**
 * Wenn jemand eine Zeile umbenennt, müssen alle Stellen den neuen Namen nutzen.
 * Sonst zeigt die Zone noch „Licht Flur“, das Gerät heißt aber schon „Flurlicht“.
 *
 * @param data
 * @param from
 * @param to
 */
export function applyRename(data: Record<string, unknown>, from: string, to: string): Record<string, unknown> {
    if (!from || from === to) {
        return data;
    }

    const next: Record<string, unknown> = { ...data };

    const motion = [...((data.tableTriggerMotion as NamedRow[] | undefined) || [])] as Array<
        NamedRow & { motionLinkedTrigger?: string[] }
    >;
    next.tableTriggerMotion = motion.map(row => ({
        ...row,
        motionLinkedTrigger: replaceInList(row.motionLinkedTrigger, from, to),
    }));

    const times = [...((data.tableTriggerTimes as NamedRow[] | undefined) || [])] as Array<
        NamedRow & { additionalConditions?: string[]; never?: string[] }
    >;
    next.tableTriggerTimes = times.map(row => ({
        ...row,
        additionalConditions: replaceInList(row.additionalConditions, from, to),
        never: replaceInList(row.never, from, to),
    }));

    const zones = [...((data.tableZones as ZoneRow[] | undefined) || [])];
    next.tableZones = zones.map(zone => {
        const overwrite = { ...(zone.targetsOverwrite || {}) };
        if (Object.prototype.hasOwnProperty.call(overwrite, from)) {
            overwrite[to] = overwrite[from];
            delete overwrite[from];
        }
        return {
            ...zone,
            triggers: replaceInList(zone.triggers, from, to),
            targets: replaceInList(zone.targets, from, to),
            neverOff: replaceInList(zone.neverOff, from, to),
            targetsOverwrite: overwrite,
            executionJson: renameInExecutionJson(zone.executionJson, from, to),
        };
    });

    return next;
}
