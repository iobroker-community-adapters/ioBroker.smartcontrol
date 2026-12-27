'use strict';

const { expect } = require('chai');
const { getParentObjectIds } = require('../lib/parent-objects');

describe('getParentObjectIds', () => {
    it('returns every intermediate id under the instance', () => {
        expect(getParentObjectIds('smartcontrol.0.targetDevices.Kueche.Deckenlicht', 'smartcontrol.0')).to.deep.equal([
            'smartcontrol.0.targetDevices',
            'smartcontrol.0.targetDevices.Kueche',
        ]);
    });

    it('accepts a namespace-relative id', () => {
        expect(getParentObjectIds('info.connection', 'smartcontrol.0')).to.deep.equal(['smartcontrol.0.info']);
    });

    it('keeps option names with spaces and dots as separate parents', () => {
        expect(
            getParentObjectIds('smartcontrol.0.options.TargetDevices.Flur.Treppenlicht.active', 'smartcontrol.0'),
        ).to.deep.equal([
            'smartcontrol.0.options',
            'smartcontrol.0.options.TargetDevices',
            'smartcontrol.0.options.TargetDevices.Flur',
            'smartcontrol.0.options.TargetDevices.Flur.Treppenlicht',
        ]);
    });

    it('returns no parents for the instance root or invalid input', () => {
        expect(getParentObjectIds('smartcontrol.0', 'smartcontrol.0')).to.deep.equal([]);
        expect(getParentObjectIds('', 'smartcontrol.0')).to.deep.equal([]);
        expect(getParentObjectIds('info.connection', '')).to.deep.equal([]);
    });
});
