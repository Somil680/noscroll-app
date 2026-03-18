const { withAndroidManifest, withStringsXml } = require('@expo/config-plugins');

/**
 * Config plugin to add Accessibility Service to Android manifest
 */
module.exports = function withAccessibilityService(config) {
  // Add Android manifest modifications
  config = withAndroidManifest(config, (config) => {
    const { manifest } = config.modResults;

    // Ensure application array exists
    if (!manifest.application) {
      manifest.application = [{}];
    }

    const application = manifest.application[0];

    // Initialize service array if it doesn't exist
    if (!application.service) {
      application.service = [];
    }

    // Add Accessibility Service
    const accessibilityService = {
      '$': {
        'android:name': '.NoScrollAccessibilityService',
        'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE',
        'android:exported': 'false',
        'android:label': 'NoScroll Protection Service'
      },
      'intent-filter': [{
        'action': [{
          '$': { 'android:name': 'android.accessibilityservice.AccessibilityService' }
        }]
      }],
      'meta-data': [{
        '$': {
          'android:name': 'android.accessibilityservice',
          'android:resource': '@xml/accessibility_service_config'
        }
      }]
    };

    // Check if service already exists
    const existingService = application.service.find(
      (service) => service.$?.['android:name'] === '.NoScrollAccessibilityService'
    );

    if (!existingService) {
      application.service.push(accessibilityService);
    }

    // Add permissions
    if (!manifest['uses-permission']) {
      manifest['uses-permission'] = [];
    }

    const permissions = [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.PACKAGE_USAGE_STATS'
    ];

    permissions.forEach(permission => {
      const exists = manifest['uses-permission'].some(
        (perm) => perm.$?.['android:name'] === permission
      );
      if (!exists) {
        manifest['uses-permission'].push({
          '$': { 'android:name': permission }
        });
      }
    });

    return config;
  });

  // Add string resources
  config = withStringsXml(config, (config) => {
    const strings = config.modResults;
    
    const stringResources = [
      { name: 'accessibility_service_label', value: 'NoScroll Protection' },
      { name: 'accessibility_service_description', value: 'Monitors and limits time spent on Instagram Reels and YouTube Shorts' }
    ];

    stringResources.forEach(({ name, value }) => {
      const exists = strings.resources.string.some((str) => str.$.name === name);
      if (!exists) {
        strings.resources.string.push({
          $: { name },
          _: value
        });
      }
    });

    return config;
  });

  return config;
};