const createContext = require('./createContext');
const parseFlags = require('./flags');

const initTask = require('../tasks/init');
const depsTask = require('../tasks/dependencies');
const firebaseTask = require('../tasks/firebase');
const permissionsTask = require('../tasks/permissions');
const deepLinkTask = require('../tasks/deepLink');
const gitTask = require('../tasks/git');

const logger = require('../utils/logger');


async function runner() {
  try {
    const flags = parseFlags();

    const ctx = await createContext(flags);

    logger.step('Starting project setup');

    await initTask(ctx);

    if (!ctx.options.skipInstall) {
      await depsTask(ctx);
    }

    if (ctx.options.firebase) {
      await firebaseTask(ctx);
    }

    if (ctx.options.permissions) {
      await permissionsTask(ctx);
    }

    if (ctx.options.deepLink) {
      await deepLinkTask(ctx);
    }

    if (ctx.options.git) {
      await gitTask(ctx);
    }

    logger.success('Project setup completed successfully 🎉');
  } catch (err) {
    logger.error(err.message || 'Unexpected error');
    process.exit(1);
  }
}

module.exports = runner;
