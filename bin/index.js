#!/usr/bin/env node

const fs = require('fs-extra');
const path = require('path');
const { execa } = require('execa');
const chalk = require('chalk');
const os = require('os');

// Validation functions
const validateAppName = (name) => {
  // App name should be alphanumeric, can contain hyphens and underscores, 3-50 characters
  const appNameRegex = /^[a-zA-Z][a-zA-Z0-9_-]{2,49}$/;
  return appNameRegex.test(name);
};

const validatePackageName = (packageName) => {
  // Package name format: com.organization.appname (reverse domain notation)
  // Allow both 2-segment (com.appname) and 3+ segment (com.organization.appname) formats
  const packageRegex = /^[a-z][a-z0-9]*(\.([a-z][a-z0-9]*))+$/;
  return packageRegex.test(packageName);
};

const isTwoSegmentPackage = (packageName) => {
  // Check if package name has only two segments (com.appname)
  return packageName.split('.').length === 2;
};

const validateAppScheme = (scheme) => {
  // App scheme should be lowercase alphanumeric, can contain hyphens, 3-20 characters
  const schemeRegex = /^[a-z][a-z0-9-]{2,19}$/;
  return schemeRegex.test(scheme);
};

const validateDomain = (domain) => {
  // Domain validation: basic format check
  const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9]?\.[a-zA-Z]{2,}(\.[a-zA-Z]{2,})*$/;
  return domainRegex.test(domain);
};

