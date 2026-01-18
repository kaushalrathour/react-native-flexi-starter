const path = require('path');
const logger = require('./utils/logger');

const createContext = require('./core/createContext');
const parseFlags = require('./core/flags');
const runPrompts = require('./core/prompts');

const initTask = require('./tasks/init');
const dependenciesTask = require('./tasks/dependencies');
const firebaseTask = require('./tasks/firebase');
const permissionsTask = require('./tasks/permissions');
const deepLinkTask = require('./tasks/deeplink');
const gitTask = require('./tasks/git');

async function run() {
  try {
    const flags = parseFlags(process.argv.slice(2));

    const ctx = await createContext(flags);

    const promptResult = await runPrompts(ctx);
    ctx.options = { ...ctx.options, ...promptResult };

    logger.line();
    logger.step(`Creating React Native app: ${ctx.appName}`);
    logger.line();

    await initTask(ctx);
    await dependenciesTask(ctx);

    if (ctx.options.firebase) {
      await firebaseTask(ctx);
    }

    if (ctx.options.permissions) {
      await permissionsTask(ctx);
    }

    if (ctx.options.deeplink) {
      await deepLinkTask(ctx);
    }

    await gitTask(ctx);

    logger.line();
    logger.success(`Project "${ctx.appName}" is ready 🚀`);
    logger.info(`cd ${ctx.appName}`);
    logger.info(`npm start`);
    logger.line();
  } catch (err) {
    logger.line();
    logger.error('CLI failed');
    logger.dim(err.stack || err.message);
    process.exit(1);
  }
}

module.exports = run;
