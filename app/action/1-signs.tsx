import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomNav from '../../components/BottomNav';
import { useActionPlan } from '../../hooks/use-action-plan';

export default function SignsStep() {
  const router = useRouter();
  const { state, setSigns, getSignsCount, getRiskLevel } = useActionPlan();
  const total = getSignsCount();
  const risk = getRiskLevel();

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerShadowVisible: false,
          headerTintColor: '#f8fafc',
          title: 'Action Plan',
        }}
      />

      <View style={styles.progressHeader}>
        <Text style={styles.stepLabel}>Step 1 of 6</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '17%' }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconCircle}>
          <Ionicons name="search" size={32} color="#3b82f6" />
        </View>
        <Text style={styles.title}>Check for Signs</Text>
        <Text style={styles.subtitle}>Select all signs you’ve found in your space</Text>

        <View style={styles.checkSection}>
          <CheckBox
            label="Rusty/red stains on sheets or mattress"
            value={state.signs.stains}
            onToggle={() => setSigns({ stains: !state.signs.stains })}
          />
          <CheckBox
            label="Dark excrement spots (bleed on fabric)"
            value={state.signs.excrement}
            onToggle={() => setSigns({ excrement: !state.signs.excrement })}
          />
          <CheckBox
            label="Tiny pale yellow eggshells (~1mm)"
            value={state.signs.eggs}
            onToggle={() => setSigns({ eggs: !state.signs.eggs })}
          />
          <CheckBox
            label="Live bed bugs (credit card width)"
            value={state.signs.live}
            onToggle={() => setSigns({ live: !state.signs.live })}
          />
        </View>

        {total > 0 && (
          <View style={[styles.riskCard, risk === 'High' ? styles.riskHigh : risk === 'Moderate' ? styles.riskMod : styles.riskLow]}>
            <Ionicons
              name={risk === 'High' ? 'warning' : risk === 'Moderate' ? 'alert-circle' : 'information-circle'}
              size={24}
              color={risk === 'High' ? '#ef4444' : risk === 'Moderate' ? '#f59e0b' : '#3b82f6'}
              style={{ marginBottom: 8 }}
            />
            <Text style={styles.riskTitle}>{risk} Risk Level</Text>
            <Text style={styles.riskDesc}>
              {risk === 'High'
                ? 'Multiple signs detected. Immediate action recommended. Consider contacting a professional.'
                : risk === 'Moderate'
                ? 'Some signs detected. Follow this action plan carefully and monitor closely.'
                : 'Few signs detected. Complete this plan to prevent potential infestation.'}
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#94a3b8" />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Pressable
          style={styles.nextButton}
          onPress={() => router.push('/action/2-prepare')}
        >
          <Text style={styles.nextText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </Pressable>
      </View>

      <BottomNav />
    </View>
  );
}

function CheckBox({ label, value, onToggle }: { label: string; value: boolean; onToggle: () => void }) {
  return (
    <Pressable
      onPress={onToggle}
      style={[styles.checkBox, value && styles.checkBoxActive]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
    >
      <View style={[styles.checkbox, value && styles.checkboxChecked]}>
        {value && <Ionicons name="checkmark" size={16} color="#fff" />}
      </View>
      <Text style={styles.checkLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  progressHeader: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748b',
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#1e293b',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 180,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    alignSelf: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#f1f5f9',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  checkSection: {
    gap: 10,
    marginBottom: 20,
  },
  checkBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  checkBoxActive: {
    borderColor: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  checkLabel: {
    flex: 1,
    fontSize: 15,
    color: '#e2e8f0',
    lineHeight: 20,
  },
  riskCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    alignItems: 'center',
  },
  riskHigh: {
    borderColor: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  riskMod: {
    borderColor: '#f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  riskLow: {
    borderColor: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  riskTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 6,
  },
  riskDesc: {
    fontSize: 14,
    color: '#cbd5e1',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 90,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#0a0f1e',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    gap: 12,
  },
  backButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#1e293b',
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
    marginLeft: 4,
  },
  nextButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#3b82f6',
    gap: 8,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
