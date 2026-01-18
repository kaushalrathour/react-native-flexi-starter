const fs = require('fs-extra');
const path = require('path');
const logger = require('../../utils/logger');
const { exec } = require('../../utils/exec');

module.exports = async function gitInitTask(ctx) {
  const { projectRoot, appName, meta = {} } = ctx;

  logger.step('Setting up Git repository');

  const gitDir = path.join(projectRoot, '.git');
  const hasGit = await fs.pathExists(gitDir);

  try {
    if (!hasGit) {
      await exec('git', ['init'], { cwd: projectRoot });
      logger.success('Git repository initialized');
    } else {
      logger.info('Git already initialized');
    }

    await exec('git', ['add', '.'], { cwd: projectRoot });

    const commitMessage = buildInitialCommitMessage(appName, meta);

    await exec('git', ['commit', '-m', commitMessage], {
      cwd: projectRoot,
      silent: true,
    });

    logger.success('Initial commit created');
  } catch (err) {
    logger.warn('Git setup failed (optional step)');
    logger.dim(err.message);
  }
};

function buildInitialCommitMessage(appName, meta) {
  const lines = [];

  lines.push(`🎆 Initial commit: ${appName}`);
  lines.push('');
  lines.push('🚀 Generated with react-native-flexi-starter');
  lines.push('✨ Includes navigation, state, API, build scripts');

  const config = [];

  if (meta.packageName) {
    config.push(`📦 Package: ${meta.packageName}`);
  }

  if (meta.appScheme) {
    config.push(`🔗 App Scheme: ${meta.appScheme}://`);
  }

  if (meta.universalLinkDomain) {
    config.push(`🌐 Universal Links: https://${meta.universalLinkDomain}`);
  }

  if (config.length) {
    lines.push('');
    lines.push('⚙️ Configuration:');
    lines.push(...config);
  }

  lines.push('');
  lines.push('📎 Template: @kaushalstc/react-native-starter');

  return lines.join('\n');
}
