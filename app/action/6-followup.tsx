import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import BottomNav from '../../components/BottomNav';
import { useActionPlan } from '../../hooks/use-action-plan';
import { scheduleReminder } from '../../lib/reminders';

export default function FollowupStep() {
  const router = useRouter();
  const { state, setReminderDays, reset } = useActionPlan();

  const onFinish = async () => {
    if (state.reminderDays > 0) {
      try {
        const date = new Date();
        date.setDate(date.getDate() + state.reminderDays);
        await scheduleReminder(
          date,
          'Follow-up Inspection',
          'Time to check your interceptors and evaluate treatment progress.',
          true
        );
      } catch (err) {
        console.error('Failed to schedule reminder:', err);
      }
    }

    reset();

    router.replace('/');
  };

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
        <Text style={styles.stepLabel}>Step 6 of 6</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '100%' }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.iconCircle}>
          <Ionicons name="calendar" size={32} color="#8b5cf6" />
        </View>
        <Text style={styles.title}>Schedule Follow-up</Text>
        <Text style={styles.subtitle}>
          Consistent monitoring is key to long-term success
        </Text>

        <View style={styles.reminderSection}>
          <Text style={styles.sectionTitle}>Set Follow-up Reminder</Text>
          <View style={styles.optionsList}>
            <ReminderOption
              days={7}
              label="1 Week"
              description="Check progress weekly during active treatment"
              selected={state.reminderDays === 7}
              onSelect={() => setReminderDays(7)}
            />
            <ReminderOption
              days={14}
              label="2 Weeks"
              description="Monitor bi-weekly for moderate infestations"
              selected={state.reminderDays === 14}
              onSelect={() => setReminderDays(14)}
            />
            <ReminderOption
              days={30}
              label="1 Month"
              description="Monthly checks for prevention monitoring"
              selected={state.reminderDays === 30}
              onSelect={() => setReminderDays(30)}
            />
            <ReminderOption
              days={0}
              label="No Reminder"
              description="I’ll manage my own schedule"
              selected={state.reminderDays === 0}
              onSelect={() => setReminderDays(0)}
            />
          </View>
        </View>

        <View style={styles.guidanceCard}>
          <View style={styles.guidanceHeader}>
            <Ionicons name="bulb" size={24} color="#f59e0b" />
            <Text style={styles.guidanceTitle}>What to Do Next</Text>
          </View>
          <View style={styles.guidanceList}>
            <View style={styles.guidanceItem}>
              <View style={styles.guidanceNumber}>
                <Text style={styles.guidanceNumberText}>1</Text>
              </View>
              <Text style={styles.guidanceText}>
                Check interceptors weekly and log counts in Activity → Evidence
              </Text>
            </View>
            <View style={styles.guidanceItem}>
              <View style={styles.guidanceNumber}>
                <Text style={styles.guidanceNumberText}>2</Text>
              </View>
              <Text style={styles.guidanceText}>
                Maintain prevention habits: keep encasements, reduce clutter, vacuum regularly
              </Text>
            </View>
            <View style={styles.guidanceItem}>
              <View style={styles.guidanceNumber}>
                <Text style={styles.guidanceNumberText}>3</Text>
              </View>
              <Text style={styles.guidanceText}>
                If counts increase or new signs appear, repeat treatment or consult professional
              </Text>
            </View>
            <View style={styles.guidanceItem}>
              <View style={styles.guidanceNumber}>
                <Text style={styles.guidanceNumberText}>4</Text>
              </View>
              <Text style={styles.guidanceText}>
                Continue monitoring for 8-12 weeks after last detection
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.successCard}>
          <Ionicons name="checkmark-circle" size={56} color="#10b981" />
          <Text style={styles.successTitle}>Action Plan Complete!</Text>
          <Text style={styles.successText}>
            You’ve taken all the right steps. Stay consistent with monitoring and you’ll see results.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color="#94a3b8" />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Pressable style={styles.finishButton} onPress={onFinish}>
          <Ionicons name="checkmark" size={24} color="#fff" />
          <Text style={styles.finishText}>Finish</Text>
        </Pressable>
      </View>

      <BottomNav />
    </View>
  );
}

function ReminderOption({
  days,
  label,
  description,
  selected,
  onSelect,
}: {
  days: number;
  label: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <Pressable
      style={[styles.optionCard, selected && styles.optionCardSelected]}
      onPress={onSelect}
    >
      <View style={styles.optionLeft}>
        <Text style={styles.optionLabel}>{label}</Text>
        <Text style={styles.optionDesc}>{description}</Text>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioDot} />}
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
    backgroundColor: '#8b5cf6',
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
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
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
  reminderSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#cbd5e1',
    marginBottom: 12,
  },
  optionsList: {
    gap: 10,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: '#8b5cf6',
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
  },
  optionLeft: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 4,
  },
  optionDesc: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: '#8b5cf6',
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#8b5cf6',
  },
  guidanceCard: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  guidanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  guidanceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
  },
  guidanceList: {
    gap: 14,
  },
  guidanceItem: {
    flexDirection: 'row',
    gap: 12,
  },
  guidanceNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 2,
    borderColor: '#f59e0b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guidanceNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f59e0b',
  },
  guidanceText: {
    flex: 1,
    fontSize: 14,
    color: '#cbd5e1',
    lineHeight: 20,
    paddingTop: 2,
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
    fontSize: 20,
    fontWeight: '700',
    color: '#f1f5f9',
    marginTop: 16,
    marginBottom: 8,
  },
  successText: {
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
  finishButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#10b981',
    gap: 8,
  },
  finishText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
