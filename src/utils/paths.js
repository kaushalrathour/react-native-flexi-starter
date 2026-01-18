const { spawn } = require('child_process');
const chalk = require('chalk');

function exec(command, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      stdio: 'inherit',
      shell: process.platform === 'win32',
      ...options,
    });

    child.on('error', reject);

    child.on('close', (code) => {
      if (code !== 0) {
        reject(
          new Error(
            chalk.red(
              `Command failed: ${command} ${args.join(' ')} (exit ${code})`
            )
          )
        );
      } else {
        resolve();
      }
    });
  });
}

function execSilent(command, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      shell: process.platform === 'win32',
      ...options,
    });

    let stdout = '';
    let stderr = '';

    child.stdout?.on('data', (d) => (stdout += d.toString()));
    child.stderr?.on('data', (d) => (stderr += d.toString()));

    child.on('error', reject);

    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(stderr || stdout));
      } else {
        resolve(stdout.trim());
      }
    });
  });
}

module.exports = {
  exec,
  execSilent,
};
