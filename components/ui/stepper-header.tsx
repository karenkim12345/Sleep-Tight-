import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  steps: string[];
  current: number; // 0-based
  percent?: number; // 0-100
};

export default function StepperHeader({ steps, current, percent }: Props) {
  const pct = Math.max(0, Math.min(100, Math.round(percent ?? ((current + 1) / steps.length) * 100)));
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.title}>{steps[current]} ({current + 1}/{steps.length})</Text>
        <Text style={styles.percent}>{pct}%</Text>
      </View>
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${pct}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#0a0f1e',
    borderBottomColor: '#1f2937',
    borderBottomWidth: 1,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { color: '#cbd5e1', fontWeight: '700', fontSize: 14 },
  percent: { color: '#60a5fa', fontWeight: '700', fontSize: 14 },
  progressBg: { height: 4, backgroundColor: '#1f2937', borderRadius: 4 },
  progressFill: { height: 4, backgroundColor: '#3b82f6', borderRadius: 4 },
});