async function run() {
  const appName = process.argv[2];
  const packageName = process.argv[3]; // optional

  if (!appName) {
    console.error(chalk.red('❌ Please provide an app name.\nUsage: cli-starter AppName [com.organization.appname]'));
    process.exit(1);
  }

  // Validate app name
  if (!validateAppName(appName)) {
    console.error(chalk.red('❌ Invalid app name!'));
    console.error(chalk.yellow('App name must:'));
    console.error(chalk.yellow('  - Start with a letter'));
    console.error(chalk.yellow('  - Be 3-50 characters long'));
    console.error(chalk.yellow('  - Contain only letters, numbers, hyphens, and underscores'));
    console.error(chalk.gray('  Examples: MyApp, my-app, My_App_2024'));
    process.exit(1);
  }

  // CRITICAL WARNING: Package name validation and warning BEFORE initialization
  let finalPackageName = packageName;
  if (packageName) {
    // Validate package name
    if (!validatePackageName(packageName)) {
      console.error(chalk.red('❌ Invalid package name!'));
      console.error(chalk.yellow('Package name must:'));
      console.error(chalk.yellow('  - Use reverse domain notation'));
      console.error(chalk.yellow('  - Contain only lowercase letters and dots'));
      console.error(chalk.yellow('  - Have at least 2 segments'));
      console.error(chalk.gray('  Examples: com.company.appname, org.mycompany.myapp'));
      process.exit(1);
    }

    // Warn about 2-segment package names and iOS issues BEFORE initialization
    if (isTwoSegmentPackage(packageName)) {
      console.log(chalk.red('\n⚠️  CRITICAL WARNING: Two-segment package name detected!'));
      console.log(chalk.yellow('Package name "' + packageName + '" may cause SERIOUS issues with iOS development and deployment.'));
      console.log(chalk.yellow('Apple STRONGLY recommends using at least 3 segments (e.g., com.company.appname).'));
      console.log(chalk.red('\n❌ Issues you WILL encounter:'));
      console.log(chalk.red('  - App Store submission REJECTIONS'));
      console.log(chalk.red('  - TestFlight distribution failures'));
      console.log(chalk.red('  - Xcode signing complications'));
      console.log(chalk.red('  - Deep linking configuration problems'));
      
      console.log(chalk.cyan('\n🔧 IMPORTANT: After React Native CLI initialization, changing the package name'));
      console.log(chalk.cyan('requires manual modification of native Android/iOS files, which is time-consuming.'));
      
      const readline = require('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      const askQuestion = (question) => {
        return new Promise((resolve) => {
          rl.question(question, (answer) => {
            resolve(answer.trim());
          });
        });
      };
      
      const updatePackage = await askQuestion(chalk.cyan('\nDo you want to update your package name NOW to avoid iOS issues? (Y/n): '));
      
      if (updatePackage.toLowerCase() !== 'n' && updatePackage.toLowerCase() !== 'no') {
        let newPackageName;
        do {
          const segments = packageName.split('.');
          const suggestedName = `${segments[0]}.company.${segments[1]}`;
          newPackageName = await askQuestion(chalk.cyan(`Enter a new package name (suggestion: ${suggestedName}): `));
          
          if (newPackageName && !validatePackageName(newPackageName)) {
            console.error(chalk.red('❌ Invalid package name format!'));
            console.error(chalk.yellow('Please use reverse domain notation (e.g., com.company.appname)'));
            newPackageName = null;
          } else if (newPackageName && isTwoSegmentPackage(newPackageName)) {
            console.error(chalk.yellow('⚠️  Still a 2-segment package name. Consider using 3+ segments.'));
            const keepAnyway = await askQuestion(chalk.cyan('Use this package name anyway? (y/N): '));
            if (keepAnyway.toLowerCase() !== 'y' && keepAnyway.toLowerCase() !== 'yes') {
              newPackageName = null;
            }
          }
        } while (newPackageName !== null && !validatePackageName(newPackageName));
        
        if (newPackageName) {
          finalPackageName = newPackageName;
          console.log(chalk.green(`✅ Updated package name to: ${finalPackageName}`));
        } else {
          console.log(chalk.red('\n❌ Cancelled. Please provide a valid package name.'));
          process.exit(1);
        }
      } else {
        console.log(chalk.yellow('\n⚠️  Proceeding with 2-segment package name at your own risk.'));
        console.log(chalk.red('Remember: Changing this later requires manual native file modifications!'));
      }
      
      rl.close();
    }
  }

  const cwd = process.cwd(); // Current working directory where command is run
  const appPath = path.join(cwd, appName);
  const templateDir = path.resolve(__dirname, '../overrides');

  try {
    // Step 1: Initialize React Native app
    console.log(chalk.cyan(`🚀 Initializing React Native app '${appName}'...`));

    const initArgs = ['@react-native-community/cli', 'init', appName];
    if (packageName) {
      initArgs.push('--package-name', packageName);
    }

    await execa('npx', initArgs, { cwd: cwd, stdio: 'inherit' });

    // Step 2: Remove files/folders to override
    console.log(chalk.cyan('🔧 Setting up custom template files...'));
    const toRemove = ['App.tsx', 'README.md', 'babel.config.js', 'metro.config.js', 'assets', 'src'];
    for (const item of toRemove) {
      const targetPath = path.join(appPath, item);
      if (await fs.pathExists(targetPath)) {
        await fs.remove(targetPath);
      }
    }

    // Step 3: Copy files from overrides/
    await fs.copy(templateDir, appPath, { overwrite: true, recursive: true });

    // Step 3.5: Merge package.json scripts
    console.log(chalk.cyan('📝 Adding comprehensive npm scripts...'));
    const packageJsonPath = path.join(appPath, 'package.json');
    const scriptsTemplatePath = path.join(templateDir, 'package.json.template');
    
    if (await fs.pathExists(packageJsonPath) && await fs.pathExists(scriptsTemplatePath)) {
      const packageJson = await fs.readJson(packageJsonPath);
      const scriptsTemplate = await fs.readJson(scriptsTemplatePath);
      
      // Replace {{APP_NAME}} placeholder with actual app name
      let scriptsTemplateStr = JSON.stringify(scriptsTemplate);
      scriptsTemplateStr = scriptsTemplateStr.replace(/{{APP_NAME}}/g, appName);
      const processedScriptsTemplate = JSON.parse(scriptsTemplateStr);
      
      // Merge scripts, keeping existing ones and adding new ones
      packageJson.scripts = { ...packageJson.scripts, ...processedScriptsTemplate.scripts };
      
      await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
      console.log(chalk.green('✅ Added comprehensive npm scripts to package.json'));
    }

    // Step 4: Ask about optional integrations
    console.log(chalk.cyan('\n🔌 Optional Integrations'));
    console.log(chalk.gray('You can add these integrations now or add them later manually.\n'));
    
    const readline = require('readline');
    const integrationRl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    const askYesNo = (question) => {
      return new Promise((resolve) => {
        integrationRl.question(question, (answer) => {
          const normalized = answer.trim().toLowerCase();
          resolve(normalized === 'y' || normalized === 'yes');
        });
      });
    };

    const integrations = {
      firebase: await askYesNo(chalk.cyan('🔥 Firebase (Messaging, Analytics, FCM)? (y/N): ')),
      permissions: await askYesNo(chalk.cyan('🔐 Permissions (react-native-permissions)? (y/N): ')),
      googleSignIn: await askYesNo(chalk.cyan('🔑 Google Sign-In / Social Auth? (y/N): ')),
      payments: await askYesNo(chalk.cyan('💳 Payments (Stripe / Razorpay)? (y/N): ')),
      otaUpdates: await askYesNo(chalk.cyan('📦 OTA Updates (CodePush)? (y/N): ')),
    };

    integrationRl.close();

    // Step 5: Install dependency groups
    const group1 = [
      'react-native-size-matters',
      'react-native-dotenv',
    ];

    const group2 = [
      '@react-navigation/native',
      '@react-navigation/stack',
      'react-native-gesture-handler',
      'react-native-reanimated',
      'react-native-worklets',
      'react-native-safe-area-context',
      'react-native-screens',
    ];

    const group3 = [
      'zustand',
      '@tanstack/react-query',
      'axios',
      'react-native-mmkv',
      'react-native-nitro-modules',
    ];

    // Optional integration dependencies
    const optionalDeps = [];
    if (integrations.firebase) {
      optionalDeps.push('@react-native-firebase/app', '@react-native-firebase/messaging', '@notifee/react-native');
    }
    if (integrations.permissions) {
      optionalDeps.push('react-native-permissions');
    }
    if (integrations.googleSignIn) {
      optionalDeps.push('@react-native-google-signin/google-signin');
    }
    if (integrations.payments) {
      optionalDeps.push('react-native-razorpay');
    }
    if (integrations.otaUpdates) {
      optionalDeps.push('react-native-code-push');
    }

    console.log(chalk.green(`📦 Installing UI & utility dependencies: ${group1.join(', ')}...`));
    await execa('npm', ['install', ...group1], { cwd: appPath, stdio: 'inherit' });

    console.log(chalk.green(`📦 Installing navigation & gesture dependencies: ${group2.join(', ')}...`));
    await execa('npm', ['install', ...group2], { cwd: appPath, stdio: 'inherit' });

    console.log(chalk.green(`📦 Installing state management & API dependencies: ${group3.join(', ')}...`));
    await execa('npm', ['instalcl', ...group3], { cwd: appPath, stdio: 'inherit' });

    if (optionalDeps.length > 0) {
      console.log(chalk.green(`📦 Installing optional integration dependencies: ${optionalDeps.join(', ')}...`));
      await execa('npm', ['install', ...optionalDeps], { cwd: appPath, stdio: 'inherit' });
    }

    // Step 6: Configure optional integrations
    if (integrations.firebase) {
      console.log(chalk.cyan('🔥 Configuring Firebase...'));
      
      // Create Firebase config file
      const firebaseConfigPath = path.join(appPath, 'src', 'config', 'firebase.ts');
      const firebaseConfigDir = path.dirname(firebaseConfigPath);
      await fs.ensureDir(firebaseConfigDir);
      
      const firebaseConfigContent = `import { initializeApp } from '@react-native-firebase/app';
import { getMessaging } from '@react-native-firebase/messaging';
import { apiKey, projectId, messagingSenderId, appId, authDomain } from '@env';

const credentials = { apiKey, projectId, messagingSenderId, appId, authDomain };

const app = initializeApp(credentials);

export const messaging = getMessaging(app);
`;

      await fs.writeFile(firebaseConfigPath, firebaseConfigContent, 'utf8');
      console.log(chalk.green('✅ Created Firebase configuration file'));

      // Create notification helpers
      const helpersDir = path.join(appPath, 'src', 'helpers');
      await fs.ensureDir(helpersDir);

      const createNotificationChannelContent = `import notifee, { AndroidImportance } from '@notifee/react-native';

export default async function createNotificationChannel() {
  await notifee.createChannel({
    id: 'push-notification',
    name: 'Push Notification',
    importance: AndroidImportance.HIGH,
  });
}
`;

      const permissionRequestContent = `import notifee from '@notifee/react-native';

export default async function requestNotificationPermission() {
  try {
    const result = await notifee.requestPermission();
    if (result.authorizationStatus === 0) return false;
    return true;
  } catch (error) {
    return false;
  }
}
`;

      await fs.writeFile(path.join(helpersDir, 'createNotificationChannel.ts'), createNotificationChannelContent, 'utf8');
      await fs.writeFile(path.join(helpersDir, 'permissionRequestHelpers.ts'), permissionRequestContent, 'utf8');
      console.log(chalk.green('✅ Created notification helper files'));

      // Update index.js for background message handler
      const indexJsPath = path.join(appPath, 'index.js');
      if (await fs.pathExists(indexJsPath)) {
        let indexContent = await fs.readFile(indexJsPath, 'utf8');
        const firebaseImport = `import { messaging } from './src/config/firebase';\n`;
        const backgroundHandler = `\nmessaging.setBackgroundMessageHandler(async (remoteMessage) => {
  console.log('Message handled in the background!', remoteMessage);
});\n\n`;
        
        // Add import after App import
        if (!indexContent.includes('from \'./src/config/firebase\'')) {
          indexContent = indexContent.replace(
            /import App from ['"]\.\/App['"];?/,
            `import App from './App';\n${firebaseImport}`
          );
        }
        
        // Add background handler before AppRegistry
        if (!indexContent.includes('setBackgroundMessageHandler')) {
          indexContent = indexContent.replace(
            /AppRegistry\.registerComponent/,
            `${backgroundHandler}AppRegistry.registerComponent`
          );
        }
        
        await fs.writeFile(indexJsPath, indexContent, 'utf8');
        console.log(chalk.green('✅ Updated index.js with Firebase background handler'));
      }

      // Update App.tsx for Firebase messaging
      const appTsxPath = path.join(appPath, 'App.tsx');
      if (await fs.pathExists(appTsxPath)) {
        let appContent = await fs.readFile(appTsxPath, 'utf8');
        
        const firebaseImports = `import { messaging } from './src/config/firebase';
import notifee from '@notifee/react-native';
import { LogBox } from 'react-native';
import createNotificationChannel from './src/helpers/createNotificationChannel';
import requestNotificationPermission from './src/helpers/permissionRequestHelpers';
`;

        // Add imports if not present
        if (!appContent.includes('from \'./src/config/firebase\'')) {
          const lastImportIndex = appContent.lastIndexOf('import');
          const lastImportLine = appContent.substring(lastImportIndex, appContent.indexOf('\n', lastImportIndex) + 1);
          appContent = appContent.replace(lastImportLine, `${lastImportLine}${firebaseImports}\n`);
        }

        // Add Firebase useEffect hooks before return statement
        const firebaseCode = `
  function handleDisplayNotification(id, title, body, imageUrl) {
    notifee.displayNotification({
      id,
      title,
      body,
      android: {
        channelId: 'push-notification',
        largeIcon: imageUrl,
      },
    });
  }

  async function fetchToken() {
    try {
      const token = await messaging.getToken();
      console.log('FCM Token:', token);
      const enabled = await requestNotificationPermission();
      if (enabled) {
        console.log('Notification permission granted.');
      } else {
        console.log('Notification permission denied.');
      }
    } catch (error) {
      console.error('Error fetching FCM token:', error);
    }
  }

  useEffect(() => {
    LogBox.ignoreLogs(['Warning: ...']);
    createNotificationChannel();
    fetchToken();
  }, []);

  useEffect(() => {
    const unsubscribe = messaging.onMessage(async (remoteMessage) => {
      const { title, body } = remoteMessage.notification;
      const { imageUrl } = remoteMessage.notification?.android;
      const { messageId } = remoteMessage;
      console.log('Notification received:', title);
      handleDisplayNotification(messageId, title, body, imageUrl);
    });
    return unsubscribe;
  }, []);
`;

        // Insert before return statement
        if (!appContent.includes('messaging.onMessage')) {
          appContent = appContent.replace(/(\s+return \()/, `${firebaseCode}$1`);
        }

        await fs.writeFile(appTsxPath, appContent, 'utf8');
        console.log(chalk.green('✅ Updated App.tsx with Firebase messaging'));
      }

      // Update Android build.gradle
      const androidBuildGradlePath = path.join(appPath, 'android', 'app', 'build.gradle');
      if (await fs.pathExists(androidBuildGradlePath)) {
        let gradleContent = await fs.readFile(androidBuildGradlePath, 'utf8');
        
        // Add Firebase BOM and Analytics if not present
        if (!gradleContent.includes('firebase-bom')) {
          const dependenciesMatch = gradleContent.match(/(dependencies\s*\{)/);
          if (dependenciesMatch) {
            const insertPoint = gradleContent.indexOf('}', dependenciesMatch.index);
            const firebaseDeps = `
    implementation platform('com.google.firebase:firebase-bom:34.7.0')
    implementation 'com.google.firebase:firebase-analytics'
`;
            gradleContent = gradleContent.slice(0, insertPoint) + firebaseDeps + gradleContent.slice(insertPoint);
          }
        }

        // Add Google Services plugin if not present
        if (!gradleContent.includes('com.google.gms.google-services')) {
          gradleContent += '\napply plugin: \'com.google.gms.google-services\'\n';
        }

        await fs.writeFile(androidBuildGradlePath, gradleContent, 'utf8');
        console.log(chalk.green('✅ Updated Android build.gradle for Firebase'));
      }

      // Update root build.gradle for Google Services classpath
      const rootBuildGradlePath = path.join(appPath, 'android', 'build.gradle');
      if (await fs.pathExists(rootBuildGradlePath)) {
        let rootGradleContent = await fs.readFile(rootBuildGradlePath, 'utf8');
        
        if (!rootGradleContent.includes('com.google.gms:google-services')) {
          const classpathMatch = rootGradleContent.match(/(dependencies\s*\{)/);
          if (classpathMatch) {
            const insertPoint = rootGradleContent.indexOf('}', classpathMatch.index);
            const googleServicesClasspath = `
        classpath('com.google.gms:google-services:4.4.4')
`;
            rootGradleContent = rootGradleContent.slice(0, insertPoint) + googleServicesClasspath + rootGradleContent.slice(insertPoint);
          }
        }

        await fs.writeFile(rootBuildGradlePath, rootGradleContent, 'utf8');
        console.log(chalk.green('✅ Updated root build.gradle for Google Services'));
      }

      console.log(chalk.yellow('\n⚠️  Firebase setup instructions:'));
      console.log(chalk.gray('   • Add Firebase credentials to .env file:'));
      console.log(chalk.gray('     FIREBASE_API_KEY=your_api_key'));
      console.log(chalk.gray('     FIREBASE_PROJECT_ID=your_project_id'));
      console.log(chalk.gray('     FIREBASE_MESSAGING_SENDER_ID=your_sender_id'));
      console.log(chalk.gray('     FIREBASE_APP_ID=your_app_id'));
      console.log(chalk.gray('     FIREBASE_AUTH_DOMAIN=your_auth_domain'));
      console.log(chalk.gray('   • Download google-services.json from Firebase Console'));
      console.log(chalk.gray('   • Place it in android/app/google-services.json'));
      console.log(chalk.gray('   • Download GoogleService-Info.plist from Firebase Console'));
      console.log(chalk.gray('   • Place it in ios/GoogleService-Info.plist'));
    }

    // Step 7: Configure deep linking (CLI requires direct native file modification)
    console.log(chalk.cyan('🔗 Setting up deep linking configuration...'));
    
    // Create readline interface for deep linking configuration
    const readline = require('readline');
    const deepLinkRl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    
    const askDeepLinkQuestion = (question) => {
      return new Promise((resolve) => {
        deepLinkRl.question(question, (answer) => {
          resolve(answer.trim());
        });
      });
    };
    
    const configureAppScheme = await askDeepLinkQuestion(chalk.cyan('📱 Do you want to configure a custom app scheme for deep linking? (y/N): '));
    let appScheme = null;
    let universalLinkDomain = null;
    
    if (configureAppScheme.toLowerCase() === 'y' || configureAppScheme.toLowerCase() === 'yes') {
      // Validate app scheme with retry logic
      do {
        appScheme = await askDeepLinkQuestion(chalk.cyan(`🔤 Enter your app scheme (e.g., "${appName.toLowerCase()}", "myapp"): `));
        
        if (appScheme && !validateAppScheme(appScheme)) {
          console.error(chalk.red('❌ Invalid app scheme!'));
          console.error(chalk.yellow('App scheme must:'));
          console.error(chalk.yellow('  - Start with a letter'));
          console.error(chalk.yellow('  - Be 3-20 characters long'));
          console.error(chalk.yellow('  - Contain only lowercase letters, numbers, and hyphens'));
          console.error(chalk.gray(`  Examples: ${appName.toLowerCase()}, myapp, my-app`));
          appScheme = null; // Reset to retry
        }
      } while (appScheme && !validateAppScheme(appScheme));
      
      if (appScheme) {
        const configureUniversalLinks = await askDeepLinkQuestion(chalk.cyan('🌐 Do you want to configure universal links? (y/N): '));
        
        if (configureUniversalLinks.toLowerCase() === 'y' || configureUniversalLinks.toLowerCase() === 'yes') {
          // Validate domain with retry logic
          do {
            universalLinkDomain = await askDeepLinkQuestion(chalk.cyan(`🔗 Enter your domain for universal links (e.g., "${appName.toLowerCase()}.com", "myapp.com"): `));
            
            if (universalLinkDomain && !validateDomain(universalLinkDomain)) {
              console.error(chalk.red('❌ Invalid domain!'));
              console.error(chalk.yellow('Domain must:'));
              console.error(chalk.yellow('  - Be a valid domain format'));
              console.error(chalk.yellow('  - Include a top-level domain (.com, .org, etc.)'));
              console.error(chalk.gray(`  Examples: ${appName.toLowerCase()}.com, mycompany.org, app.example.io`));
              universalLinkDomain = null; // Reset to retry
            }
          } while (universalLinkDomain && !validateDomain(universalLinkDomain));
        }
        
        console.log(chalk.cyan('⚙️  Configuring deep linking in native files...'));
        
        // Configure Android deep linking - modify AndroidManifest.xml
        const androidManifestPath = path.join(appPath, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
        if (await fs.pathExists(androidManifestPath)) {
          try {
            let manifestContent = await fs.readFile(androidManifestPath, 'utf8');
            
            // Find the main activity
            const activityRegex = /(<activity[\s\S]*?android:name="\.MainActivity"[\s\S]*?>)([\s\S]*?)(<\/activity>)/;
            const match = manifestContent.match(activityRegex);
            
            if (match) {
              let activityContent = match[2];
              
              // Build intent filters
              let intentFilters = '';
              
              // Add universal link intent filter if domain provided
              if (universalLinkDomain) {
                intentFilters += `\n        <intent-filter android:autoVerify="true">
            <action android:name="android.intent.action.VIEW" />
            <category android:name="android.intent.category.DEFAULT" />
            <category android:name="android.intent.category.BROWSABLE" />
            <data android:scheme="https" android:host="${universalLinkDomain}" />
        </intent-filter>`;
              }
              
              // Add custom scheme intent filter
              intentFilters += `\n        <intent-filter>
            <action android:name="android.intent.action.VIEW" />
            <category android:name="android.intent.category.DEFAULT" />
            <category android:name="android.intent.category.BROWSABLE" />
            <data android:scheme="${appScheme}" />
        </intent-filter>`;
              
              // Check if intent filters already exist to avoid duplicates
              if (!activityContent.includes(`android:scheme="${appScheme}"`)) {
                activityContent += intentFilters;
                
                // Replace the activity content in the manifest
                manifestContent = manifestContent.replace(match[0], match[1] + activityContent + match[3]);
                
                await fs.writeFile(androidManifestPath, manifestContent, 'utf8');
                console.log(chalk.green('✅ Android deep linking configured in AndroidManifest.xml'));
              } else {
                console.log(chalk.gray('✔ Android deep linking already configured'));
              }
            } else {
              console.log(chalk.yellow('⚠️  Could not find MainActivity in AndroidManifest.xml'));
            }
          } catch (error) {
            console.log(chalk.red('❌ Failed to configure Android deep linking:'), error.message);
          }
        } else {
          console.log(chalk.red('⚠ AndroidManifest.xml not found — skipping Android configuration'));
        }
        
        // Configure iOS deep linking - modify Info.plist
        const iosPlistPath = path.join(appPath, 'ios', appName, 'Info.plist');
        if (await fs.pathExists(iosPlistPath)) {
          try {
            let plistContent = await fs.readFile(iosPlistPath, 'utf8');
            
            // Add URL scheme configuration
            const urlSchemesConfig = `	<key>CFBundleURLTypes</key>
	<array>
		<dict>
			<key>CFBundleURLName</key>
			<string>${finalPackageName || appName.toLowerCase()}</string>
			<key>CFBundleURLSchemes</key>
			<array>
				<string>${appScheme}</string>
			</array>
		</dict>
	</array>`;
            
            // Check if URL schemes already exist
            if (!plistContent.includes('CFBundleURLTypes')) {
              // Insert before closing </dict></plist>
              const insertionPoint = plistContent.lastIndexOf('</dict>\n</plist>');
              if (insertionPoint !== -1) {
                plistContent = plistContent.slice(0, insertionPoint) + urlSchemesConfig + '\n' + plistContent.slice(insertionPoint);
                
                // Add associated domains for universal links if configured
                if (universalLinkDomain) {
                  const associatedDomainsConfig = `	<key>com.apple.developer.associated-domains</key>
	<array>
		<string>applinks:${universalLinkDomain}</string>
	</array>\n`;
                  
                  plistContent = plistContent.slice(0, insertionPoint) + associatedDomainsConfig + plistContent.slice(insertionPoint);
                }
                
                await fs.writeFile(iosPlistPath, plistContent, 'utf8');
                console.log(chalk.green('✅ iOS deep linking configured in Info.plist'));
              } else {
                console.log(chalk.yellow('⚠️  Could not find insertion point in Info.plist'));
              }
            } else {
              console.log(chalk.gray('✔ iOS URL schemes already configured'));
            }
            
            // Configure iOS associated domains entitlement for universal links
            if (universalLinkDomain) {
              const entitlementsPath = path.join(appPath, 'ios', appName, `${appName}.entitlements`);
              
              // Create or update entitlements file
              const entitlementsContent = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>com.apple.developer.associated-domains</key>
	<array>
		<string>applinks:${universalLinkDomain}</string>
	</array>
</dict>
</plist>`;
              
              await fs.writeFile(entitlementsPath, entitlementsContent, 'utf8');
              console.log(chalk.green('✅ iOS entitlements file created for universal links'));
              
              // Note: The user will need to add the entitlements file to Xcode project manually
              console.log(chalk.yellow('📝 Note: You need to add the .entitlements file to your Xcode project manually:'));
              console.log(chalk.gray(`   1. Open ${appName}.xcworkspace in Xcode`));
              console.log(chalk.gray(`   2. Right-click your project and select "Add Files to ${appName}"`));
              console.log(chalk.gray(`   3. Select ${appName}.entitlements from ios/${appName}/ folder`));
              console.log(chalk.gray(`   4. In Build Settings, set "Code Signing Entitlements" to ${appName}/${appName}.entitlements`));
            }
          } catch (error) {
            console.log(chalk.red('❌ Failed to configure iOS deep linking:'), error.message);
          }
        } else {
          console.log(chalk.red('⚠ Info.plist not found — skipping iOS configuration'));
        }
        
        console.log(chalk.green('✅ Deep linking configuration completed!'));
        if (appScheme) {
          console.log(chalk.gray(`   📱 App scheme: ${appScheme}://`));
        }
        if (universalLinkDomain) {
          console.log(chalk.gray(`   🌐 Universal links: https://${universalLinkDomain}`));
          console.log(chalk.yellow('   📝 Remember to upload apple-app-site-association file to your domain'));
        }
      }
    }
    
    // Close deep linking readline interface
    deepLinkRl.close();
    
    // Step 8: Configure git repository with custom initial commit
    console.log(chalk.cyan('📋 Setting up git repository...'));
    
    try {
      // Check if git is already initialized
      const gitPath = path.join(appPath, '.git');
      const hasGit = await fs.pathExists(gitPath);
      
      if (!hasGit) {
        // Initialize git repository
        await execa('git', ['init'], { cwd: appPath, stdio: 'pipe' });
      }
      
      // Add all files to git
      await execa('git', ['add', '.'], { cwd: appPath, stdio: 'pipe' });
      
      // Create initial commit with our custom message
      const commitConfigDetails = [];
      if (finalPackageName) {
        commitConfigDetails.push(`📦 Package: ${finalPackageName}`);
      }
      if (appScheme) {
        commitConfigDetails.push(`🔗 App Scheme: ${appScheme}://`);
      }
      if (universalLinkDomain) {
        commitConfigDetails.push(`🌐 Universal Links: https://${universalLinkDomain}`);
      }
      
      const configSection = commitConfigDetails.length > 0 
        ? `\n\n⚙️ Configuration:\n${commitConfigDetails.join('\n')}`
        : '';
      
      const commitMessage = `🎆 Initial commit: ${appName}

🚀 Generated and configured with cli-starter
✨ Includes: Navigation, Zustand, React Native Reanimated, UI components, build scripts, and more!
${configSection}

📎 Template: @kaushalstc/react-native-starter
🔗 Repository: https://github.com/kaushalSTC/react-native-starter

💡 Use 'npx @kaushalstc/react-native-starter' for latest version`;
      
      await execa('git', ['commit', '-m', commitMessage], { cwd: appPath, stdio: 'pipe' });
      
      console.log(chalk.green('✅ Git repository configured with custom initial commit'));
    } catch (error) {
      console.log(chalk.yellow('⚠️  Git configuration failed (this is optional):'), error.message);
      console.log(chalk.gray('   You can manually configure git later'));
    }
    
    // Step 9: Clean up template files
    console.log(chalk.cyan('🧹 Cleaning up template files...'));
    const packageJsonTemplatePath = path.join(appPath, 'package.json.template');
    if (await fs.pathExists(packageJsonTemplatePath)) {
      await fs.remove(packageJsonTemplatePath);
      console.log(chalk.gray('   ✓ Removed package.json.template'));
    }

    console.log(chalk.green(`\n✅ Project '${appName}' is ready! 🚀`));

    // Change to project directory
    process.chdir(appPath);
    console.log(chalk.cyan(`\n📁 Changed to project directory: ${appName}`));
    
    const dirContents = await fs.readdir(appPath);
    console.log(chalk.cyan('Project contents:'));
    dirContents.forEach(item => console.log('  -', item));

    // Prompt for CocoaPods installation on macOS
    const os = require('os');
    if (os.platform() === 'darwin') {
      console.log(chalk.yellow('\n🍎 Detected macOS - iOS development available'));
      
      // Simple prompt using readline
      const readline = require('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      const installPods = await new Promise((resolve) => {
        rl.question(chalk.cyan('📱 Install CocoaPods dependencies now? (y/N): '), (answer) => {
          rl.close();
          resolve(answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes');
        });
      });
      
      if (installPods) {
        try {
          console.log(chalk.cyan('\n📦 Installing CocoaPods dependencies...'));
          await execa('npx', ['pod-install'], { cwd: appPath, stdio: 'inherit' });
          console.log(chalk.green('✅ CocoaPods installation completed!'));
        } catch (error) {
          console.log(chalk.red('❌ CocoaPods installation failed. You can run it manually later:'));
          console.log(chalk.yellow('npx pod-install'));
        }
      }
    }

    // Provide user instructions
    console.log(chalk.yellow(`\n🚀 Next steps:`));
    console.log(chalk.yellow(`1. To run on iOS: npx react-native run-ios`));
    console.log(chalk.yellow(`2. To run on Android: npx react-native run-android`));
    console.log(chalk.yellow(`3. To start Metro bundler: npm start`));
    
    console.log(chalk.cyan(`\n🏢 Available NPM Scripts:`));
    console.log(chalk.gray(`• Development: npm start, npm run android, npm run ios`));
    console.log(chalk.gray(`• Building: npm run build:android, npm run build:ios`));
    console.log(chalk.gray(`• Cleaning: npm run clean, npm run clean:android, npm run clean:ios`));
    console.log(chalk.gray(`• Debugging: npm run flipper, npm run log:android, npm run log:ios`));
    
    console.log(chalk.cyan(`\n📋 Troubleshooting Common Issues:`));
    
    console.log(chalk.yellow('🔧 Dependency Installation Issues:'));
    console.log(chalk.gray('• If packages are missing or corrupted, run: rm -rf node_modules package-lock.json && npm install'));
    console.log(chalk.gray('• For npm permission errors, try: npm cache clean --force'));
    
    console.log(chalk.yellow('\n🍎 iOS/CocoaPods Issues:'));
    console.log(chalk.gray('• Worklet errors: Ensure babel.config.js includes react-native-worklets/plugin'));
    console.log(chalk.gray('• Pod install fails: cd ios && pod install --repo-update'));
    console.log(chalk.gray('• Clean iOS build: cd ios && rm -rf Pods Podfile.lock && pod install'));
    console.log(chalk.gray('• Xcode build failures: Clean build folder (Cmd+Shift+K) and rebuild'));
    if (os.platform() !== 'darwin') {
      console.log(chalk.gray('• Note: CocoaPods requires macOS. Run: npx pod-install (on macOS only)'));
    }
    
    console.log(chalk.yellow('\n🤖 Android Issues:'));
    console.log(chalk.gray('• Gradle build fails: cd android && ./gradlew clean'));
    console.log(chalk.gray('• Metro bundler issues: npx react-native start --reset-cache'));
    console.log(chalk.gray('• ADB device not found: Enable USB debugging and check adb devices'));
    
    console.log(chalk.yellow('\n📦 Metro/Bundler Issues:'));
    console.log(chalk.gray('• Clear Metro cache: npx react-native start --reset-cache'));
    console.log(chalk.gray('• Port 8081 in use: npx react-native start --port=8082'));
    console.log(chalk.gray('• Transform errors: rm -rf node_modules && npm install'));
    console.log(chalk.gray('• TypeScript errors: Ensure tsconfig.json has "jsx": "react-jsx"'));
    
    console.log(chalk.yellow('\n🔗 Deep Linking Issues (if configured):'));
    if (appScheme) {
      console.log(chalk.gray(`• Test custom scheme: ${appScheme}://test`));
    } else {
      console.log(chalk.gray('• Test custom scheme: your-app-scheme://test'));
    }
    console.log(chalk.gray('• Android: Check AndroidManifest.xml intent filters are correctly formatted'));
    console.log(chalk.gray('• iOS: Verify Info.plist CFBundleURLTypes configuration'));
    console.log(chalk.gray('• Universal links: Ensure apple-app-site-association file is uploaded to your domain'));
    
    console.log(chalk.yellow('\n🧩 Environment Variables:'));
    console.log(chalk.gray('• Create .env file in project root for environment variables'));
    console.log(chalk.gray('• Access in code: import Config from "react-native-dotenv"'));
    console.log(chalk.gray('• Restart Metro after changing .env: npm start --reset-cache'));
    
    // Show integration summary
    const selectedIntegrations = Object.entries(integrations)
      .filter(([_, selected]) => selected)
      .map(([name]) => name);
    
    if (selectedIntegrations.length > 0) {
      console.log(chalk.cyan('\n🔌 Selected Integrations:'));
      selectedIntegrations.forEach(integration => {
        const emoji = {
          firebase: '🔥',
          permissions: '🔐',
          googleSignIn: '🔑',
          payments: '💳',
          otaUpdates: '📦',
        }[integration] || '✅';
        console.log(chalk.gray(`   ${emoji} ${integration.charAt(0).toUpperCase() + integration.slice(1)}`));
      });
    } else {
      console.log(chalk.gray('\n💡 No optional integrations selected. You can add them later if needed.'));
    }

    console.log(chalk.cyan('\n💬 Need Help? Visit: https://github.com/kaushalSTC/react-native-starter/issues'));
    console.log(chalk.gray('For React Native specific issues: https://reactnative.dev/docs/troubleshooting'));
  } catch (err) {
    console.error(chalk.red('❌ An error occurred:'), err);
    process.exit(1);
  }
}

run();
