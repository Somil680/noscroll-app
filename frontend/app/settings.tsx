import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import AppCard from '../components/AppCard';

export default function Settings() {
  const router = useRouter();
  const { apps, setAppEnabled } = useAppStore();
  const appList = Object.values(apps);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Apps Section */}
        <Text style={styles.sectionTitle}>Protected Apps</Text>
        <Text style={styles.sectionDescription}>
          Configure time limits for each app. Tap on an app to adjust its settings.
        </Text>

        {appList.map((app) => (
          <AppCard
            key={app.name}
            app={app}
            onToggle={(enabled) => setAppEnabled(app.name, enabled)}
            onPress={() => router.push(`/app-detail?app=${app.name}`)}
          />
        ))}

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoIconContainer}>
            <Ionicons name="information-circle" size={24} color="#2196F3" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>How it works</Text>
            <Text style={styles.infoText}>
              When enabled, NoScroll will monitor your usage of Reels and Shorts. After reaching your set time limit, you'll be automatically redirected away.
            </Text>
          </View>
        </View>

        {/* Permissions Section */}
        <Text style={styles.sectionTitle}>Permissions Required</Text>
        <View style={styles.permissionCard}>
          <View style={styles.permissionItem}>
            <Ionicons name="eye-outline" size={20} color="#FF9800" />
            <Text style={styles.permissionText}>Accessibility Service</Text>
          </View>
          <Text style={styles.permissionDescription}>
            Required to detect when you're viewing Reels or Shorts
          </Text>
        </View>

        <View style={styles.permissionCard}>
          <View style={styles.permissionItem}>
            <Ionicons name="layers-outline" size={20} color="#4CAF50" />
            <Text style={styles.permissionText}>Display Over Apps</Text>
          </View>
          <Text style={styles.permissionDescription}>
            Required to show blocking screen when limit is reached
          </Text>
        </View>

        {/* Note */}
        <View style={styles.noteCard}>
          <Text style={styles.noteText}>
            📱 Phase 1: This is currently a demo showing the UI and experience. Native blocking functionality will be added in Phase 2.
          </Text>
        </View>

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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#888',
    marginBottom: 16,
    lineHeight: 20,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  infoIconContainer: {
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
  },
  permissionCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  permissionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  permissionDescription: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
  },
  noteCard: {
    backgroundColor: '#1a2a3a',
    borderRadius: 12,
    padding: 16,
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#2a4a6a',
  },
  noteText: {
    fontSize: 14,
    color: '#88aacc',
    lineHeight: 20,
  },
  bottomPadding: {
    height: 32,
  },
});