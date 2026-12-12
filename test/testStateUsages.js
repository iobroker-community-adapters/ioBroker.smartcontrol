'use strict';

const assert = require('assert');
const { buildStateUsagesAnswer } = require('../lib/state-usages');

const config = {
    tableTriggerMotion: [
        { active: true, name: 'Radar Kueche', stateId: 'alias.0.radar.presence', briStateId: 'alias.0.radar.lux' },
        { active: false, name: 'Alt', stateId: 'alias.0.alt.presence', briStateId: '' },
    ],
    tableTriggerDevices: [{ active: true, name: 'Lichtschalter', stateId: 'sonoff.0.Kueche.POWER' }],
    tableTargetDevices: [
        {
            active: true,
            name: 'Deckenlicht',
            onState: 'sonoff.0.Kueche.POWER',
            offState: 'sonoff.0.Kueche.POWER',
        },
    ],
    tableConditions: [{ active: true, name: 'Jemand da', conditionState: '0_userdata.0.anyone' }],
    tableTargetEnums: [{ active: true, name: 'Wohnen', enumId: 'enum.rooms.wohnen' }],
};

const all = buildStateUsagesAnswer(config, { lang: 'de' }, 'system.adapter.smartcontrol.0');
assert.strictEqual(all.version, 1);

const power = all.usages.filter(u => u.id === 'sonoff.0.Kueche.POWER');
assert.strictEqual(power.length, 3, 'Schalter + Ein + Aus');
assert.deepStrictEqual(power[0].access, ['read', 'trigger']);
assert.ok(power[0].where[0].includes('Lichtschalter'));
assert.deepStrictEqual(power[1].access, ['write']);
assert.ok(power[1].where[0].includes('Deckenlicht'));

const radar = all.usages.find(u => u.id === 'alias.0.radar.presence');
assert.ok(radar.where[0].includes('Bewegungsmelder'));
assert.deepStrictEqual(radar.access, ['read', 'trigger']);
assert.strictEqual(radar.objectId, 'system.adapter.smartcontrol.0');
assert.strictEqual(radar.active, undefined, 'aktive Zeile ohne active:false');

const lux = all.usages.find(u => u.id === 'alias.0.radar.lux');
assert.deepStrictEqual(lux.access, ['read']);
assert.ok(lux.where[1].includes('Helligkeit'));

const off = all.usages.find(u => u.id === 'alias.0.alt.presence');
assert.strictEqual(off.active, false);

const one = buildStateUsagesAnswer(config, { ids: ['0_userdata.0.anyone'], lang: 'en' });
assert.strictEqual(one.usages.length, 1);
assert.ok(one.usages[0].where[0].includes('Condition'));

const none = buildStateUsagesAnswer(config, { ids: ['mqtt.0.missing'] });
assert.strictEqual(none.usages.length, 0);

console.log('testStateUsages: ok');
