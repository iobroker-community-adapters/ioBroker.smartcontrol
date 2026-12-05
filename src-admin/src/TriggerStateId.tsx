import type React from 'react';
import { Button, Typography } from '@mui/material';
import { DialogSelectID } from '@iobroker/gui-components';
import { ConfigGeneric, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';
import StickyTextField from './StickyTextField';
import { t } from './widgetI18n';

interface TriggerStateIdState extends ConfigGenericState {
    showSelectId: boolean;
}

/**
 * Objekt-ID → letzter Teil, z. B. smartcontrol.0.Test.trigger.RelaxPersonSitting → RelaxPersonSitting
 *
 * @param value
 * @param adapterName
 * @param instance
 */
function toUserStateShortName(value: string, adapterName: string, instance: number | string): string {
    const trimmed = value.trim();
    if (!trimmed) {
        return '';
    }
    const prefix = `${adapterName}.${instance}.userstates.`;
    let name = trimmed.startsWith(prefix) ? trimmed.slice(prefix.length) : trimmed;
    if (name.includes('.')) {
        name = name.split('.').pop() || '';
    }
    return name;
}

/**
 * State-Spalte bei „Andere Auslöser“.
 * Warum zwei Modi: SC-Userstate ist kein existierender Datenpunkt, sondern nur ein Kurzname
 * unter smartcontrol.x.userstates. — der Adapter legt den State nach dem Speichern an.
 * Ohne Haken bleibt der normale Objekt-Picker (wie jsonConfig objectId).
 */
export default class TriggerStateId extends ConfigGeneric<ConfigGenericProps, TriggerStateIdState> {
    /** Verhindert eine Endlosschleife beim Kürzen/Wiederherstellen. */
    private shrinking = false;
    /** Voller State-Pfad, bevor SC-Userstate angehakt wurde — beim Abhaken zurück. */
    private previousObjectId = '';
    private wasUserState: boolean | null = null;

    constructor(props: ConfigGenericProps) {
        super(props);
        this.state = { ...this.state, showSelectId: false };
    }

    componentDidUpdate(): void {
        if (this.shrinking) {
            this.shrinking = false;
            return;
        }
        const row = this.props.data as Record<string, unknown>;
        const userState = !!row.userState;
        const attr = this.props.attr || 'stateId';
        const raw = row[attr];
        const value = typeof raw === 'string' ? raw : '';
        const { adapterName, instance } = this.props.oContext;

        if (this.wasUserState === null) {
            this.wasUserState = userState;
        }

        // Haken gerade gesetzt: vollen Pfad merken, nur den Kurznamen behalten
        if (userState && !this.wasUserState) {
            this.wasUserState = true;
            if (value.includes('.')) {
                this.previousObjectId = value;
            }
            const short = toUserStateShortName(value, adapterName, instance);
            if (short !== value) {
                this.shrinking = true;
                void this.onChange(attr, short);
            }
            return;
        }

        // Haken gerade weg: gemerkten Objekt-Pfad wieder einsetzen
        if (!userState && this.wasUserState) {
            this.wasUserState = false;
            if (this.previousObjectId && this.previousObjectId !== value) {
                this.shrinking = true;
                void this.onChange(attr, this.previousObjectId);
            }
            return;
        }

        this.wasUserState = userState;
        if (!userState) {
            return;
        }
        const short = toUserStateShortName(value, adapterName, instance);
        if (short !== value) {
            if (value.includes('.')) {
                this.previousObjectId = value;
            }
            this.shrinking = true;
            void this.onChange(attr, short);
        }
    }

    renderItem(): React.JSX.Element {
        const row = this.props.data as Record<string, unknown>;
        const attr = this.props.attr || 'stateId';
        const raw = row[attr];
        const value = typeof raw === 'string' ? raw : '';
        const { adapterName, instance, socket, theme, themeType, imagePrefix } = this.props.oContext;
        const prefix = `${adapterName}.${instance}.userstates.`;

        if (row.userState) {
            const short = toUserStateShortName(value, adapterName, instance);
            return (
                <div>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', lineHeight: 1.2 }}
                    >
                        {t('sc_userstate_under')} {prefix}
                        {t('sc_userstate_auto')}
                    </Typography>
                    <StickyTextField
                        variant="standard"
                        fullWidth
                        size="small"
                        value={short}
                        placeholder={t('sc_userstate_placeholder')}
                        helperText={t('sc_userstate_short')}
                        onCommit={next => void this.onChange(attr, next)}
                    />
                </div>
            );
        }

        return (
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <StickyTextField
                    variant="standard"
                    fullWidth
                    size="small"
                    value={value}
                    onCommit={next => void this.onChange(attr, next)}
                />
                <Button
                    color="inherit"
                    size="small"
                    variant="outlined"
                    sx={{ ml: 0.5, minWidth: 40, maxHeight: 32 }}
                    onClick={() => this.setState({ showSelectId: true })}
                >
                    ...
                </Button>
                {this.state.showSelectId ? (
                    <DialogSelectID
                        imagePrefix={imagePrefix ?? '../..'}
                        dialogName={`admin.${adapterName}`}
                        themeType={themeType}
                        theme={theme}
                        types={['state']}
                        socket={socket}
                        selected={value}
                        onClose={() => this.setState({ showSelectId: false })}
                        onOk={selected => {
                            const val = Array.isArray(selected) ? selected[0] : selected;
                            this.setState({ showSelectId: false }, () => void this.onChange(attr, val || ''));
                        }}
                    />
                ) : null}
            </div>
        );
    }
}
