import type React from 'react';
import { ConfigGeneric, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';
import NameChecklist from './NameChecklist';
import { namesFrom, type NamedRow } from './configTypes';

type NameSource = 'conditions' | 'otherTriggers';

/**
 * Tabellen-Spalte: statt Freitext-Chips die Namen aus anderen Tabs.
 * In der Zelle ist `data` nur die Zeile — die Listen stehen in `globalData`.
 */
export default class NameSelect extends ConfigGeneric<ConfigGenericProps, ConfigGenericState> {
    protected nameSource: NameSource = 'conditions';

    renderItem(): React.JSX.Element {
        const source = this.nameSource;
        const root = (this.props.globalData || this.props.data) as Record<string, unknown>;
        const options =
            source === 'otherTriggers'
                ? [
                      ...namesFrom(root.tableTriggerDevices as NamedRow[]),
                      ...namesFrom(root.tableTriggerTimes as NamedRow[]),
                  ]
                : namesFrom(root.tableConditions as NamedRow[]);
        const attr = this.props.attr || '';
        const selected = ((this.props.data as Record<string, unknown>)[attr] as string[]) || [];
        return (
            <NameChecklist
                compact
                options={options}
                selected={Array.isArray(selected) ? selected : []}
                onChange={next => void this.onChange(attr, next)}
            />
        );
    }
}
