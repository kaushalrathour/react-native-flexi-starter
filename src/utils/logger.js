const chalk = require('chalk');

let stepCount = 0;

function prefix() {
  return chalk.gray(`→`);
}

module.exports = {
  info(message) {
    console.log(prefix(), chalk.cyan(message));
  },

  step(message) {
    stepCount += 1;
    console.log(
      prefix(),
      chalk.bold.white(`[${stepCount}]`),
      chalk.white(message)
    );
  },

  success(message) {
    console.log(prefix(), chalk.green('✔'), chalk.green(message));
  },

  warn(message) {
    console.log(prefix(), chalk.yellow('⚠'), chalk.yellow(message));
  },

  error(message) {
    console.error(prefix(), chalk.red('✖'), chalk.red(message));
  },

  debug(message) {
    if (process.env.DEBUG) {
      console.log(prefix(), chalk.magenta('[debug]'), message);
    }
  },

  reset() {
    stepCount = 0;
  },
};
