const fs = require('fs');
const path = require('path');
const logger = require('../../utils/logger');
const { exec } = require('../../utils/exec');

module.exports = async function dependenciesTask(ctx) {
  const { projectRoot, options } = ctx;

  logger.step('Installing mandatory dependencies');

  const pkgManager = detectPackageManager(projectRoot);
  const isYarn = pkgManager === 'yarn';

  const installCmd = isYarn ? 'yarn' : 'npm';
  const installArgs = isYarn ? ['add'] : ['install', '--save'];

  const group1 = [
    'react-native-size-matters',
    'react-native-dotenv',
  ];

  const group2 = [
    '@react-navigation/native',
    '@react-navigation/stack',
    'react-native-gesture-handler',
    'react-native-reanimated',
    'react-native-worklets',
    'react-native-safe-area-context',
    'react-native-screens',
  ];

  const group3 = [
    'zustand',
    '@tanstack/react-query',
    'axios',
    'react-native-mmkv',
    'react-native-nitro-modules',
  ];

  const optionalDeps = [];

  if (options.firebase) {
    optionalDeps.push(
      '@react-native-firebase/app',
      '@react-native-firebase/messaging',
      '@notifee/react-native'
    );
  }

  if (options.permissions) {
    optionalDeps.push('react-native-permissions');
  }

  if (options.googleSignIn) {
    optionalDeps.push('@react-native-google-signin/google-signin');
  }

  if (options.payments) {
    optionalDeps.push('react-native-razorpay');
  }

  if (options.otaUpdates) {
    optionalDeps.push('react-native-code-push');
  }

  await installGroup('Core utilities', group1);
  await installGroup('Navigation & UI', group2);
  await installGroup('State & networking', group3);

  if (optionalDeps.length) {
    await installGroup('Optional integrations', optionalDeps);
  } else {
    logger.info('No optional integrations selected');
  }

  logger.success('All dependencies installed');

  async function installGroup(label, deps) {
    logger.info(`Installing ${label}`);
    logger.dim(deps.join(', '));

    await exec(
      installCmd,
      [...installArgs, ...deps],
      { cwd: projectRoot }
    );
  }
};

function detectPackageManager(projectRoot) {
  if (fs.existsSync(path.join(projectRoot, 'yarn.lock'))) {
    return 'yarn';
  }
  if (fs.existsSync(path.join(projectRoot, 'package-lock.json'))) {
    return 'npm';
  }
  return 'npm';
}
