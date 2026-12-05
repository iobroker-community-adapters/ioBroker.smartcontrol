import NameSelect from './NameSelect';

/** Namen anderer Auslöser (Geräte + Zeit). */
export default class NameSelectOtherTriggers extends NameSelect {
    protected readonly nameSource = 'otherTriggers' as const;
}
