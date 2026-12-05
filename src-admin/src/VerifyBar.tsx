import type React from 'react';
import { Alert, Button, Stack } from '@mui/material';
import { ConfigGeneric, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';
import { t } from './widgetI18n';
import {
    applyRename,
    isVerifyOk,
    nativeSig,
    setVerifyOk,
    singleRename,
    snapshotNames,
    type NameTableId,
} from './configTypes';

function instanceId(ctx: { adapterName: string; instance: number | string }): string {
    return `${ctx.adapterName}.${ctx.instance}`;
}

interface VerifyState extends ConfigGenericState {
    busy: boolean;
    issues: string[];
    passed: boolean | null;
    error: string;
}

/**
 * Zwei Jobs in einer Komponente, damit sie auf jedem Tab laufen kann:
 * 1) Namen umbenennen → Referenzen in Zonen/Bedingungen nachziehen
 * 2) Speichern sperren, bis verifyConfig grün ist (Save-Button wird bei onError deaktiviert)
 */
export default class VerifyBar extends ConfigGeneric<ConfigGenericProps, VerifyState> {
    private names = snapshotNames({});
    private dataSig = '';
    private renameBusy = false;

    constructor(props: ConfigGenericProps) {
        super(props);
        this.state = { ...this.state, busy: false, issues: [], passed: null, error: '' };
    }

    async componentDidMount(): Promise<void> {
        await super.componentDidMount();
        this.names = snapshotNames(this.props.data as Record<string, unknown>);
        this.dataSig = nativeSig(this.props.data as Record<string, unknown>);
        // Kein onError beim Mount: ConfigTabs hängt jeden Fehler am gerade offenen Tab.
        // Beim Durchklicken würde sonst jeder Reiter ein rotes Kreuz bekommen.
        // Die Save-Sperre bleibt vom onError, das schon beim Ändern gelaufen ist.
        if (isVerifyOk(instanceId(this.props.oContext))) {
            this.setState({ passed: true });
        }
    }

    componentDidUpdate(): void {
        const data = this.props.data as Record<string, unknown>;
        if (!this.renameBusy) {
            const nextNames = snapshotNames(data);
            let patched: Record<string, unknown> | null = null;
            (Object.keys(this.names) as NameTableId[]).forEach(tableId => {
                const oldList = this.names[tableId] || [];
                const newList = nextNames[tableId] || [];
                const rename = singleRename(oldList, newList);
                if (rename) {
                    patched = applyRename(patched || data, rename.from, rename.to);
                }
            });
            this.names = nextNames;
            if (patched) {
                this.renameBusy = true;
                this.props.onChange(patched);
                return;
            }
        } else {
            this.renameBusy = false;
            this.names = snapshotNames(data);
        }

        const sig = nativeSig(this.props.data as Record<string, unknown>);
        const inst = instanceId(this.props.oContext);
        if (sig !== this.dataSig) {
            this.dataSig = sig;
            setVerifyOk(false, inst);
            this.props.onError('_verifyGate', t('sc_verify_before_save'));
            if (this.state.passed !== null) {
                this.setState({ passed: null, issues: [] });
            }
        }
    }

    check = (): void => {
        const { socket, adapterName, instance } = this.props.oContext;
        const inst = instanceId(this.props.oContext);
        this.setState({ busy: true, error: '', issues: [], passed: null });
        void socket
            .sendTo(`${adapterName}.${instance}`, 'verifyConfig', this.props.data)
            .then((result: { passed?: boolean; issues?: string[] } | undefined) => {
                const issues = Array.isArray(result?.issues) ? result.issues : [];
                const passed = issues.length === 0 && result?.passed !== false;
                // result.obj nicht ins Formular schreiben: verify trimmt/formatiert,
                // onChange würde alle Reiter als geändert markieren und die Prüfung wieder rot machen.
                // Runtime akzeptiert Override-Strings; die Felder zeigen sie schon an.
                if (passed) {
                    setVerifyOk(true, inst);
                    this.props.onError('_verifyGate');
                } else {
                    setVerifyOk(false, inst);
                    this.props.onError('_verifyGate', t('sc_verify_before_save'));
                }
                this.setState({ busy: false, passed, issues });
            })
            .catch((err: Error) => {
                setVerifyOk(false, inst);
                this.props.onError('_verifyGate', t('sc_verify_need_alive'));
                this.setState({
                    busy: false,
                    error: err?.message || t('sc_verify_need_alive'),
                    passed: false,
                });
            });
    };

    renderItem(): React.JSX.Element | null {
        return (
            <Stack
                spacing={1}
                sx={{
                    width: '100%',
                    mb: 1,
                    // Bleibt oben im Tab kleben, während die Tabellen darunter scrollen
                    position: 'sticky',
                    top: 0,
                    zIndex: 20,
                    bgcolor: 'background.paper',
                    py: 1,
                }}
            >
                <Button
                    variant="contained"
                    disabled={this.state.busy}
                    onClick={this.check}
                    sx={{ alignSelf: 'flex-start' }}
                >
                    {t('sc_verify')}
                </Button>
                {this.state.passed === true && <Alert severity="success">{t('sc_verify_ok')}</Alert>}
                {this.state.error && <Alert severity="warning">{this.state.error}</Alert>}
                {this.state.passed === false && this.state.issues.length > 0 && (
                    <Alert severity="error">
                        {t('sc_verify_fail')}
                        <ol>
                            {this.state.issues.map((issue: string, i: number) => (
                                <li key={i}>{issue}</li>
                            ))}
                        </ol>
                    </Alert>
                )}
            </Stack>
        );
    }
}
