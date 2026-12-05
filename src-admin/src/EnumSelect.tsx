import type React from 'react';
import { Autocomplete, TextField, Typography } from '@mui/material';
import { ConfigGeneric, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';
import { t } from './widgetI18n';

interface EnumState extends ConfigGenericState {
    names: string[];
    loadError: string;
}

function labelOf(name: ioBroker.StringOrTranslated | undefined, lang: ioBroker.Languages): string {
    if (!name) {
        return '';
    }
    if (typeof name === 'string') {
        return name;
    }
    return name[lang] || name.en || Object.values(name).find(v => typeof v === 'string') || '';
}

/**
 * Live-Enums wie in der alten UI: gespeichert wird der *Anzeigename*
 * (z. B. „Beleuchtung“), nicht die ID enum.functions.xxx — so liest es der Adapter.
 */
export default class EnumSelect extends ConfigGeneric<ConfigGenericProps, EnumState> {
    /** Von Unterklassen gesetzt — nicht als jsonConfig-Schema-Feld. */
    protected enumKind: 'rooms' | 'functions' = 'functions';
    protected enumMultiple = false;

    constructor(props: ConfigGenericProps) {
        super(props);
        this.state = { ...this.state, names: [], loadError: '' };
    }

    async componentDidMount(): Promise<void> {
        await super.componentDidMount();
        await this.load();
    }

    load = async (): Promise<void> => {
        const kind = this.enumKind;
        const lang = ((typeof navigator !== 'undefined' ? navigator.language : 'en') || 'en').substring(
            0,
            2,
        ) as ioBroker.Languages;
        try {
            const enums = await this.props.oContext.socket.getEnums(kind);
            const names = Object.keys(enums || {})
                .map(id => labelOf(enums[id]?.common?.name, lang))
                .filter(n => n)
                .sort((a, b) => a.localeCompare(b));
            this.setState({ names, loadError: '' });
        } catch (err) {
            this.setState({
                names: [],
                loadError: err instanceof Error ? err.message : t('sc_enum_fail'),
            });
        }
    };

    renderItem(): React.JSX.Element {
        const attr = this.props.attr || '';
        const multiple = this.enumMultiple;
        const raw = (this.props.data as Record<string, unknown>)[attr];
        if (this.state.loadError) {
            return (
                <Typography
                    variant="body2"
                    color="error"
                >
                    {this.state.loadError}
                </Typography>
            );
        }
        if (multiple) {
            const value = Array.isArray(raw) ? (raw as string[]) : [];
            return (
                <Autocomplete
                    multiple
                    size="small"
                    options={this.state.names}
                    value={value}
                    onChange={(_, next) => void this.onChange(attr, next)}
                    renderInput={params => (
                        <TextField
                            {...params}
                            placeholder={t('sc_enum_rooms')}
                        />
                    )}
                />
            );
        }
        const value = typeof raw === 'string' ? raw : '';
        return (
            <Autocomplete
                size="small"
                freeSolo
                options={this.state.names}
                inputValue={value}
                onInputChange={(_, next) => void this.onChange(attr, next)}
                renderInput={params => (
                    <TextField
                        {...params}
                        placeholder={t('sc_enum_function')}
                    />
                )}
            />
        );
    }
}
