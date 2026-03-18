import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TimeLimitPickerProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export default function TimeLimitPicker({ 
  value, 
  onChange, 
  min = 1, 
  max = 30 
}: TimeLimitPickerProps) {
  const increment = () => {
    if (value < max) onChange(value + 1);
  };

  const decrement = () => {
    if (value > min) onChange(value - 1);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, value <= min && styles.buttonDisabled]}
        onPress={decrement}
        disabled={value <= min}
      >
        <Ionicons name="remove" size={24} color={value <= min ? '#444' : '#fff'} />
      </TouchableOpacity>

      <View style={styles.valueContainer}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.unit}>minutes</Text>
      </View>

      <TouchableOpacity
        style={[styles.button, value >= max && styles.buttonDisabled]}
        onPress={increment}
        disabled={value >= max}
      >
        <Ionicons name="add" size={24} color={value >= max ? '#444' : '#fff'} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2a2a2a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#1a1a1a',
  },
  valueContainer: {
    alignItems: 'center',
    minWidth: 100,
  },
  value: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  unit: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
});