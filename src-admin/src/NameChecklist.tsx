import type React from 'react';
import { useEffect } from 'react';
import { Autocomplete, Checkbox, TextField, Typography } from '@mui/material';
import { t } from './widgetI18n';

/**
 * FancyTree-Parität: `Andere.Flur.Licht` → Ordner `Andere.Flur`, Blatt `Licht`.
 *
 * @param name
 */
function folderOf(name: string): string {
    const i = name.lastIndexOf('.');
    return i === -1 ? '' : name.slice(0, i);
}

function leafOf(name: string): string {
    const i = name.lastIndexOf('.');
    return i === -1 ? name : name.slice(i + 1);
}

/**
 * Mehrfachauswahl aus festen Namen (Auslöser, Ziele, Bedingungen).
 * Warum Autocomplete: in einer Tabellen-Zelle passen keine langen Checkbox-Listen.
 * groupBy: Punkt im Namen wird zum Ordner, gespeichert bleibt der volle Name.
 *
 * @param props
 * @param props.options
 * @param props.selected
 * @param props.onChange
 * @param props.label
 * @param props.compact
 */
export default function NameChecklist(props: {
    options: string[];
    selected: string[];
    onChange: (next: string[]) => void;
    label?: string;
    compact?: boolean;
}): React.JSX.Element {
    const { options, selected, onChange, label, compact } = props;
    if (!options.length && !selected.length) {
        return (
            <Typography
                variant="body2"
                color="text.secondary"
            >
                {t('sc_no_names')}
            </Typography>
        );
    }
    // Nach Umbenennen ist der alte Name nicht mehr in options — Chip sonst weg.
    const shownOptions = [...options];
    selected.forEach(name => {
        if (name && !shownOptions.includes(name) && !shownOptions.some(o => o.toLowerCase() === name.toLowerCase())) {
            shownOptions.push(name);
        }
    });
    const known = selected
        .map(name => {
            if (shownOptions.includes(name)) {
                return name;
            }
            return shownOptions.find(o => o.toLowerCase() === name.toLowerCase()) || name;
        })
        .filter((name): name is string => !!name);
    // groupBy braucht sortierte Optionen, sonst vertauscht MUI die Haken.
    shownOptions.sort((a, b) => {
        const fa = folderOf(a);
        const fb = folderOf(b);
        if (fa !== fb) {
            return fa.localeCompare(fb, 'de');
        }
        return leafOf(a).localeCompare(leafOf(b), 'de');
    });
    useEffect(() => {
        if (known.length === selected.length && known.some((n, i) => n !== selected[i])) {
            onChange(known);
        }
    }, [known.join('\0'), selected.join('\0')]);
    return (
        <Autocomplete
            multiple
            size="small"
            options={shownOptions}
            value={known}
            disableCloseOnSelect
            isOptionEqualToValue={(a, b) => a === b}
            groupBy={option => folderOf(option)}
            onChange={(_, next) => onChange(next)}
            renderOption={(optionProps, option) => {
                const { key, ...rest } = optionProps;
                return (
                    <li
                        key={key}
                        {...rest}
                    >
                        <Checkbox
                            size="small"
                            checked={known.includes(option)}
                            sx={{ mr: 1 }}
                        />
                        {leafOf(option)}
                    </li>
                );
            }}
            renderInput={params => (
                <TextField
                    {...params}
                    label={label}
                    placeholder={compact ? undefined : t('sc_pick_names')}
                />
            )}
        />
    );
}
