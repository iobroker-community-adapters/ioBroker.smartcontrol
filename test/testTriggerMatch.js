'use strict';

const { expect } = require('chai');
const { isTriggerStateMatching } = require('../lib/trigger-match');

describe('isTriggerStateMatching (#4)', () => {
    it('Zeit-Auslöser haben keinen State – immer true', () => {
        expect(isTriggerStateMatching(false, true, 'tableTriggerTimes')).to.equal(true);
    });

    it('Fenster noch offen: boolean true bleibt true', () => {
        expect(isTriggerStateMatching(true, true, 'tableTriggerDevices')).to.equal(true);
        expect(isTriggerStateMatching(false, true, 'tableTriggerDevices')).to.equal(false);
    });

    it('Bewegungsmelder: nur solange true', () => {
        expect(isTriggerStateMatching(true, true, 'tableTriggerMotion')).to.equal(true);
        expect(isTriggerStateMatching(false, true, 'tableTriggerMotion')).to.equal(false);
    });

    it('Zahlenvergleich wie beim ersten Auslösen', () => {
        expect(isTriggerStateMatching(25, '>20', 'tableTriggerDevices')).to.equal(true);
        expect(isTriggerStateMatching(10, '>20', 'tableTriggerDevices')).to.equal(false);
    });

    it('String-Wert exakt', () => {
        expect(isTriggerStateMatching('open', 'open', 'tableTriggerDevices')).to.equal(true);
        expect(isTriggerStateMatching('closed', 'open', 'tableTriggerDevices')).to.equal(false);
    });
});
