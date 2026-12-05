// Don't silently swallow unhandled rejections
process.on('unhandledRejection', (e) => {
    throw e;
});

// enable the should interface with sinon
// and load chai-as-promised and sinon-chai by default
// chai, sinon-chai and chai-as-promised come with @iobroker/testing.
// Newer, ESM-only versions return the module namespace on require(), so take .default if present.
const sinonChaiModule = require('sinon-chai');
const chaiAsPromisedModule = require('chai-as-promised');
const sinonChai = sinonChaiModule.default || sinonChaiModule;
const chaiAsPromised = chaiAsPromisedModule.default || chaiAsPromisedModule;
const { should, use } = require('chai');

should();
use(sinonChai);
use(chaiAsPromised);
