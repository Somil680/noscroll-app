import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAppStore } from '../store/useAppStore';
import TimeLimitPicker from '../components/TimeLimitPicker';

export default function AppDetail() {
  const router = useRouter();
  const { app: appName } = useLocalSearchParams();
  const { apps, setAppTimeLimit, setAppEnabled } = useAppStore();
  
  const app = apps[appName as string];
  const [timeLimit, setTimeLimit] = useState(app?.timeLimit || 5);

  useEffect(() => {
    if (app) {
      setTimeLimit(app.timeLimit);
    }
  }, [app]);

  if (!app) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>App not found</Text>
      </SafeAreaView>
    );
  }

  const handleSave = () => {
    setAppTimeLimit(app.name, timeLimit);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>{app.displayName}</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* App Icon */}
        <View style={styles.appIconContainer}>
          <View style={styles.iconCircle}>
            <Ionicons name={app.icon as any} size={64} color="#fff" />
          </View>
          <Text style={styles.appName}>{app.displayName}</Text>
        </View>

        {/* Enable/Disable */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Protection Status</Text>
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <View>
                <Text style={styles.cardLabel}>Enable Protection</Text>
                <Text style={styles.cardDescription}>
                  Monitor and limit time on this app
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.statusButton, app.enabled ? styles.enabledButton : styles.disabledButton]}
                onPress={() => setAppEnabled(app.name, !app.enabled)}
              >
                <Ionicons
                  name={app.enabled ? 'shield-checkmark' : 'shield-outline'}
                  size={20}
                  color="#fff"
                />
                <Text style={styles.statusButtonText}>
                  {app.enabled ? 'Enabled' : 'Disabled'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Time Limit */}
        {app.enabled && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Daily Time Limit</Text>
            <View style={styles.card}>
              <Text style={styles.cardDescription}>
                Set how long you want to spend on {app.displayName} per session
              </Text>
              <View style={styles.pickerContainer}>
                <TimeLimitPicker
                  value={timeLimit}
                  onChange={setTimeLimit}
                  min={1}
                  max={30}
                />
              </View>
            </View>
          </View>
        )}

        {/* How it works */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          <View style={styles.card}>
            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Detection</Text>
                <Text style={styles.stepDescription}>
                  NoScroll monitors when you open {app.displayName}
                </Text>
              </View>
            </View>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Timer Starts</Text>
                <Text style={styles.stepDescription}>
                  A timer counts your time spent viewing content
                </Text>
              </View>
            </View>

            <View style={styles.stepContainer}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>Auto Redirect</Text>
                <Text style={styles.stepDescription}>
                  When limit is reached, you're redirected away automatically
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Ionicons name="checkmark" size={20} color="#fff" />
          <Text style={styles.saveButtonText}>Save Changes</Text>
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
  appIconContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#2a2a2a',
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
    marginBottom: 16,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  enabledButton: {
    backgroundColor: '#4CAF50',
  },
  disabledButton: {
    backgroundColor: '#333',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  pickerContainer: {
    paddingVertical: 24,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 16,
    gap: 8,
    marginTop: 16,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  errorText: {
    fontSize: 18,
    color: '#888',
    textAlign: 'center',
    marginTop: 50,
  },
  bottomPadding: {
    height: 32,
  },
});