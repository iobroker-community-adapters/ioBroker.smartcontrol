'use strict';

const { CronExpressionParser } = require('cron-parser');

/** Node.js setTimeout cannot wait longer than this in one step. */
const MAX_TIMEOUT_MS = 2147483647;

/**
 * Schedule a cron callback without node-schedule.
 * node-schedule 2.1.2 still loads cron-parser 4.x, which is affected by GHSA-r9w7-75q6-r884.
 * The adapter already depends on cron-parser 5, which is outside that range.
 *
 * Timers go through the adapter so js-controller clears them on unload (compact mode).
 *
 * @param {string} cron Cron expression, 5 or 6 fields.
 * @param {() => void | Promise<void>} callback Called at each occurrence.
 * @param {{ setTimeout: (callback: () => void, ms: number) => object | undefined, clearTimeout: (timer: object | undefined) => void }} adapter Adapter instance that owns the timers.
 * @returns {{ cancel: () => void }} Handle with the same cancel() used by the adapter today.
 */
function scheduleJob(cron, callback, adapter) {
    if (typeof cron !== 'string' || cron.trim() === '') {
        throw new Error('cron expression must be a non-empty string');
    }
    if (typeof callback !== 'function') {
        throw new Error('schedule callback must be a function');
    }
    if (!adapter || typeof adapter.setTimeout !== 'function' || typeof adapter.clearTimeout !== 'function') {
        throw new Error('scheduleJob requires adapter.setTimeout and adapter.clearTimeout');
    }

    const expression = cron.trim();
    // Reject invalid expressions before any timer is started.
    CronExpressionParser.parse(expression);

    let cancelled = false;
    let timer = null;

    /**
     * Wait in steps because one setTimeout cannot exceed about 24.8 days.
     *
     * @param {number} delayMs Milliseconds until the next cron occurrence.
     * @param {() => void} fn Called when the wait is over.
     */
    const scheduleAfter = (delayMs, fn) => {
        if (cancelled) {
            return;
        }
        if (delayMs <= MAX_TIMEOUT_MS) {
            // undefined while the adapter is unloading: do not keep the chain alive.
            timer = adapter.setTimeout(fn, delayMs) || null;
            return;
        }
        timer =
            adapter.setTimeout(() => {
                scheduleAfter(delayMs - MAX_TIMEOUT_MS, fn);
            }, MAX_TIMEOUT_MS) || null;
    };

    const arm = () => {
        if (cancelled) {
            return;
        }
        const interval = CronExpressionParser.parse(expression, { currentDate: new Date() });
        const next = interval.next().toDate();
        const delayMs = Math.max(0, next.getTime() - Date.now());
        scheduleAfter(delayMs, () => {
            timer = null;
            if (cancelled) {
                return;
            }
            try {
                const result = callback();
                if (result && typeof result.then === 'function') {
                    result.catch(() => {
                        // The adapter callback logs its own errors. Keep the next occurrence.
                    });
                }
            } finally {
                arm();
            }
        });
    };

    arm();

    return {
        cancel() {
            cancelled = true;
            if (timer) {
                adapter.clearTimeout(timer);
                timer = null;
            }
        },
    };
}

module.exports = {
    scheduleJob,
};
