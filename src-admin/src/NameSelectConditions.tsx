import NameSelect from './NameSelect';

/** Bedingungsnamen aus tableConditions. */
export default class NameSelectConditions extends NameSelect {
    protected readonly nameSource = 'conditions' as const;
}
