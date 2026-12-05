import EnumSelect from './EnumSelect';

/** Raum-Enum (Mehrfachauswahl). */
export default class EnumSelectRooms extends EnumSelect {
    protected readonly enumKind = 'rooms' as const;
    protected readonly enumMultiple = true;
}
