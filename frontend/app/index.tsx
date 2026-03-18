import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import StatCard from '../components/StatCard';
import AppCard from '../components/AppCard';

export default function Index() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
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
    loadFromStorage().then(() => {
      setLoading(false);
      if (isFirstLaunch) {
        router.replace('/onboarding');
      }
    });
  }, []);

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

        {/* Monitoring Status */}
        <View style={[styles.statusCard, isMonitoring ? styles.activeStatus : styles.inactiveStatus]}>
          <View style={styles.statusHeader}>
            <View style={[styles.statusDot, isMonitoring ? styles.activeDot : styles.inactiveDot]} />
            <Text style={styles.statusText}>
              {isMonitoring ? 'Protection Active' : 'Protection Paused'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.toggleButton, isMonitoring ? styles.pauseButton : styles.startButton]}
            onPress={() => setMonitoring(!isMonitoring)}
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

        {/* Test Blocking Button */}
        <TouchableOpacity
          style={styles.testButton}
          onPress={() => router.push('/simulate')}
        >
          <Ionicons name="eye-outline" size={20} color="#fff" />
          <Text style={styles.testButtonText}>Preview Blocking Screen</Text>
        </TouchableOpacity>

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
    marginBottom: 24,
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
  statusCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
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