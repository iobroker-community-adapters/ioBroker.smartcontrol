import { I18n } from '@iobroker/gui-components';
import de from './i18n/de.json';
import en from './i18n/en.json';

const DICTS: Record<string, Record<string, string>> = { de, en };

/**
 * Kurz-Übersetzungen für Custom-Widgets — Sprache wie in der ioBroker-Admin-UI.
 *
 * @param key
 * @param lang
 */
export function t(key: string, lang?: string): string {
    const fromAdmin = typeof I18n.getLanguage === 'function' ? I18n.getLanguage() : '';
    const language = (lang || fromAdmin || 'en').substring(0, 2).toLowerCase();
    const dict = DICTS[language] || DICTS.en;
    return dict[key] || DICTS.en[key] || key;
}
