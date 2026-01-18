const path = require('path');
const logger = require('../../utils/logger');
const configureAndroidFirebase = require('./android');
const configureIosFirebase = require('./ios');

async function setupFirebase(projectRoot, appName, options = {}) {
  logger.info('🔥 Setting up Firebase for project...');

  const { android = true, ios = true } = options;

  if (android) {
    try {
      logger.info('⚡ Configuring Android Firebase...');
      await configureAndroidFirebase(projectRoot, appName);
      logger.success('✅ Android Firebase configured successfully');
    } catch (err) {
      logger.error('❌ Failed to configure Android Firebase:', err.message);
    }
  }

  if (ios) {
    try {
      logger.info('⚡ Configuring iOS Firebase...');
      await configureIosFirebase(projectRoot, appName);
      logger.success('✅ iOS Firebase configured successfully');
    } catch (err) {
      logger.error('❌ Failed to configure iOS Firebase:', err.message);
    }
  }

  logger.info('🎉 Firebase setup complete!');
}

module.exports = setupFirebase;
