const path = require('path');
const fs = require('../../utils/fs');
const logger = require('../../utils/logger');

module.exports = async function deepLinkTask(ctx) {
  logger.step('Configuring deep linking');

  const { projectRoot, packageName, appName } = ctx;

  if (!packageName) {
    logger.warn('Package name missing, skipping deep link setup');
    return;
  }

  setupAndroidDeepLink({ projectRoot, packageName });
  setupIOSDeepLink({ projectRoot, appName });

  logger.success('Deep linking configured');
};

function setupAndroidDeepLink({ projectRoot, packageName }) {
  const manifestPath = path.join(
    projectRoot,
    'android/app/src/main/AndroidManifest.xml'
  );

  if (!fs.readFile || !fs.readFile(manifestPath)) {
    logger.warn('AndroidManifest.xml not found, skipping Android deep links');
    return;
  }

  const intentFilter = `
        <intent-filter android:autoVerify="true">
            <action android:name="android.intent.action.VIEW" />
            <category android:name="android.intent.category.DEFAULT" />
            <category android:name="android.intent.category.BROWSABLE" />
            <data android:scheme="https" android:host="example.com" />
        </intent-filter>`;

  fs.appendIfMissing(manifestPath, intentFilter);
}

function setupIOSDeepLink({ projectRoot, appName }) {
  const plistPath = path.join(
    projectRoot,
    'ios',
    appName,
    'Info.plist'
  );

  if (!fs.readFile || !fs.readFile(plistPath)) {
    logger.warn('Info.plist not found, skipping iOS deep links');
    return;
  }

  const urlSchemeBlock = `
    <key>CFBundleURLTypes</key>
    <array>
      <dict>
        <key>CFBundleURLSchemes</key>
        <array>
          <string>${appName.toLowerCase()}</string>
        </array>
      </dict>
    </array>`;

  fs.appendIfMissing(plistPath, urlSchemeBlock);
}
