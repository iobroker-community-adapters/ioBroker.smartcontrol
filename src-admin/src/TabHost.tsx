import type React from 'react';
import { Box, Tab, Tabs } from '@mui/material';
import { Error as ErrorIcon } from '@mui/icons-material';
import { ConfigGeneric, ConfigPanel, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';
import VerifyBar from './VerifyBar';
import { t } from './widgetI18n';
import { DIRTY_TAB_WATCH, isVerifyOk } from './configTypes';

function same(a: unknown, b: unknown): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
}

function instanceId(ctx: { adapterName: string; instance: number | string }): string {
    return `${ctx.adapterName}.${ctx.instance}`;
}

function isTabChanged(
    tab: string,
    data: Record<string, unknown>,
    original: Record<string, unknown>,
    inst: string,
): boolean {
    // Nach erfolgreicher Prüfung keine Kreuze — sonst wirkt „nur prüfen“ wie überall geändert.
    if (isVerifyOk(inst)) {
        return false;
    }
    const keys = DIRTY_TAB_WATCH[tab];
    if (!keys) {
        return false;
    }
    return keys.some(key => !same(data[key], original[key]));
}

interface TabHostState extends ConfigGenericState {
    tab: string;
}

/** jsonConfig-Custom: Tab-Panels in schema.custom.items (items direkt am Custom ist Schema-verboten). */
type TabSchema = { type?: string; label?: ioBroker.StringOrTranslated; items?: Record<string, unknown> };

function schemaItems(schema: unknown): Record<string, TabSchema> {
    const s = schema as { custom?: { items?: Record<string, TabSchema> }; items?: Record<string, TabSchema> };
    const items = s.custom?.items || s.items;
    return items && typeof items === 'object' ? items : {};
}

function dialogStorage(win: Window): Storage {
    const w = win as Window & { _localStorage?: Storage };
    return w._localStorage || win.localStorage;
}

/**
 * Eigene Tab-Leiste statt jsonConfig-type:tabs.
 * Warum: ConfigTabs setzt das rote Kreuz immer am gerade offenen Tab (onTabError).
 * Hier kommt das Kreuz nur, wenn sich die Native-Felder dieses Tabs gegenüber
 * originalData geändert haben — unabhängig davon, welchen Tab man anklickt.
 */
export default class TabHost extends ConfigGeneric<ConfigGenericProps, TabHostState> {
    constructor(props: ConfigGenericProps) {
        super(props);
        const items = schemaItems(props.schema);
        const names = Object.keys(items);
        const dialogName = (props as ConfigGenericProps & { dialogName?: string }).dialogName;
        const stored = dialogStorage(window).getItem(`${dialogName || 'App'}.${props.oContext.adapterName}`) || '';
        const tab = names.includes(stored) ? stored : names[0] || '';
        this.state = { ...this.state, tab };
    }

    private setTab = (_e: React.SyntheticEvent, tab: string): void => {
        const dialogName = (this.props as ConfigGenericProps & { dialogName?: string }).dialogName;
        dialogStorage(window).setItem(`${dialogName || 'App'}.${this.props.oContext.adapterName}`, tab);
        this.setState({ tab });
    };

    renderItem(): React.JSX.Element | null {
        const items = schemaItems(this.props.schema);
        const names = Object.keys(items);
        if (!names.length) {
            return null;
        }
        const tab = names.includes(this.state.tab) ? this.state.tab : names[0];
        const data = this.props.data as Record<string, unknown>;
        const original = (this.props.originalData || {}) as Record<string, unknown>;
        const inst = instanceId(this.props.oContext);
        const activeSchema = items[tab];

        return (
            <Box
                sx={{
                    width: '100%',
                    // Feste Höhe: Prüfen+Tabs bleiben sichtbar, nur die Tabelle scrollt.
                    height: 'calc(100vh - 235px)',
                    maxHeight: 'calc(100vh - 235px)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                <Box sx={{ flexShrink: 0, bgcolor: 'background.paper', zIndex: 2 }}>
                    <VerifyBar
                        {...this.props}
                        attr="_verify"
                    />
                    <Tabs
                        variant="scrollable"
                        scrollButtons="auto"
                        value={tab}
                        onChange={this.setTab}
                    >
                        {names.map(name => {
                            const dirty = isTabChanged(name, data, original, inst);
                            const label = dirty ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    {this.getText(items[name].label || name)}
                                    <ErrorIcon
                                        sx={{ fontSize: 16, color: 'error.main' }}
                                        titleAccess={t('sc_tab_changed')}
                                    />
                                </Box>
                            ) : (
                                this.getText(items[name].label || name)
                            );
                            return (
                                <Tab
                                    key={name}
                                    value={name}
                                    label={label}
                                    wrapped
                                />
                            );
                        })}
                    </Tabs>
                </Box>
                {activeSchema ? (
                    <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', pt: 1 }}>
                        <ConfigPanel
                            {...this.props}
                            key={tab}
                            attr={tab}
                            index={1001}
                            isParentTab={false}
                            schema={activeSchema as never}
                        />
                    </Box>
                ) : null}
            </Box>
        );
    }
}
