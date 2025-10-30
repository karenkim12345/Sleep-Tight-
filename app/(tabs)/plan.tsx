import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SafetyBannerTabs from '../../components/safety-banner-tabs';
import { cancelReminder, listReminders, scheduleReminder } from '../../lib/reminders';

type ReminderItem = { id: string; date: Date; title: string };

export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const [reminders, setReminders] = useState<ReminderItem[]>([]);
  const topPad = Math.max(insets.top, 12);

  const hydrate = async () => {
    const rows = await listReminders();
    setReminders(
      rows.map((r) => ({ id: r.id, date: new Date(r.date), title: r.title }))
    );
  };

  React.useEffect(() => {
    hydrate().catch(() => {});
  }, []);

  const addReminder = async () => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    const title = 'Retreatment Reminder';
    const body = 'Time to reapply your bed bug treatment.';
    const id = await scheduleReminder(date, title, body, false);
    if (id) await hydrate();
  };

  const removeReminder = async (id: string) => {
    await cancelReminder(id);
    await hydrate();
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Reminders',
          headerShown: false,
          headerBackVisible: true,
          headerTintColor: '#f8fafc',
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerShadowVisible: false,
        }}
      />
      {/* Header */}
      <View style={[styles.header, { paddingTop: 12 + topPad }]}>
        <View style={styles.iconCircle}>
          <Ionicons name="calendar" size={32} color="#8b5cf6" />
        </View>
        <Text style={styles.title}>Reminders</Text>
        <Text style={styles.subtitle}>
          Set reminders for pesticide reapplication
        </Text>
      </View>

      {/* Add Button */}
      <View style={styles.buttonContainer}>
        <Pressable style={styles.addButton} onPress={addReminder}>
          <View style={styles.addIconContainer}>
            <Ionicons name="add-circle" size={24} color="#10b981" />
          </View>
          <Text style={styles.addButtonText}>Schedule 7-Day Retreatment Reminder</Text>
        </Pressable>
      </View>

      {/* Reminders List */}
      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.reminderCard}>
            <View style={styles.reminderIconContainer}>
              <Ionicons name="calendar" size={24} color="#8b5cf6" />
            </View>
            <View style={styles.reminderContent}>
              <Text style={styles.reminderTitle}>{item.title}</Text>
              <Text style={styles.reminderDate}>
                Due {item.date.toLocaleDateString()} at {item.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
            <Pressable onPress={() => removeReminder(item.id)} style={styles.deleteButton}>
              <Ionicons name="trash" size={22} color="#ef4444" />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="notifications-outline" size={48} color="#8b5cf6" />
            </View>
            <Text style={styles.emptyText}>No reminders scheduled</Text>
            <Text style={styles.emptyHint}>Tap the button above to add your first reminder</Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 20 }}
      />
      <SafetyBannerTabs />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0f1e',
  },

  // Header
  header: {
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 18,
  },

  // Add Button
  buttonContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  addButtonText: {
    flex: 1,
    color: '#f1f5f9',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
  },

  // Reminder Cards
  reminderCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 4,
    lineHeight: 22,
  },
  reminderDate: {
    fontSize: 13,
    color: '#64748b',
  },
  deleteButton: {
    padding: 8,
  },

  // Empty State
  emptyState: {
    marginTop: 80,
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 15,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 22,
  },
});
