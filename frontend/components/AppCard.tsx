import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppConfig } from '../store/useAppStore';

interface AppCardProps {
  app: AppConfig;
  onToggle: (enabled: boolean) => void;
  onPress: () => void;
}

export default function AppCard({ app, onToggle, onPress }: AppCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={app.icon as any}
          size={32}
          color={app.enabled ? '#fff' : '#666'}
        />
      </View>
      
      <View style={styles.content}>
        <Text style={[styles.appName, !app.enabled && styles.disabledText]}>
          {app.displayName}
        </Text>
        <Text style={styles.timeLimit}>
          {app.enabled ? `${app.timeLimit} min limit` : 'Disabled'}
        </Text>
      </View>
      
      <Switch
        value={app.enabled}
        onValueChange={onToggle}
        trackColor={{ false: '#333', true: '#4CAF50' }}
        thumbColor={app.enabled ? '#fff' : '#999'}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  content: {
    flex: 1,
  },
  appName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  timeLimit: {
    fontSize: 14,
    color: '#888',
  },
  disabledText: {
    color: '#666',
  },
});