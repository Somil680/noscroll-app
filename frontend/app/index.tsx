import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import StatCard from '../components/StatCard';
import AppCard from '../components/AppCard';
import NoScrollNative from '../modules/noscroll-native';

export default function Index() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [nativeAvailable, setNativeAvailable] = useState(false);
  const [accessibilityEnabled, setAccessibilityEnabled] = useState(false);
  
  const {
    apps,
    isFirstLaunch,
    isMonitoring,
    setMonitoring,
    setAppEnabled,
    getTodayStats,
    loadFromStorage,
  } = useAppStore();

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    if (isMonitoring && nativeAvailable && accessibilityEnabled) {
      startNativeMonitoring();
    } else if (!isMonitoring && nativeAvailable) {
      NoScrollNative.stopMonitoring();
    }
  }, [isMonitoring, nativeAvailable, accessibilityEnabled]);

  const initializeApp = async () => {
    await loadFromStorage();
    
    if (isFirstLaunch) {
      setLoading(false);
      router.replace('/onboarding');
      return;
    }

    // Check native module availability
    const available = NoScrollNative.isAvailable();
    setNativeAvailable(available);

    if (available) {
      const a11yEnabled = await NoScrollNative.isAccessibilityServiceEnabled();
      setAccessibilityEnabled(a11yEnabled);
      
      if (!a11yEnabled) {
        // Show one-time prompt to enable accessibility
        setTimeout(() => {
          Alert.alert(
            'Setup Required',
            'Enable Accessibility Service to start protecting yourself from doom scrolling.',
            [
              { text: 'Later', style: 'cancel' },
              { 
                text: 'Enable Now',
                onPress: () => router.push('/permissions-setup')
              }
            ]
          );
        }, 1000);
      }
    }

    setLoading(false);
  };

  const startNativeMonitoring = () => {
    const appList = Object.values(apps);
    const config = {
      apps: appList.map(app => ({
        packageName: app.name === 'instagram' 
          ? 'com.instagram.android' 
          : 'com.google.android.youtube',
        enabled: app.enabled,
        timeLimit: app.timeLimit * 60, // Convert minutes to seconds
      }))
    };
    
    NoScrollNative.startMonitoring(config);
  };

  const handleToggleMonitoring = async () => {
    if (!isMonitoring) {
      // Starting monitoring
      if (nativeAvailable) {
        const a11yEnabled = await NoScrollNative.isAccessibilityServiceEnabled();
        if (!a11yEnabled) {
          Alert.alert(
            'Accessibility Service Required',
            'Please enable the Accessibility Service first to start monitoring.',
            [
              { text: 'Cancel', style: 'cancel' },
              { 
                text: 'Enable',
                onPress: () => router.push('/permissions-setup')
              }
            ]
          );
          return;
        }
        setAccessibilityEnabled(true);
      }
    }
    
    setMonitoring(!isMonitoring);
  };

  const todayStats = getTodayStats();
  const appList = Object.values(apps);
  const activeApps = appList.filter(app => app.enabled).length;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>NoScroll</Text>
            <Text style={styles.subtitle}>Take back your time</Text>
          </View>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => router.push('/settings')}
          >
            <Ionicons name="settings-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Accessibility Warning */}
        {nativeAvailable && !accessibilityEnabled && (
          <TouchableOpacity 
            style={styles.warningCard}
            onPress={() => router.push('/permissions-setup')}
          >
            <Ionicons name="warning" size={24} color="#FF9800" />
            <View style={styles.warningContent}>
              <Text style={styles.warningTitle}>Setup Required</Text>
              <Text style={styles.warningText}>
                Enable Accessibility Service to start blocking
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#FF9800" />
          </TouchableOpacity>
        )}

        {/* Monitoring Status */}
        <View style={[styles.statusCard, isMonitoring ? styles.activeStatus : styles.inactiveStatus]}>
          <View style={styles.statusHeader}>
            <View style={[styles.statusDot, isMonitoring ? styles.activeDot : styles.inactiveDot]} />
            <Text style={styles.statusText}>
              {isMonitoring ? 'Protection Active' : 'Protection Paused'}
            </Text>
            {nativeAvailable && accessibilityEnabled && isMonitoring && (
              <View style={styles.nativeBadge}>
                <Text style={styles.nativeBadgeText}>LIVE</Text>
              </View>
            )}
          </View>
          <TouchableOpacity
            style={[styles.toggleButton, isMonitoring ? styles.pauseButton : styles.startButton]}
            onPress={handleToggleMonitoring}
          >
            <Ionicons
              name={isMonitoring ? 'pause' : 'play'}
              size={20}
              color="#fff"
            />
            <Text style={styles.toggleButtonText}>
              {isMonitoring ? 'Pause' : 'Start'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Mode Indicator */}
        <View style={styles.modeIndicator}>
          <Ionicons 
            name={nativeAvailable && accessibilityEnabled ? 'hardware-chip' : 'eye-outline'} 
            size={16} 
            color="#888" 
          />
          <Text style={styles.modeText}>
            {nativeAvailable && accessibilityEnabled 
              ? 'Native blocking enabled' 
              : nativeAvailable
                ? 'Enable Accessibility for native blocking'
                : 'Preview mode only (Android only for full features)'}
          </Text>
        </View>

        {/* Today's Stats */}
        <Text style={styles.sectionTitle}>Today's Progress</Text>
        <View style={styles.statsContainer}>
          <StatCard
            icon="time-outline"
            label="Time Saved"
            value={`${todayStats.timeSaved}m`}
            color="#4CAF50"
          />
          <StatCard
            icon="shield-checkmark-outline"
            label="Blocks"
            value={todayStats.blockCount}
            color="#2196F3"
          />
        </View>

        <View style={styles.statsContainer}>
          <StatCard
            icon="apps-outline"
            label="Active Apps"
            value={activeApps}
            color="#FF9800"
          />
          <StatCard
            icon="trending-up-outline"
            label="Streak"
            value="0d"
            color="#9C27B0"
          />
        </View>

        {/* Protected Apps */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Protected Apps</Text>
          <TouchableOpacity onPress={() => router.push('/settings')}>
            <Text style={styles.viewAllText}>Configure</Text>
          </TouchableOpacity>
        </View>

        {appList.map((app) => (
          <AppCard
            key={app.name}
            app={app}
            onToggle={(enabled) => setAppEnabled(app.name, enabled)}
            onPress={() => router.push(`/app-detail?app=${app.name}`)}
          />
        ))}

        {/* Test Blocking Button - Only show in preview mode */}
        {(!nativeAvailable || !accessibilityEnabled) && (
          <TouchableOpacity
            style={styles.testButton}
            onPress={() => router.push('/simulate')}
          >
            <Ionicons name="eye-outline" size={20} color="#fff" />
            <Text style={styles.testButtonText}>Preview Blocking Screen</Text>
          </TouchableOpacity>
        )}

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0c0c0c',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0c0c0c',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  settingsButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#4a4a2a',
    gap: 12,
  },
  warningContent: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9800',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 14,
    color: '#888',
  },
  statusCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
  },
  activeStatus: {
    backgroundColor: '#1a3a1a',
    borderColor: '#4CAF50',
  },
  inactiveStatus: {
    backgroundColor: '#1a1a1a',
    borderColor: '#333',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  activeDot: {
    backgroundColor: '#4CAF50',
  },
  inactiveDot: {
    backgroundColor: '#666',
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    flex: 1,
  },
  nativeBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  nativeBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  pauseButton: {
    backgroundColor: '#333',
  },
  toggleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  modeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    marginBottom: 16,
  },
  modeText: {
    fontSize: 12,
    color: '#888',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    gap: 8,
  },
  testButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  bottomPadding: {
    height: 32,
  },
});