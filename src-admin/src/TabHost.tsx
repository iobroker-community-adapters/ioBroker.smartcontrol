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
    /** Gemessene Höhe in px; null = noch nicht gemessen (dann FALLBACK_HEIGHT). */
    height: number | null;
}

/** Nur bis zur ersten Messung oder wenn kein scrollender Vorfahre gefunden wird. */
const FALLBACK_HEIGHT = 'calc(100vh - 235px)';
/** Kleiner wird es nicht; dann scrollt eben die ganze Seite. */
const MIN_HEIGHT = 300;

/**
 * Nächster Vorfahre, der selbst scrollt: der Inhaltsbereich der Admin-Konfigurationsseite.
 *
 * @param el - Wurzel-Element der Tab-Leiste
 */
function findScrollParent(el: HTMLElement): HTMLElement | null {
    const view = el.ownerDocument.defaultView || window;
    let node = el.parentElement;
    while (node && node !== el.ownerDocument.body) {
        const overflowY = view.getComputedStyle(node).overflowY;
        if (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') {
            return node;
        }
        node = node.parentElement;
    }
    return null;
}

/**
 * Abstände unter dem Element bis zum Rand des scrollenden Bereichs (Paddings der Panels).
 *
 * @param el - Wurzel-Element der Tab-Leiste
 * @param scroller - scrollender Vorfahre aus findScrollParent()
 */
function spaceBelow(el: HTMLElement, scroller: HTMLElement): number {
    const view = el.ownerDocument.defaultView || window;
    let space = 0;
    for (let node: HTMLElement | null = el; node && node !== scroller; node = node.parentElement) {
        const cs = view.getComputedStyle(node);
        space += parseFloat(cs.marginBottom) || 0;
        if (node !== el) {
            space += (parseFloat(cs.paddingBottom) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
        }
    }
    return space + (parseFloat(view.getComputedStyle(scroller).paddingBottom) || 0);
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
    private rootEl: HTMLDivElement | null = null;
    private scroller: HTMLElement | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private frame = 0;

    constructor(props: ConfigGenericProps) {
        super(props);
        const items = schemaItems(props.schema);
        const names = Object.keys(items);
        const dialogName = (props as ConfigGenericProps & { dialogName?: string }).dialogName;
        const stored = dialogStorage(window).getItem(`${dialogName || 'App'}.${props.oContext.adapterName}`) || '';
        const tab = names.includes(stored) ? stored : names[0] || '';
        this.state = { ...this.state, tab, height: null };
    }

    componentWillUnmount(): void {
        this.stopMeasuring();
        super.componentWillUnmount();
    }

    /**
     * Callback-Ref statt createRef + componentDidMount: ConfigGeneric rendert beim Mounten noch null
     * (calculatedValues kommen erst asynchron), das Element entsteht also erst später.
     *
     * @param node - Wurzel-Element der Tab-Leiste, null beim Entfernen
     */
    private setRootEl = (node: HTMLDivElement | null): void => {
        if (node === this.rootEl) {
            return;
        }
        this.stopMeasuring();
        this.rootEl = node;
        if (node) {
            this.startMeasuring(node);
        }
    };

    /**
     * Höhe messen statt schätzen: Admin-Versionen und Ansichten (Seite, Dialog) haben
     * unterschiedlich viel Rahmen über und unter der Konfiguration.
     *
     * @param el - Wurzel-Element der Tab-Leiste
     */
    private startMeasuring(el: HTMLDivElement): void {
        this.scroller = findScrollParent(el);
        if (!this.scroller) {
            return;
        }
        if (typeof ResizeObserver !== 'undefined') {
            this.resizeObserver = new ResizeObserver(this.scheduleMeasure);
            this.resizeObserver.observe(this.scroller);
        }
        window.addEventListener('resize', this.scheduleMeasure);
        this.scheduleMeasure();
    }

    private stopMeasuring(): void {
        this.resizeObserver?.disconnect();
        this.resizeObserver = null;
        window.removeEventListener('resize', this.scheduleMeasure);
        if (this.frame) {
            cancelAnimationFrame(this.frame);
            this.frame = 0;
        }
        this.scroller = null;
    }

    private scheduleMeasure = (): void => {
        if (!this.frame) {
            this.frame = requestAnimationFrame(this.measure);
        }
    };

    /** Höhe = sichtbare Höhe des scrollenden Bereichs ab unserer Oberkante, minus Paddings darunter. */
    private measure = (): void => {
        this.frame = 0;
        const el = this.rootEl;
        const scroller = this.scroller;
        if (!el || !scroller) {
            return;
        }
        const top =
            el.getBoundingClientRect().top -
            scroller.getBoundingClientRect().top -
            scroller.clientTop +
            scroller.scrollTop;
        // 1 px Reserve gegen Rundung, sonst erscheint ein zweiter Scrollbalken.
        const height = Math.max(MIN_HEIGHT, Math.floor(scroller.clientHeight - top - spaceBelow(el, scroller)) - 1);
        if (height !== this.state.height) {
            this.setState({ height });
        }
    };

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
        const height = this.state.height !== null ? `${this.state.height}px` : FALLBACK_HEIGHT;

        return (
            <Box
                ref={this.setRootEl}
                sx={{
                    width: '100%',
                    // Feste Höhe: Prüfen+Tabs bleiben sichtbar, nur die Tabelle scrollt.
                    // Gemessen in measure(), damit der Bereich bis zur Speichern-Leiste reicht.
                    height,
                    maxHeight: height,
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
