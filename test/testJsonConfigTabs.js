'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { expect } = require('chai');
const json5 = require('json5');
const Ajv = require('ajv');

/**
 * jsonConfig-Schema prüft custom.items nicht mit (TabHost-Workaround).
 * Jeden Reiter extra als Panel validieren, damit CI kaputte Felder trotzdem sieht.
 */
describe('jsonConfig TabHost-Reiter', function () {
    this.timeout(30000);

    it('jeder Tab ist ein gültiges jsonConfig-Panel', async () => {
        const raw = fs.readFileSync(path.join(__dirname, '../admin/jsonConfig.json5'), 'utf8');
        const config = json5.parse(raw);
        const tabs = config?.items?._host?.custom?.items;
        expect(tabs, 'TabHost custom.items fehlt').to.be.an('object');

        const res = await fetch('https://raw.githubusercontent.com/ioBroker/json-config/main/schemas/jsonConfig.json');
        expect(res.ok, `Schema-Download ${res.status}`).to.equal(true);
        const schema = await res.json();
        const validate = new Ajv({ allErrors: true, strict: false }).compile(schema);

        const names = Object.keys(tabs);
        expect(names.length).to.be.greaterThan(1);
        for (const name of names) {
            const ok = validate(tabs[name]);
            expect(ok, `${name}: ${JSON.stringify(validate.errors, null, 2)}`).to.equal(true);
        }
    });
});
