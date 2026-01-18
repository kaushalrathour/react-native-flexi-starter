const path = require('path');
const fs = require('../../utils/fs');
const logger = require('../../utils/logger');

async function configureIosFirebase(projectRoot, appName) {
  const iosDir = path.join(projectRoot, 'ios', appName);
  const infoPlistPath = path.join(iosDir, 'Info.plist');
  const podfilePath = path.join(projectRoot, 'ios', 'Podfile');

  logger.info('⚡ iOS Firebase setup:');
  logger.gray('• Download GoogleService-Info.plist from Firebase Console');
  logger.gray(`• Place it in ios/${appName}/GoogleService-Info.plist`);

  if (await fs.pathExists(infoPlistPath)) {
    let content = await fs.readFile(infoPlistPath, 'utf8');

    if (!content.includes('FirebaseAppDelegateProxyEnabled')) {
      const plistInsert = `
	<key>FirebaseAppDelegateProxyEnabled</key>
	<true/>`;

      const insertionPoint = content.lastIndexOf('</dict>');
      if (insertionPoint !== -1) {
        content = content.slice(0, insertionPoint) + plistInsert + content.slice(insertionPoint);
        await fs.writeFile(infoPlistPath, content, 'utf8');
        logger.success('✅ Added FirebaseAppDelegateProxyEnabled to Info.plist');
      }
    } else {
      logger.gray('✔ Info.plist already has FirebaseAppDelegateProxyEnabled');
    }
  } else {
    logger.warn(`⚠ Info.plist not found at ios/${appName}/Info.plist`);
  }

  if (await fs.pathExists(podfilePath)) {
    logger.gray('• Podfile found. Make sure to run: npx pod-install');
  } else {
    logger.warn(`⚠ Podfile not found at ios/Podfile — iOS pods may need manual setup`);
  }

  logger.yellow(`
📝 Reminder:
• After adding GoogleService-Info.plist, run:
    cd ios && npx pod-install
• Then rebuild the iOS project in Xcode or via CLI:
    npx react-native run-ios
`);
}

module.exports = configureIosFirebase;
