const path = require('path');
const os = require('os');
const chalk = require('chalk');

const {
  validateAppName,
  validatePackageName,
  isTwoSegmentPackage,
} = require('../utils/validation');

const { askAppDetails, confirmTwoSegmentPackage } = require('./prompts');
const logger = require('../utils/logger');


async function createContext() {
  const argv = process.argv.slice(2);

  let appName = argv[0];
  let packageName = argv[1] || null;


  if (!appName) {
    logger.error(
      'Please provide an app name.\nUsage: npx react-native-flexi-starter AppName [com.company.app]'
    );
    process.exit(1);
  }

  if (!validateAppName(appName)) {
    logger.error('Invalid app name.');
    process.exit(1);
  }


  if (packageName && !validatePackageName(packageName)) {
    logger.error('Invalid package name format.');
    process.exit(1);
  }


  if (packageName && isTwoSegmentPackage(packageName)) {
    const shouldContinue = await confirmTwoSegmentPackage(packageName);
    if (!shouldContinue) process.exit(1);
  }


  const answers = await askAppDetails({
    appName,
    packageName,
  });

  const finalAppName = answers.appName || appName;
  const finalPackageName = answers.packageName || packageName;


  const cwd = process.cwd();
  const projectRoot = path.join(cwd, finalAppName);


  const ctx = {
    appName: finalAppName,
    packageName: finalPackageName,

    projectRoot,
    cwd,

    platform: os.platform(), 

    options: answers.options || {},
    answers,

    logger,

    meta: {
      createdAt: new Date().toISOString(),
      cli: 'react-native-flexi-starter',
    },
  };

  logger.info(chalk.gray(`Project root: ${projectRoot}`));

  return ctx;
}

module.exports = createContext;
