// Mocha configuration — runs TypeScript specs directly through ts-node.
require('dotenv').config();

module.exports = {
  // Node 22.6+ can strip TypeScript types itself and would load .ts files as ES modules;
  // turn that off so ts-node compiles everything consistently as CommonJS.
  'node-option': ['no-experimental-strip-types'],
  require: ['ts-node/register', 'src/core/hooks.ts'],
  extension: ['ts'],
  spec: ['test/**/*.spec.ts'],
  timeout: Number(process.env.TEST_TIMEOUT_MS || 90000),
  retries: Number(process.env.RETRIES || 0),
  reporter: process.env.REPORTER || 'mochawesome',
  'reporter-option': [
    'reportDir=reports/html',
    'reportFilename=luxlimo-report',
    'charts=true',
    'embeddedScreenshots=true',
    'inlineAssets=true',
  ],
};
