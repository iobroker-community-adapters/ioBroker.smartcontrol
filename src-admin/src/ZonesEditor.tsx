import type React from 'react';
import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    FormGroup,
    IconButton,
    Stack,
    Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import AddIcon from '@mui/icons-material/Add';
import { ConfigGeneric, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';
import { t } from './widgetI18n';
import HelpMd from './HelpMd';
import NameChecklist from './NameChecklist';
import StickyTextField from './StickyTextField';
import { namesFrom, type ExecutionRow, type NamedRow, type ZoneRow } from './configTypes';

const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

const WEEKDAY_LABEL: Record<(typeof WEEKDAYS)[number], string> = {
    mon: 'sc_day_mon',
    tue: 'sc_day_tue',
    wed: 'sc_day_wed',
    thu: 'sc_day_thu',
    fri: 'sc_day_fri',
    sat: 'sc_day_sat',
    sun: 'sc_day_sun',
};

function parseExecution(raw: string | undefined): ExecutionRow[] {
    if (!raw) {
        return [];
    }
    try {
        const parsed = JSON.parse(raw) as unknown;
        return Array.isArray(parsed) ? (parsed as ExecutionRow[]) : [];
    } catch {
        return [];
    }
}

function emptyExecution(): ExecutionRow {
    return {
        active: true,
        start: '',
        end: '',
        mon: true,
        tue: true,
        wed: true,
        thu: true,
        fri: true,
        sat: true,
        sun: true,
        additionalConditions: [],
        additionalConditionsAll: false,
        never: [],
        neverAll: false,
    };
}

/**
 * Wie die alte Copy-Taste: Name muss eindeutig sein, sonst sperrt verifyConfig.
 *
 * @param base
 * @param existing
 */
function uniqueCopyName(base: string, existing: string[]): string {
    const used = existing.map(n => n.toLowerCase());
    let candidate = `${base}_Copy`;
    let n = 2;
    while (used.includes(candidate.toLowerCase())) {
        candidate = `${base}_Copy${n}`;
        n += 1;
    }
    return candidate;
}

function emptyZone(): ZoneRow {
    return {
        active: true,
        name: '',
        triggers: [],
        targets: [],
        onAfter: '',
        recheckAfterDelay: false,
        offAfter: '',
        neverOff: [],
        neverOffAll: false,
        executeAlways: false,
        executionJson: '[]',
        infoText: '',
        targetsOverwrite: {},
    };
}

type ZonesState = ConfigGenericState & {
    dragFrom?: number | null;
    dropAt?: number | null;
    /** Welche Akkordeons offen sind (Indizes). Nicht den Namen als React-Key nutzen — sonst klappt es bei jedem Buchstaben zu. */
    open?: number[];
};

/**
 * jsonConfig kann ZonesEditor neu erzeugen, wenn tableZones geschrieben wird.
 * Dann wäre this.state.open leer und die Zone klappt zu — deshalb liegt die Liste hier.
 */
const OPEN_BY_INSTANCE = new Map<string, number[]>();

/**
 * Offene Zeilen mitziehen, wenn sich die Reihenfolge ändert.
 *
 * @param open
 * @param from
 * @param to
 */
function shiftOpen(open: number[], from: number, to: number): number[] {
    return open.map(i => {
        if (i === from) {
            return to;
        }
        if (from < to && i > from && i <= to) {
            return i - 1;
        }
        if (to < from && i >= to && i < from) {
            return i + 1;
        }
        return i;
    });
}

export default class ZonesEditor extends ConfigGeneric<ConfigGenericProps, ZonesState> {
    private setZones(zones: ZoneRow[]): void {
        void this.onChange('tableZones', zones);
    }

    private storeKey(): string {
        const { adapterName, instance } = this.props.oContext;
        return `${adapterName}.${instance}`;
    }

    private openList(): number[] {
        return OPEN_BY_INSTANCE.get(this.storeKey()) || this.state.open || [];
    }

    private setOpen(open: number[]): void {
        OPEN_BY_INSTANCE.set(this.storeKey(), open);
        this.setState({ open });
    }

    /**
     * Zone an eine andere Stelle in tableZones schieben (Ziehen oder Pfeile).
     *
     * @param from
     * @param to
     */
    private moveZoneTo(from: number, to: number): void {
        const zones = [...((ConfigGeneric.getValue(this.props.data, 'tableZones') as ZoneRow[]) || [])];
        if (from === to || from < 0 || to < 0 || from >= zones.length || to >= zones.length) {
            return;
        }
        const [row] = zones.splice(from, 1);
        zones.splice(to, 0, row);
        this.setOpen(shiftOpen(this.openList(), from, to));
        this.setZones(zones);
    }

    /**
     * Touch: eine Position per Pfeil. Maus nutzt zusätzlich den Zieh-Griff.
     *
     * @param index
     * @param delta -1 = nach oben, +1 = nach unten
     */
    private moveZone(index: number, delta: number): void {
        this.moveZoneTo(index, index + delta);
    }

    private patchZone(index: number, patch: Partial<ZoneRow>): void {
        const zones = [...((ConfigGeneric.getValue(this.props.data, 'tableZones') as ZoneRow[]) || [])];
        zones[index] = { ...emptyZone(), ...zones[index], ...patch };
        this.setZones(zones);
    }

    renderItem(): React.JSX.Element {
        const data = this.props.data as Record<string, unknown>;
        const zones = ((data.tableZones as ZoneRow[]) || []).map(z => ({ ...emptyZone(), ...z }));
        const triggerNames = [
            ...namesFrom(data.tableTriggerMotion as NamedRow[]),
            ...namesFrom(data.tableTriggerDevices as NamedRow[]),
            ...namesFrom(data.tableTriggerTimes as NamedRow[]),
        ];
        const targetNames = [
            ...namesFrom(data.tableTargetDevices as NamedRow[]),
            ...namesFrom(data.tableTargetEnums as NamedRow[]),
            ...namesFrom(data.tableTargetURLs as NamedRow[]),
        ];
        const conditionNames = namesFrom(data.tableConditions as NamedRow[]);

        return (
            <Stack
                spacing={2}
                sx={{ width: '100%' }}
            >
                <HelpMd
                    {...this.props}
                    attr="_helpZones"
                    schema={{ file: 'table-zones', label: t('sc_help_zones') } as never}
                />
                <HelpMd
                    {...this.props}
                    attr="_helpExecution"
                    schema={{ file: 'table-execution', label: t('sc_help_execution') } as never}
                />
                <HelpMd
                    {...this.props}
                    attr="_helpOverwrite"
                    schema={{ file: 'table-zones_select-targets', label: t('sc_help_overwrite') } as never}
                />
                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                    {t('sc_exec_hint')}
                </Typography>
                {zones.map((zone, index) => {
                    const windows = parseExecution(zone.executionJson);
                    const overwrite = zone.targetsOverwrite || {};
                    const dragFrom = this.state.dragFrom;
                    const dropAt = this.state.dropAt;
                    return (
                        <Accordion
                            key={`zone-row-${index}`}
                            expanded={this.openList().includes(index)}
                            onChange={(_, expanded) => {
                                const cur = this.openList();
                                this.setOpen(expanded ? [...cur, index] : cur.filter(i => i !== index));
                            }}
                            onDragOver={e => {
                                e.preventDefault();
                                if (dropAt !== index) {
                                    this.setState({ dropAt: index });
                                }
                            }}
                            onDrop={e => {
                                e.preventDefault();
                                e.stopPropagation();
                                const from = Number(e.dataTransfer.getData('text/plain'));
                                this.setState({ dragFrom: null, dropAt: null });
                                if (!Number.isNaN(from)) {
                                    this.moveZoneTo(from, index);
                                }
                            }}
                            onDragEnd={() => this.setState({ dragFrom: null, dropAt: null })}
                            sx={{
                                opacity: dragFrom === index ? 0.5 : 1,
                                outline: dropAt === index && dragFrom !== index ? '2px solid' : 'none',
                                outlineColor: 'primary.main',
                            }}
                        >
                            <AccordionSummary
                                component="div"
                                expandIcon={<ExpandMoreIcon />}
                            >
                                <Box
                                    draggable
                                    aria-label={t('sc_zone_drag')}
                                    title={t('sc_zone_drag')}
                                    onClick={e => e.stopPropagation()}
                                    onMouseDown={e => e.stopPropagation()}
                                    onDragStart={e => {
                                        e.stopPropagation();
                                        e.dataTransfer.effectAllowed = 'move';
                                        e.dataTransfer.setData('text/plain', String(index));
                                        this.setState({ dragFrom: index, dropAt: index });
                                    }}
                                    sx={{
                                        display: 'none',
                                        '@media (hover: hover) and (pointer: fine)': {
                                            display: 'inline-flex',
                                        },
                                        alignItems: 'center',
                                        cursor: 'grab',
                                        color: 'text.secondary',
                                        mr: 0.5,
                                    }}
                                >
                                    <DragIndicatorIcon fontSize="small" />
                                </Box>
                                <FormControlLabel
                                    onClick={e => e.stopPropagation()}
                                    onFocus={e => e.stopPropagation()}
                                    control={
                                        <Checkbox
                                            checked={!!zone.active}
                                            onChange={(_, checked) => this.patchZone(index, { active: checked })}
                                        />
                                    }
                                    label=""
                                />
                                <Typography sx={{ flex: 1, alignSelf: 'center' }}>
                                    {zone.name || `${t('sc_zone')} ${index + 1}`}
                                </Typography>
                                <IconButton
                                    size="small"
                                    aria-label={t('sc_zone_up')}
                                    disabled={index === 0}
                                    onClick={e => {
                                        e.stopPropagation();
                                        this.moveZone(index, -1);
                                    }}
                                >
                                    <ArrowUpwardIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    aria-label={t('sc_zone_down')}
                                    disabled={index === zones.length - 1}
                                    onClick={e => {
                                        e.stopPropagation();
                                        this.moveZone(index, 1);
                                    }}
                                >
                                    <ArrowDownwardIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    aria-label={t('sc_copy_zone')}
                                    onClick={e => {
                                        e.stopPropagation();
                                        const copy = JSON.parse(JSON.stringify(zone)) as ZoneRow;
                                        copy.name = uniqueCopyName(
                                            zone.name || t('sc_zone'),
                                            zones.map(z => z.name || ''),
                                        );
                                        const next = [...zones];
                                        next.splice(index + 1, 0, copy);
                                        const at = index + 1;
                                        this.setOpen([...this.openList().map(i => (i >= at ? i + 1 : i)), at]);
                                        this.setZones(next);
                                    }}
                                >
                                    <ContentCopyIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    aria-label={t('sc_delete_zone')}
                                    onClick={e => {
                                        e.stopPropagation();
                                        this.setOpen(
                                            this.openList()
                                                .filter(i => i !== index)
                                                .map(i => (i > index ? i - 1 : i)),
                                        );
                                        this.setZones(zones.filter((_, i) => i !== index));
                                    }}
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </AccordionSummary>
                            <AccordionDetails
                                onClick={e => e.stopPropagation()}
                                onMouseDown={e => e.stopPropagation()}
                                onKeyDown={e => e.stopPropagation()}
                            >
                                <Stack spacing={2}>
                                    <StickyTextField
                                        label={t('sc_name')}
                                        value={zone.name || ''}
                                        onCommit={name => this.patchZone(index, { name })}
                                        fullWidth
                                    />
                                    <Box>
                                        <Typography variant="subtitle2">{t('sc_triggers')}</Typography>
                                        <NameChecklist
                                            options={triggerNames}
                                            selected={zone.triggers || []}
                                            onChange={triggers => this.patchZone(index, { triggers })}
                                        />
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle2">{t('sc_targets')}</Typography>
                                        <NameChecklist
                                            options={targetNames}
                                            selected={zone.targets || []}
                                            onChange={targets => this.patchZone(index, { targets })}
                                        />
                                    </Box>
                                    {(zone.targets || []).length > 0 && (
                                        <Box>
                                            <Typography variant="subtitle2">{t('sc_overwrite')}</Typography>
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                component="p"
                                                sx={{ mb: 1, whiteSpace: 'normal' }}
                                            >
                                                {t('sc_overwrite_hint')}
                                            </Typography>
                                            {(zone.targets || []).map(targetName => {
                                                const raw = overwrite[targetName];
                                                const obj =
                                                    raw && typeof raw === 'object'
                                                        ? raw
                                                        : { val: typeof raw === 'string' ? raw : '', delay: '' };
                                                return (
                                                    <Stack
                                                        key={targetName}
                                                        direction={{ xs: 'column', sm: 'row' }}
                                                        spacing={1}
                                                        sx={{ alignItems: { sm: 'center' }, mb: 1, flexWrap: 'wrap' }}
                                                    >
                                                        <Typography sx={{ minWidth: 160 }}>{targetName}</Typography>
                                                        <StickyTextField
                                                            size="small"
                                                            label={t('sc_overwrite_val')}
                                                            value={String(obj.val || '')}
                                                            onCommit={val => {
                                                                const next = { ...overwrite };
                                                                const delay = obj.delay ?? '';
                                                                if (!val && (delay === '' || delay == null)) {
                                                                    delete next[targetName];
                                                                } else {
                                                                    next[targetName] = { ...obj, val };
                                                                }
                                                                this.patchZone(index, { targetsOverwrite: next });
                                                            }}
                                                        />
                                                        <StickyTextField
                                                            size="small"
                                                            type="number"
                                                            label={t('sc_overwrite_delay')}
                                                            value={String(obj.delay ?? '')}
                                                            onCommit={delay => {
                                                                const next = { ...overwrite };
                                                                const val = obj.val || '';
                                                                if (!val && (delay === '' || delay == null)) {
                                                                    delete next[targetName];
                                                                } else {
                                                                    next[targetName] = { ...obj, delay };
                                                                }
                                                                this.patchZone(index, { targetsOverwrite: next });
                                                            }}
                                                        />
                                                    </Stack>
                                                );
                                            })}
                                        </Box>
                                    )}
                                    <Box>
                                        <Typography variant="subtitle2">{t('sc_zone_delays')}</Typography>
                                        <Stack
                                            direction="row"
                                            spacing={2}
                                        >
                                            <StickyTextField
                                                type="number"
                                                label={t('sc_onAfter')}
                                                value={String(zone.onAfter ?? '')}
                                                onCommit={onAfter => this.patchZone(index, { onAfter })}
                                            />
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={zone.recheckAfterDelay === true}
                                                        onChange={(_, checked) =>
                                                            this.patchZone(index, { recheckAfterDelay: checked })
                                                        }
                                                    />
                                                }
                                                label={t('sc_recheck')}
                                            />
                                            <StickyTextField
                                                type="number"
                                                label={t('sc_offAfter')}
                                                value={String(zone.offAfter ?? '')}
                                                onCommit={offAfter => this.patchZone(index, { offAfter })}
                                            />
                                        </Stack>
                                    </Box>
                                    <Box>
                                        <Typography variant="subtitle2">{t('sc_neverOff')}</Typography>
                                        <NameChecklist
                                            options={conditionNames}
                                            selected={zone.neverOff || []}
                                            onChange={neverOff => this.patchZone(index, { neverOff })}
                                        />
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={!!zone.neverOffAll}
                                                    onChange={(_, checked) =>
                                                        this.patchZone(index, { neverOffAll: checked })
                                                    }
                                                />
                                            }
                                            label={t('sc_allMustMatch')}
                                        />
                                    </Box>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={!!zone.executeAlways}
                                                onChange={(_, checked) =>
                                                    this.patchZone(index, { executeAlways: checked })
                                                }
                                            />
                                        }
                                        label={t('sc_executeAlways')}
                                    />
                                    {!zone.executeAlways && (
                                        <Box>
                                            <Typography variant="subtitle2">{t('sc_execution')}</Typography>
                                            {windows.map((win, wIndex) => (
                                                <Stack
                                                    key={wIndex}
                                                    spacing={1}
                                                    sx={{ border: 1, borderColor: 'divider', p: 1, mb: 1 }}
                                                >
                                                    <Stack
                                                        direction="row"
                                                        spacing={1}
                                                    >
                                                        <FormControlLabel
                                                            control={
                                                                <Checkbox
                                                                    checked={win.active !== false}
                                                                    onChange={(_, checked) => {
                                                                        const next = [...windows];
                                                                        next[wIndex] = { ...win, active: checked };
                                                                        this.patchZone(index, {
                                                                            executionJson: JSON.stringify(next),
                                                                        });
                                                                    }}
                                                                />
                                                            }
                                                            label={t('sc_active')}
                                                        />
                                                        <StickyTextField
                                                            size="small"
                                                            label={t('sc_start')}
                                                            value={win.start || ''}
                                                            onCommit={start => {
                                                                const next = [...windows];
                                                                next[wIndex] = { ...win, start };
                                                                this.patchZone(index, {
                                                                    executionJson: JSON.stringify(next),
                                                                });
                                                            }}
                                                        />
                                                        <StickyTextField
                                                            size="small"
                                                            label={t('sc_end')}
                                                            value={win.end || ''}
                                                            onCommit={end => {
                                                                const next = [...windows];
                                                                next[wIndex] = { ...win, end };
                                                                this.patchZone(index, {
                                                                    executionJson: JSON.stringify(next),
                                                                });
                                                            }}
                                                        />
                                                        <IconButton
                                                            onClick={() => {
                                                                this.patchZone(index, {
                                                                    executionJson: JSON.stringify(
                                                                        windows.filter((_, i) => i !== wIndex),
                                                                    ),
                                                                });
                                                            }}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </Stack>
                                                    <FormGroup row>
                                                        {WEEKDAYS.map(day => (
                                                            <FormControlLabel
                                                                key={day}
                                                                control={
                                                                    <Checkbox
                                                                        size="small"
                                                                        checked={win[day] !== false}
                                                                        onChange={(_, checked) => {
                                                                            const next = [...windows];
                                                                            next[wIndex] = { ...win, [day]: checked };
                                                                            this.patchZone(index, {
                                                                                executionJson: JSON.stringify(next),
                                                                            });
                                                                        }}
                                                                    />
                                                                }
                                                                label={t(WEEKDAY_LABEL[day])}
                                                            />
                                                        ))}
                                                    </FormGroup>
                                                    <Typography variant="caption">
                                                        {t('sc_additional_conditions')}
                                                    </Typography>
                                                    <NameChecklist
                                                        options={conditionNames}
                                                        selected={win.additionalConditions || []}
                                                        onChange={additionalConditions => {
                                                            const next = [...windows];
                                                            next[wIndex] = { ...win, additionalConditions };
                                                            this.patchZone(index, {
                                                                executionJson: JSON.stringify(next),
                                                            });
                                                        }}
                                                    />
                                                    <FormControlLabel
                                                        control={
                                                            <Checkbox
                                                                size="small"
                                                                checked={!!win.additionalConditionsAll}
                                                                onChange={(_, checked) => {
                                                                    const next = [...windows];
                                                                    next[wIndex] = {
                                                                        ...win,
                                                                        additionalConditionsAll: checked,
                                                                    };
                                                                    this.patchZone(index, {
                                                                        executionJson: JSON.stringify(next),
                                                                    });
                                                                }}
                                                            />
                                                        }
                                                        label={t('sc_allMustMatch')}
                                                    />
                                                    <Typography variant="caption">{t('sc_never_on')}</Typography>
                                                    <NameChecklist
                                                        options={conditionNames}
                                                        selected={win.never || []}
                                                        onChange={never => {
                                                            const next = [...windows];
                                                            next[wIndex] = { ...win, never };
                                                            this.patchZone(index, {
                                                                executionJson: JSON.stringify(next),
                                                            });
                                                        }}
                                                    />
                                                    <FormControlLabel
                                                        control={
                                                            <Checkbox
                                                                size="small"
                                                                checked={!!win.neverAll}
                                                                onChange={(_, checked) => {
                                                                    const next = [...windows];
                                                                    next[wIndex] = { ...win, neverAll: checked };
                                                                    this.patchZone(index, {
                                                                        executionJson: JSON.stringify(next),
                                                                    });
                                                                }}
                                                            />
                                                        }
                                                        label={t('sc_allMustMatch')}
                                                    />
                                                </Stack>
                                            ))}
                                            <Button
                                                startIcon={<AddIcon />}
                                                onClick={() =>
                                                    this.patchZone(index, {
                                                        executionJson: JSON.stringify([...windows, emptyExecution()]),
                                                    })
                                                }
                                            >
                                                {t('sc_add_window')}
                                            </Button>
                                        </Box>
                                    )}
                                    <StickyTextField
                                        label={t('sc_infoText')}
                                        value={zone.infoText || ''}
                                        onCommit={infoText => this.patchZone(index, { infoText })}
                                        fullWidth
                                        multiline
                                    />
                                </Stack>
                            </AccordionDetails>
                        </Accordion>
                    );
                })}
                <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => {
                        const at = zones.length;
                        this.setOpen([...this.openList(), at]);
                        this.setZones([...zones, emptyZone()]);
                    }}
                >
                    {t('sc_add_zone')}
                </Button>
            </Stack>
        );
    }
}
