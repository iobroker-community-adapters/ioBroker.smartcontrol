// Don't silently swallow unhandled rejections
process.on('unhandledRejection', (e) => {
    throw e;
});

// enable the should interface with sinon
// and load chai-as-promised and sinon-chai by default
// chai >= 5, chai-as-promised >= 8 and sinon-chai >= 4 are ESM-only: require() returns the module namespace
const sinonChai = require('sinon-chai').default;
const chaiAsPromised = require('chai-as-promised').default;
const { should, use } = require('chai');

should();
use(sinonChai);
use(chaiAsPromised);
