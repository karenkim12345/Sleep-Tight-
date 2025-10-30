import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const safeBottom = Math.max(insets.bottom, Platform.OS === 'android' ? 24 : 10);
  const ICON_SIZE = 28;
  const TAB_BAR_BASE = 56;
  const TAB_BAR_HEIGHT = TAB_BAR_BASE + safeBottom;

  const tabs = [
    { name: 'home', title: 'Home', icon: 'home' as const, path: '/' },
    { name: 'activity', title: 'Activity', icon: 'time' as const, path: '/activity' },
    { name: 'finder', title: 'Finder', icon: 'search' as const, path: '/finder' },
    { name: 'plan', title: 'Reminders', icon: 'calendar' as const, path: '/plan' },
    { name: 'settings', title: 'Settings', icon: 'settings' as const, path: '/settings' },
  ];

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/home' || pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <View style={[styles.container, { height: TAB_BAR_HEIGHT, paddingBottom: safeBottom }]}>
      {tabs.map((tab) => {
        const active = isActive(tab.path);
        return (
          <Pressable
            key={tab.name}
            style={styles.tab}
            onPress={() => router.push(tab.path as any)}
          >
            <Ionicons
              name={tab.icon}
              size={ICON_SIZE}
              color={active ? '#60a5fa' : '#64748b'}
            />
            <Text style={[styles.label, active && styles.labelActive]}>
              {tab.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    color: '#64748b',
  },
  labelActive: {
    color: '#60a5fa',
  },
});
