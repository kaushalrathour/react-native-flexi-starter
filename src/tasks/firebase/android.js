const path = require('path');
const fs = require('../../utils/fs');
const logger = require('../../utils/logger');

async function configureAndroidFirebase(projectRoot) {
  const appBuildGradle = path.join(projectRoot, 'android/app/build.gradle');
  const rootBuildGradle = path.join(projectRoot, 'android/build.gradle');

  if (await fs.pathExists(appBuildGradle)) {
    let content = await fs.readFile(appBuildGradle, 'utf8');

    if (!content.includes('firebase-bom')) {
      const depRegex = /dependencies\s*\{/;
      content = content.replace(
        depRegex,
        `dependencies {\n    implementation platform('com.google.firebase:firebase-bom:34.7.0')\n    implementation 'com.google.firebase:firebase-analytics'`
      );
      logger.success('✅ Added Firebase BOM & Analytics to app/build.gradle');
    }

    if (!content.includes('com.google.gms.google-services')) {
      content += `\napply plugin: 'com.google.gms.google-services'\n`;
      logger.success('✅ Applied Google Services plugin in app/build.gradle');
    }

    await fs.writeFile(appBuildGradle, content, 'utf8');
  } else {
    logger.warn('⚠ app/build.gradle not found, skipping Android Firebase setup');
  }

  if (await fs.pathExists(rootBuildGradle)) {
    let content = await fs.readFile(rootBuildGradle, 'utf8');

    if (!content.includes('com.google.gms:google-services')) {
      const depRegex = /dependencies\s*\{/;
      content = content.replace(
        depRegex,
        `dependencies {\n        classpath('com.google.gms:google-services:4.4.4')`
      );
      logger.success('✅ Added Google Services classpath in root build.gradle');
    }

    await fs.writeFile(rootBuildGradle, content, 'utf8');
  } else {
    logger.warn('⚠ root build.gradle not found, skipping Android Firebase setup');
  }
}

module.exports = configureAndroidFirebase;
