import { I18n } from '@iobroker/gui-components';
import de from './i18n/de.json';
import en from './i18n/en.json';
import es from './i18n/es.json';
import fr from './i18n/fr.json';
import it from './i18n/it.json';
import nl from './i18n/nl.json';
import pl from './i18n/pl.json';
import pt from './i18n/pt.json';
import ru from './i18n/ru.json';
import uk from './i18n/uk.json';
import zhCn from './i18n/zh-cn.json';

const DICTS: Record<string, Record<string, string>> = { de, en, es, fr, it, nl, pl, pt, ru, uk, 'zh-cn': zhCn };

/**
 * Kurz-Übersetzungen für Custom-Widgets — Sprache wie in der ioBroker-Admin-UI.
 *
 * @param key
 * @param lang
 */
export function t(key: string, lang?: string): string {
    const fromAdmin = typeof I18n.getLanguage === 'function' ? I18n.getLanguage() : '';
    const language = (lang || fromAdmin || 'en').toLowerCase();
    // 'zh-cn' steht mit vollem Namen drin, die anderen auch als 'de-DE' o. ä. über die ersten zwei Buchstaben
    const dict = DICTS[language] || DICTS[language.substring(0, 2)] || DICTS.en;
    return dict[key] || DICTS.en[key] || key;
}
