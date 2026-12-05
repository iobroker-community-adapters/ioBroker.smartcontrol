'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const srcBuild = path.join(root, 'src-admin', 'build');
const dest = path.join(root, 'admin', 'custom');

function copyFile(fromRel, toRel) {
    const from = path.join(srcBuild, fromRel);
    const to = path.join(dest, toRel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (!fs.existsSync(from)) {
        console.warn(`skip missing ${fromRel}`);
        return;
    }
    fs.copyFileSync(from, to);
}

function copyDir(fromDir, toDir) {
    if (!fs.existsSync(fromDir)) {
        return;
    }
    fs.mkdirSync(toDir, { recursive: true });
    for (const name of fs.readdirSync(fromDir)) {
        const from = path.join(fromDir, name);
        const to = path.join(toDir, name);
        if (fs.statSync(from).isDirectory()) {
            copyDir(from, to);
        } else {
            fs.copyFileSync(from, to);
        }
    }
}

// Gesamten MF-Build übernehmen (Entry + assets/*), sonst lädt Admin nur den 0,1-kB-Stub
copyFile('customComponents.js', 'customComponents.js');
copyFile('mf-manifest.json', 'mf-manifest.json');
// Alte Hash-Chunks sonst bleiben liegen und blähen das tgz auf
fs.rmSync(path.join(dest, 'assets'), { recursive: true, force: true });
copyDir(path.join(srcBuild, 'assets'), path.join(dest, 'assets'));
// Nur de/en aus src — keine Template-Sprachdateien
const i18nSrc = path.join(root, 'src-admin', 'src', 'i18n');
const i18nDest = path.join(dest, 'i18n');
fs.mkdirSync(i18nDest, { recursive: true });
for (const lang of ['de.json', 'en.json']) {
    const from = path.join(i18nSrc, lang);
    const to = path.join(i18nDest, lang);
    if (fs.existsSync(from)) {
        fs.copyFileSync(from, to);
    }
}
// Alte Template-Sprachen aus früheren Builds entfernen
for (const name of fs.readdirSync(i18nDest)) {
    if (!['de.json', 'en.json'].includes(name)) {
        fs.unlinkSync(path.join(i18nDest, name));
    }
}
console.log('copied admin custom build -> admin/custom');
