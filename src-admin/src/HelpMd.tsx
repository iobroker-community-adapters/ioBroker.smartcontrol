import type React from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Box, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HelpIcon from '@mui/icons-material/Help';
import { I18n } from '@iobroker/gui-components';
import { ConfigGeneric, type ConfigGenericProps, type ConfigGenericState } from '@iobroker/json-config';
import { marked } from 'marked';
import { t } from './widgetI18n';

interface HelpSchema {
    file?: string;
    defaultOpen?: boolean;
    label?: ioBroker.StringOrTranslated;
    custom?: { file?: string; defaultOpen?: boolean };
}

function helpFile(schema: HelpSchema): string | undefined {
    return schema.custom?.file || schema.file;
}

function helpDefaultOpen(schema: HelpSchema): boolean {
    return !!(schema.custom?.defaultOpen ?? schema.defaultOpen);
}

interface HelpState extends ConfigGenericState {
    html: string;
    error: string;
}

marked.setOptions({ gfm: true, breaks: true });

/**
 * Relative Bilder aus den alten doc-md-Dateien auf den Adapter-Pfad umbiegen.
 *
 * @param md
 * @param adapterName
 */
function rewriteMd(md: string, adapterName: string): string {
    const base = `/adapter/${adapterName}/doc-md`;
    return md.replace(/\((?:\.\.\/)*doc-md\//g, `(${base}/`).replace(/\((?:\.\/)?img\//g, `(${base}/img/`);
}

/**
 * Alte Hilfe aus admin/doc-md/*.md — aufklappbar wie das Materialize-„?“.
 * Datei kommt aus schema.file, Sprache aus Admin, Fallback Englisch.
 */
export default class HelpMd extends ConfigGeneric<ConfigGenericProps, HelpState> {
    constructor(props: ConfigGenericProps) {
        super(props);
        this.state = { ...this.state, html: '', error: '' };
    }

    async componentDidMount(): Promise<void> {
        await super.componentDidMount();
        await this.load();
    }

    private async load(): Promise<void> {
        const schema = this.props.schema as HelpSchema;
        const stem = helpFile(schema);
        if (!stem) {
            return;
        }
        const adapterName = this.props.oContext.adapterName;
        const lang = (I18n.getLanguage?.() || 'en').replace(/-.*$/, '');
        const names = lang === 'en' ? [`${stem}_en.md`] : [`${stem}_${lang}.md`, `${stem}_en.md`];
        for (const name of names) {
            try {
                const res = await fetch(`/adapter/${adapterName}/doc-md/${name}`);
                if (!res.ok) {
                    continue;
                }
                const md = rewriteMd(await res.text(), adapterName);
                const html = await marked.parse(md);
                this.setState({ html, error: '' });
                return;
            } catch {
                // nächste Sprache versuchen
            }
        }
        this.setState({ error: t('sc_help_missing') });
    }

    renderItem(): React.JSX.Element | null {
        const schema = this.props.schema as HelpSchema;
        const title = this.getText(schema.label) || t('sc_help');
        const dark = this.props.oContext.themeType === 'dark';
        return (
            <Accordion
                defaultExpanded={helpDefaultOpen(schema)}
                disableGutters
                sx={{ width: '100%', mb: 1 }}
            >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <HelpIcon
                            fontSize="small"
                            color="primary"
                        />
                        <Typography variant="subtitle2">{title}</Typography>
                    </Box>
                </AccordionSummary>
                <AccordionDetails>
                    {this.state.error ? (
                        <Typography color="text.secondary">{this.state.error}</Typography>
                    ) : (
                        <Box
                            className="sc-help-md"
                            sx={{
                                '& img': { maxWidth: '100%', height: 'auto' },
                                '& table': { width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' },
                                '& th, & td': {
                                    border: 1,
                                    borderColor: 'divider',
                                    p: 0.5,
                                    textAlign: 'left',
                                    verticalAlign: 'top',
                                },
                                '& a': { color: dark ? '#58a6ff' : 'primary.main' },
                                '& h2': {
                                    fontSize: '1.15rem',
                                    fontWeight: 600,
                                    mt: 2.5,
                                    mb: 1,
                                    pb: 0.5,
                                    borderBottom: 1,
                                    borderColor: 'divider',
                                },
                                '& h3': { fontSize: '1rem', fontWeight: 600, mt: 2, mb: 0.75 },
                                '& hr': { my: 2.5, borderColor: 'divider' },
                                '& details': { mb: 1 },
                                '& summary': { cursor: 'pointer', fontWeight: 600 },
                            }}
                            dangerouslySetInnerHTML={{ __html: this.state.html }}
                        />
                    )}
                </AccordionDetails>
            </Accordion>
        );
    }
}
