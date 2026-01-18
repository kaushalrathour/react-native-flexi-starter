const minimist = require('minimist');


function parseFlags(argv = process.argv.slice(2)) {
  const args = minimist(argv, {
    boolean: [
      'firebase',
      'permissions',
      'googleSignIn',
      'otaUpdates',
      'git',
      'skipInstall',
      'yes',
    ],
    default: {
      firebase: false,
      permissions: false,
      googleSignIn: false,
      payments: false,
      otaUpdates: false,
      git: true,
      skipInstall: false,
      yes: false,
    },
    alias: {
      f: 'firebase',
      p: 'permissions',
      y: 'yes',
    },
    '--': true,
  });

  return {
    firebase: args.firebase,
    permissions: args.permissions,
    googleSignIn: args.googleSignIn,
    payments: args.payments,
    otaUpdates: args.otaUpdates,

    git: args.git,
    skipInstall: args.skipInstall,

    yes: args.yes, 
    raw: args,
  };
}

module.exports = parseFlags;
