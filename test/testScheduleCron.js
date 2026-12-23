'use strict';

const { expect } = require('chai');
const { scheduleJob } = require('../lib/schedule-cron');

/** Minimal adapter timer API used by scheduleJob. */
function createAdapterTimers() {
    return {
        setTimeout(callback, ms) {
            return setTimeout(callback, ms);
        },
        clearTimeout(timer) {
            clearTimeout(timer);
        },
    };
}

describe('scheduleJob', () => {
    it('uses cron-parser 5, not the cron-parser 4 copy from node-schedule', () => {
        const version = require('cron-parser/package.json').version;
        expect(version.startsWith('5.')).to.equal(true);
        expect(() => require.resolve('node-schedule')).to.throw();
    });

    it('rejects an invalid cron expression', () => {
        expect(() => scheduleJob('not a cron', () => {}, createAdapterTimers())).to.throw();
    });

    it('rejects a missing adapter timer API', () => {
        expect(() => scheduleJob('* * * * * *', () => {})).to.throw(/adapter\.setTimeout/);
    });

    it('runs a matching second and stops after cancel', async function () {
        this.timeout(6000);
        let runs = 0;
        const job = scheduleJob(
            '* * * * * *',
            () => {
                runs += 1;
            },
            createAdapterTimers(),
        );
        await new Promise(resolve => setTimeout(resolve, 2200));
        job.cancel();
        const runsAfterCancel = runs;
        expect(runsAfterCancel).to.be.at.least(1);
        await new Promise(resolve => setTimeout(resolve, 1200));
        expect(runs).to.equal(runsAfterCancel);
    });
});
