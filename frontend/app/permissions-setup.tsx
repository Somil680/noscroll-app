import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import NoScrollNative from '../modules/noscroll-native';

export default function PermissionsSetup() {
  const router = useRouter();
  const [accessibilityEnabled, setAccessibilityEnabled] = useState(false);
  const [overlayEnabled, setOverlayEnabled] = useState(false);
  const [checkingPermissions, setCheckingPermissions] = useState(true);

  useEffect(() {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    setCheckingPermissions(true);
    
    if (NoScrollNative.isAvailable()) {
      const a11yEnabled = await NoScrollNative.isAccessibilityServiceEnabled();
      const overlayAllowed = await NoScrollNative.checkOverlayPermission();
      
      setAccessibilityEnabled(a11yEnabled);
      setOverlayEnabled(overlayAllowed);
    }
    
    setCheckingPermissions(false);
  };

  const handleAccessibilitySetup = () => {
    if (!NoScrollNative.isAvailable()) {
      Alert.alert('Not Available', 'This feature is only available on Android devices.');
      return;
    }

    Alert.alert(
      'Enable Accessibility Service',
      'You\'ll be taken to Android Settings. Please:\n\n1. Find "NoScroll Protection Service"\n2. Toggle it ON\n3. Confirm any prompts\n4. Return to this app',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: () => {
            NoScrollNative.openAccessibilitySettings();
            // Recheck after a delay
            setTimeout(() => checkPermissions(), 2000);
          }
        }
      ]
    );
  };

  const handleOverlayPermission = () => {
    if (!NoScrollNative.isAvailable()) {
      Alert.alert('Not Available', 'This feature is only available on Android devices.');
      return;
    }

    Alert.alert(
      'Display Over Other Apps',
      'You\'ll be taken to Android Settings. Please toggle "Display over other apps" ON and return.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: () => {
            NoScrollNative.requestOverlayPermission();
            setTimeout(() => checkPermissions(), 2000);
          }
        }
      ]
    );
  };

  const handleContinue = () => {
    if (!accessibilityEnabled) {
      Alert.alert(
        'Permission Required',
        'Accessibility Service must be enabled for NoScroll to work.',
        [{ text: 'OK' }]
      );
      return;
    }

    router.replace('/');
  };

  const allPermissionsGranted = accessibilityEnabled && overlayEnabled;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="shield-checkmark" size={64} color="#4CAF50" />
          </View>
          <Text style={styles.title}>Setup Permissions</Text>
          <Text style={styles.subtitle}>
            NoScroll needs these permissions to protect you from doom scrolling
          </Text>
        </View>

        {/* Accessibility Service */}
        <View style={styles.permissionCard}>
          <View style={styles.permissionHeader}>
            <View style={styles.permissionIcon}>
              <Ionicons
                name={accessibilityEnabled ? 'checkmark-circle' : 'eye-outline'}
                size={32}
                color={accessibilityEnabled ? '#4CAF50' : '#FF9800'}
              />
            </View>
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionTitle}>Accessibility Service</Text>
              <Text style={styles.permissionStatus}>
                {accessibilityEnabled ? 'Enabled ✓' : 'Required'}
              </Text>
            </View>
          </View>

          <Text style={styles.permissionDescription}>
            Allows NoScroll to detect when you're viewing Reels or Shorts and monitor your usage time.
          </Text>

          {!accessibilityEnabled && (
            <TouchableOpacity
              style={styles.setupButton}
              onPress={handleAccessibilitySetup}
            >
              <Text style={styles.setupButtonText}>Enable in Settings</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          )}

          <View style={styles.securityNote}>
            <Ionicons name="lock-closed" size={16} color="#888" />
            <Text style={styles.securityNoteText}>
              NoScroll only monitors Instagram and YouTube. No personal data is collected.
            </Text>
          </View>
        </View>

        {/* Overlay Permission */}
        <View style={styles.permissionCard}>
          <View style={styles.permissionHeader}>
            <View style={styles.permissionIcon}>
              <Ionicons
                name={overlayEnabled ? 'checkmark-circle' : 'layers-outline'}
                size={32}
                color={overlayEnabled ? '#4CAF50' : '#2196F3'}
              />
            </View>
            <View style={styles.permissionInfo}>
              <Text style={styles.permissionTitle}>Display Over Apps</Text>
              <Text style={styles.permissionStatus}>
                {overlayEnabled ? 'Enabled ✓' : 'Recommended'}
              </Text>
            </View>
          </View>

          <Text style={styles.permissionDescription}>
            Allows NoScroll to show the blocking screen when your time limit is reached.
          </Text>

          {!overlayEnabled && (
            <TouchableOpacity
              style={[styles.setupButton, styles.setupButtonSecondary]}
              onPress={handleOverlayPermission}
            >
              <Text style={styles.setupButtonText}>Enable in Settings</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        {/* Refresh Button */}
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={checkPermissions}
          disabled={checkingPermissions}
        >
          <Ionicons
            name="refresh"
            size={20}
            color="#888"
            style={{ marginRight: 8 }}
          />
          <Text style={styles.refreshButtonText}>
            {checkingPermissions ? 'Checking...' : 'Refresh Status'}
          </Text>
        </TouchableOpacity>

        {/* Continue Button */}
        <TouchableOpacity
          style={[
            styles.continueButton,
            allPermissionsGranted ? styles.continueButtonActive : styles.continueButtonDisabled
          ]}
          onPress={handleContinue}
          disabled={!accessibilityEnabled}
        >
          <Text style={styles.continueButtonText}>
            {allPermissionsGranted ? 'Start Protecting' : 'Enable Accessibility First'}
          </Text>
          {allPermissionsGranted && (
            <Ionicons name="checkmark" size={24} color="#fff" />
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.skipButton} onPress={() => router.replace('/')}>
          <Text style={styles.skipButtonText}>Skip for now</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0c0c',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1a3a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    lineHeight: 24,
  },
  permissionCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  permissionHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  permissionIcon: {
    marginRight: 16,
  },
  permissionInfo: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  permissionStatus: {
    fontSize: 14,
    color: '#888',
  },
  permissionDescription: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
    marginBottom: 16,
  },
  setupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9800',
    padding: 14,
    borderRadius: 12,
    gap: 8,
    marginBottom: 12,
  },
  setupButtonSecondary: {
    backgroundColor: '#2196F3',
  },
  setupButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#0a0a0a',
    padding: 12,
    borderRadius: 8,
  },
  securityNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#888',
    lineHeight: 18,
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    marginTop: 8,
    marginBottom: 24,
  },
  refreshButtonText: {
    fontSize: 14,
    color: '#888',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 16,
    gap: 8,
  },
  continueButtonActive: {
    backgroundColor: '#4CAF50',
  },
  continueButtonDisabled: {
    backgroundColor: '#333',
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  skipButton: {
    alignItems: 'center',
    padding: 16,
    marginTop: 8,
  },
  skipButtonText: {
    fontSize: 14,
    color: '#666',
  },
});