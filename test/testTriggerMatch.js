'use strict';

const { expect } = require('chai');
const {
    isTriggerStateMatching,
    isRecheckAfterDelayEnabled,
    shouldRecheckTriggerState,
} = require('../lib/trigger-match');

describe('isRecheckAfterDelayEnabled (#370)', () => {
    it('Standard / alte Config: Recheck ist aus', () => {
        expect(isRecheckAfterDelayEnabled(undefined)).to.equal(false);
        expect(isRecheckAfterDelayEnabled(false)).to.equal(false);
        expect(isRecheckAfterDelayEnabled(null)).to.equal(false);
        expect(isRecheckAfterDelayEnabled('true')).to.equal(false);
    });

    it('nur explizit true schaltet Recheck ein', () => {
        expect(isRecheckAfterDelayEnabled(true)).to.equal(true);
    });
});

describe('shouldRecheckTriggerState (#370)', () => {
    it('Fenster/Gerät: State nach Delay nochmal lesen', () => {
        expect(shouldRecheckTriggerState({ triggerTableId: 'tableTriggerDevices' })).to.equal(true);
    });

    it('Bewegung, Toggle, Mimic, Zeit: State nicht gegen aktuellen Wert prüfen', () => {
        expect(shouldRecheckTriggerState({ triggerIsMotion: true })).to.equal(false);
        expect(shouldRecheckTriggerState({ triggerIsToggle: true })).to.equal(false);
        expect(shouldRecheckTriggerState({ mimicMotion: true })).to.equal(false);
        expect(shouldRecheckTriggerState({ triggerIsTime: true })).to.equal(false);
    });
});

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
