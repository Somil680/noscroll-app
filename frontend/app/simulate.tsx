import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppStore } from '../store/useAppStore';

export default function Simulate() {
  const router = useRouter();
  const { addBlockEvent } = useAppStore();
  const [timeSpent, setTimeSpent] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [selectedApp, setSelectedApp] = useState<'instagram' | 'youtube'>('instagram');
  const fadeAnim = useState(new Animated.Value(1))[0];
  const scaleAnim = useState(new Animated.Value(1))[0];

  const { apps } = useAppStore();
  const currentApp = apps[selectedApp];
  const timeLimit = currentApp?.timeLimit || 5;

  useEffect(() => {
    if (!currentApp?.enabled || isBlocked) return;

    const interval = setInterval(() => {
      setTimeSpent((prev) => {
        const newTime = prev + 1;
        if (newTime >= timeLimit * 60) {
          // Convert minutes to seconds
          setIsBlocked(true);
          addBlockEvent(selectedApp, timeLimit);
          showBlockAnimation();
          clearInterval(interval);
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [selectedApp, isBlocked, timeLimit, currentApp?.enabled]);

  const showBlockAnimation = () => {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const resetSimulation = () => {
    setTimeSpent(0);
    setIsBlocked(false);
    fadeAnim.setValue(1);
    scaleAnim.setValue(1);
  };

  const handleGoBack = () => {
    addBlockEvent(selectedApp, Math.floor(timeSpent / 60));
    router.back();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = Math.min((timeSpent / (timeLimit * 60)) * 100, 100);

  if (!currentApp?.enabled) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.centerContent}>
          <Ionicons name="ban-outline" size={80} color="#888" />
          <Text style={styles.disabledTitle}>Protection Disabled</Text>
          <Text style={styles.disabledText}>
            Enable protection for {currentApp?.displayName} in settings to use this feature.
          </Text>
          <TouchableOpacity style={styles.settingsButton} onPress={() => router.push('/settings')}>
            <Text style={styles.settingsButtonText}>Go to Settings</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Preview Mode</Text>
        <View style={styles.placeholder} />
      </View>

      {!isBlocked ? (
        <View style={styles.content}>
          {/* App Selector */}
          <View style={styles.appSelector}>
            <TouchableOpacity
              style={[
                styles.appButton,
                selectedApp === 'instagram' && styles.appButtonActive,
              ]}
              onPress={() => {
                setSelectedApp('instagram');
                resetSimulation();
              }}
            >
              <Ionicons
                name="logo-instagram"
                size={24}
                color={selectedApp === 'instagram' ? '#fff' : '#666'}
              />
              <Text
                style={[
                  styles.appButtonText,
                  selectedApp === 'instagram' && styles.appButtonTextActive,
                ]}
              >
                Instagram
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.appButton,
                selectedApp === 'youtube' && styles.appButtonActive,
              ]}
              onPress={() => {
                setSelectedApp('youtube');
                resetSimulation();
              }}
            >
              <Ionicons
                name="logo-youtube"
                size={24}
                color={selectedApp === 'youtube' ? '#fff' : '#666'}
              />
              <Text
                style={[
                  styles.appButtonText,
                  selectedApp === 'youtube' && styles.appButtonTextActive,
                ]}
              >
                YouTube
              </Text>
            </TouchableOpacity>
          </View>

          {/* Mock Reels/Shorts Content */}
          <View style={styles.mockContent}>
            <View style={styles.mockHeader}>
              <Ionicons name={currentApp.icon as any} size={32} color="#fff" />
              <Text style={styles.mockTitle}>
                {selectedApp === 'instagram' ? 'Reels' : 'Shorts'}
              </Text>
            </View>

            <View style={styles.mockVideo}>
              <Ionicons name="play-circle-outline" size={80} color="#666" />
              <Text style={styles.mockVideoText}>Simulated Video Content</Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <View style={styles.timeInfo}>
                <Text style={styles.timeText}>{formatTime(timeSpent)}</Text>
                <Text style={styles.timeLimitText}>
                  / {timeLimit} min{timeLimit > 1 ? 's' : ''}
                </Text>
              </View>
            </View>

            <View style={styles.warningCard}>
              <Ionicons name="information-circle" size={20} color="#FF9800" />
              <Text style={styles.warningText}>
                This is a simulation. When time reaches {timeLimit} minute{timeLimit > 1 ? 's' : ''}, you'll see the blocking screen.
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.skipButton} onPress={() => setTimeSpent(timeLimit * 60)}>
            <Text style={styles.skipButtonText}>Skip to Block Screen</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Animated.View
          style={[
            styles.blockScreen,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={styles.blockIcon}>
            <Ionicons name="shield-checkmark" size={80} color="#4CAF50" />
          </View>

          <Text style={styles.blockTitle}>Time's Up!</Text>
          <Text style={styles.blockMessage}>
            You've reached your {timeLimit} minute limit on {currentApp.displayName}.
            Time to take a break and do something meaningful!
          </Text>

          <View style={styles.blockStats}>
            <View style={styles.blockStat}>
              <Text style={styles.blockStatValue}>{formatTime(timeSpent)}</Text>
              <Text style={styles.blockStatLabel}>Time Spent</Text>
            </View>
            <View style={styles.blockStatDivider} />
            <View style={styles.blockStat}>
              <Text style={styles.blockStatValue}>{timeLimit}m</Text>
              <Text style={styles.blockStatLabel}>Your Limit</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.goBackButton} onPress={handleGoBack}>
            <Ionicons name="arrow-back" size={20} color="#fff" />
            <Text style={styles.goBackButtonText}>Go Back</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tryAgainButton} onPress={resetSimulation}>
            <Text style={styles.tryAgainButtonText}>Try Simulation Again</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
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
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  disabledTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 24,
    marginBottom: 12,
  },
  disabledText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  settingsButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  settingsButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  appSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  appButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#1a1a1a',
    borderWidth: 2,
    borderColor: '#2a2a2a',
  },
  appButtonActive: {
    backgroundColor: '#2a2a2a',
    borderColor: '#4CAF50',
  },
  appButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  appButtonTextActive: {
    color: '#fff',
  },
  mockContent: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
  },
  mockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  mockTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  mockVideo: {
    flex: 1,
    backgroundColor: '#0c0c0c',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  mockVideoText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#2a2a2a',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  timeLimitText: {
    fontSize: 16,
    color: '#888',
    marginLeft: 4,
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#2a2a1a',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4a4a2a',
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: '#FF9800',
    lineHeight: 18,
  },
  skipButton: {
    backgroundColor: '#333',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  skipButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
  blockScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  blockIcon: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#1a3a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    borderWidth: 4,
    borderColor: '#4CAF50',
  },
  blockTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  blockMessage: {
    fontSize: 18,
    color: '#888',
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: 32,
  },
  blockStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    width: '100%',
  },
  blockStat: {
    flex: 1,
    alignItems: 'center',
  },
  blockStatValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  blockStatLabel: {
    fontSize: 14,
    color: '#888',
  },
  blockStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#2a2a2a',
  },
  goBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#4CAF50',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 12,
  },
  goBackButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  tryAgainButton: {
    paddingVertical: 12,
  },
  tryAgainButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
});