'use strict';

const { expect } = require('chai');
const { getOptionStateValue } = require('../lib/option-state-value');

const BRI = 'smartcontrol.0.options.TriggerMotion.Hallway.briThreshold';
const DUR = 'smartcontrol.0.options.TriggerMotion.Hallway.duration';
const ACTIVE = 'smartcontrol.0.options.TargetDevices.Lamp.active';

describe('getOptionStateValue (#397)', () => {
    it('leeres briThreshold/duration wird null, nicht "null"', () => {
        expect(getOptionStateValue(BRI, null)).to.deep.equal({ skip: false, val: null });
        expect(getOptionStateValue(BRI, undefined)).to.deep.equal({ skip: false, val: null });
        expect(getOptionStateValue(DUR, '')).to.deep.equal({ skip: false, val: null });
        expect(getOptionStateValue(DUR, '  ')).to.deep.equal({ skip: false, val: null });
    });

    it('Zahlen werden als number geschrieben', () => {
        expect(getOptionStateValue(BRI, '30')).to.deep.equal({ skip: false, val: 30 });
        expect(getOptionStateValue(DUR, 30)).to.deep.equal({ skip: false, val: 30 });
        expect(getOptionStateValue(DUR, 'abc')).to.deep.equal({ skip: false, val: null });
    });

    it('leeres active wird übersprungen, boolean bleibt', () => {
        expect(getOptionStateValue(ACTIVE, null).skip).to.equal(true);
        expect(getOptionStateValue(ACTIVE, undefined).skip).to.equal(true);
        expect(getOptionStateValue(ACTIVE, true)).to.deep.equal({ skip: false, val: true });
    });

    it('echte Objekte werden weiterhin als JSON geschrieben', () => {
        expect(getOptionStateValue(ACTIVE, { a: 1 })).to.deep.equal({ skip: false, val: '{"a":1}' });
        expect(getOptionStateValue(ACTIVE, [1, 2])).to.deep.equal({ skip: false, val: '[1,2]' });
    });
});
