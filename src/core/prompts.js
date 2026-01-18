const readline = require('readline');
const chalk = require('chalk');
const {
  validatePackageName,
  isTwoSegmentPackage,
} = require('../utils/validation');


function createInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

function ask(rl, question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

function askYesNo(rl, question, defaultValue = false) {
  const suffix = defaultValue ? '(Y/n): ' : '(y/N): ';
  return ask(rl, chalk.cyan(question + ' ' + suffix)).then((answer) => {
    if (!answer) return defaultValue;
    return ['y', 'yes'].includes(answer.toLowerCase());
  });
}


async function confirmTwoSegmentPackage(packageName) {
  console.log(chalk.red('\n⚠️  CRITICAL WARNING'));
  console.log(
    chalk.yellow(
      `Package name "${packageName}" has only 2 segments and may cause iOS issues.`
    )
  );

  const rl = createInterface();
  const proceed = await askYesNo(
    rl,
    'Do you want to continue anyway?',
    false
  );
  rl.close();

  return proceed;
}


async function askAppDetails({ appName, packageName, flags = {} }) {
  const answers = {
    appName,
    packageName,
    options: {},
  };

  if (flags.yes) {
    answers.options = {
      firebase: flags.firebase,
      permissions: flags.permissions,
      googleSignIn: flags.googleSignIn,
      payments: flags.payments,
      otaUpdates: flags.otaUpdates,
      git: flags.git,
    };
    return answers;
  }

  const rl = createInterface();

  console.log(chalk.cyan('\n🔌 Optional Integrations\n'));

  answers.options.firebase =
    flags.firebase ??
    (await askYesNo(rl, '🔥 Firebase (Messaging, Analytics, FCM)?'));

  answers.options.permissions =
    flags.permissions ??
    (await askYesNo(rl, '🔐 Permissions (react-native-permissions)?'));

  answers.options.googleSignIn =
    flags.googleSignIn ??
    (await askYesNo(rl, '🔑 Google Sign-In / Social Auth?'));

  answers.options.payments =
    flags.payments ??
    (await askYesNo(rl, '💳 Payments (Stripe / Razorpay)?'));

  answers.options.otaUpdates =
    flags.otaUpdates ??
    (await askYesNo(rl, '📦 OTA Updates (CodePush)?'));

  answers.options.git =
    flags.git ??
    (await askYesNo(rl, '📋 Initialize Git repository?', true));

  if (packageName && isTwoSegmentPackage(packageName)) {
    console.log(chalk.yellow('\n⚠️  Two-segment package name detected.'));
    const updateNow = await askYesNo(
      rl,
      'Do you want to update the package name now?',
      true
    );

    if (updateNow) {
      let next;
      do {
        next = await ask(
          rl,
          chalk.cyan('Enter new package name (com.company.app): ')
        );

        if (!validatePackageName(next)) {
          console.log(chalk.red('❌ Invalid package name format.'));
          next = null;
        }
      } while (!next);

      answers.packageName = next;
    }
  }

  rl.close();
  return answers;
}

module.exports = {
  askAppDetails,
  confirmTwoSegmentPackage,
};
