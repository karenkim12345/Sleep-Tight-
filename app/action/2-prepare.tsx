import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomNav from '../../components/BottomNav';
import { useActionPlan } from '../../hooks/use-action-plan';

export default function PrepareStep() {
  const router = useRouter();
  const { state, setPreparation, getPreparationCount } = useActionPlan();
  const completed = getPreparationCount();
  const total = 4;
  const allDone = completed === total;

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
        <Text style={styles.stepLabel}>Step 2 of 6</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '33%' }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconCircle}>
          <Ionicons name="hammer" size={32} color="#10b981" />
        </View>
        <Text style={styles.title}>Prepare Your Space</Text>
        <Text style={styles.subtitle}>
          Complete these steps to make your environment less hospitable to bed bugs
        </Text>

        <View style={styles.progressCounter}>
          <Text style={styles.progressText}>
            {completed} of {total} completed
          </Text>
          {allDone && <Ionicons name="checkmark-circle" size={20} color="#10b981" />}
        </View>

        <View style={styles.checkSection}>
          <CheckBox
            icon="trash"
            label="Reduce clutter"
            description="Remove unnecessary items from floors and surfaces"
            value={state.preparation.clutter}
            onToggle={() => setPreparation({ clutter: !state.preparation.clutter })}
          />
          <CheckBox
            icon="water"
            label="Wash and heat-dry bedding"
            description="Use hot water (60°C/140°F) and high heat dryer setting"
            value={state.preparation.wash}
            onToggle={() => setPreparation({ wash: !state.preparation.wash })}
          />
          <CheckBox
            icon="shield"
            label="Install mattress encasements"
            description="Cover mattress and box spring with bed bug-proof covers"
            value={state.preparation.encasements}
            onToggle={() => setPreparation({ encasements: !state.preparation.encasements })}
          />
          <CheckBox
            icon="color-filter"
            label="Vacuum thoroughly"
            description="Focus on cracks, crevices, seams, and baseboards"
            value={state.preparation.vacuum}
            onToggle={() => setPreparation({ vacuum: !state.preparation.vacuum })}
          />
        </View>

        {allDone && (
          <View style={styles.successCard}>
            <Ionicons name="checkmark-circle" size={48} color="#10b981" />
            <Text style={styles.successTitle}>Great Work!</Text>
            <Text style={styles.successDesc}>
              Your space is now prepared. Continue to document your findings.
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
          style={[styles.nextButton, !allDone && styles.nextButtonDisabled]}
          onPress={() => router.push('/action/3-document')}
          disabled={!allDone}
        >
          <Text style={styles.nextText}>Continue</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </Pressable>
      </View>

      <BottomNav />
    </View>
  );
}

function CheckBox({
  icon,
  label,
  description,
  value,
  onToggle,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <Pressable
      onPress={onToggle}
      style={[styles.checkBox, value && styles.checkBoxActive]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
    >
      <View style={[styles.iconBox, value && styles.iconBoxActive]}>
        <Ionicons name={icon} size={20} color={value ? '#10b981' : '#64748b'} />
      </View>
      <View style={styles.checkContent}>
        <Text style={styles.checkLabel}>{label}</Text>
        <Text style={styles.checkDesc}>{description}</Text>
      </View>
      <View style={[styles.checkbox, value && styles.checkboxChecked]}>
        {value && <Ionicons name="checkmark" size={16} color="#fff" />}
      </View>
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
    backgroundColor: '#10b981',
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
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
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
    marginBottom: 20,
    lineHeight: 20,
  },
  progressCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#1e293b',
    borderRadius: 20,
    alignSelf: 'center',
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
  },
  checkSection: {
    gap: 12,
    marginBottom: 20,
  },
  checkBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  checkBoxActive: {
    borderColor: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(100, 116, 139, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconBoxActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  checkContent: {
    flex: 1,
  },
  checkLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  checkDesc: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  successCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#10b981',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f1f5f9',
    marginTop: 12,
    marginBottom: 8,
  },
  successDesc: {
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
    backgroundColor: '#10b981',
    gap: 8,
  },
  nextButtonDisabled: {
    backgroundColor: '#334155',
    opacity: 0.5,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
