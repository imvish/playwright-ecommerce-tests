module.exports = {
  default: {
    requireModule: ['ts-node/register'],
    require: [
      'src/steps/**/*.ts', // Look for step definitions in the src/steps directory
      'src/support/hooks.ts', // Look for setup/teardown hooks
    ],
    paths: ['features/*.feature'], // Look for feature files
    format: [
      'summary',
      'progress',
      'html:cucumber-report.html'
    ],
    publishQuiet: true,
    timeout: 30000, // Set a timeout of 30 seconds for each step
  }
};