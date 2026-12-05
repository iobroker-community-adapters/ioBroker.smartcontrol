import EnumSelect from './EnumSelect';

/** Funktions-Enum (ein Wert) — jsonConfig erlaubt keine extra Schema-Keys. */
export default class EnumSelectFunctions extends EnumSelect {
    protected readonly enumKind = 'functions' as const;
    protected readonly enumMultiple = false;
}
