const path = require('path');
const fs = require('fs-extra');
const logger = require('../../utils/logger');

module.exports = async function permissionsTask(ctx) {
  const { projectRoot } = ctx;

  logger.step('Configuring react-native-permissions');

  await setupAndroid(projectRoot);
  await setupIOS(projectRoot);

  logger.success('Permissions setup completed');
  logger.warn('Remember to enable only the permissions you actually need');
};

async function setupAndroid(projectRoot) {
  const manifestPath = path.join(
    projectRoot,
    'android',
    'app',
    'src',
    'main',
    'AndroidManifest.xml'
  );

  if (!(await fs.pathExists(manifestPath))) {
    logger.warn('AndroidManifest.xml not found, skipping Android permissions');
    return;
  }

  let content = await fs.readFile(manifestPath, 'utf8');

  if (!content.includes('xmlns:tools=')) {
    content = content.replace(
      '<manifest',
      '<manifest xmlns:tools="http://schemas.android.com/tools"'
    );
  }

  if (!content.includes('react-native-permissions')) {
    const marker = '<application';
    const insert = `
    <!-- react-native-permissions -->
    <!-- Enable only required permissions -->
    <!--
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    -->
`;

    content = content.replace(marker, insert + '\n' + marker);
  }

  await fs.writeFile(manifestPath, content, 'utf8');
  logger.info('Android permissions scaffold added');
}

async function setupIOS(projectRoot) {
  const iosDir = path.join(projectRoot, 'ios');
  if (!(await fs.pathExists(iosDir))) {
    logger.warn('ios folder not found, skipping ios permissions');
    return;
  }

  const plistFiles = await fs.readdir(iosDir);
  const infoPlist = plistFiles.find(f => f.endsWith('Info.plist'));

  if (!infoPlist) {
    logger.warn('Info.plist not found, skipping iOS permissions');
    return;
  }

  const plistPath = path.join(iosDir, infoPlist);
  let content = await fs.readFile(plistPath, 'utf8');

  if (!content.includes('NSCameraUsageDescription')) {
    const insert = `
	<!-- react-native-permissions -->
	<key>NSCameraUsageDescription</key>
	<string>Camera access is required for core app features.</string>
`;

    const idx = content.lastIndexOf('</dict>');
    content = content.slice(0, idx) + insert + content.slice(idx);
  }

  await fs.writeFile(plistPath, content, 'utf8');
  logger.info('iOS permission usage descriptions added');
}
