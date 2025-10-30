import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  // Calibrated bottom tab bar sizing: compact height, icons visually higher
  const safeBottom = Math.max(insets.bottom, Platform.OS === 'android' ? 24 : 10);
  const ICON_SIZE = 28; 
  const TAB_BAR_BASE = 56; // icon+label area
  const TAB_BAR_HEIGHT = TAB_BAR_BASE + safeBottom; // compact but safe

  return (
    <Tabs
      safeAreaInsets={{ bottom: safeBottom }}
      screenOptions={{
        tabBarActiveTintColor: '#60a5fa',
        tabBarInactiveTintColor: '#64748b',
        headerShown: false,
        tabBarHideOnKeyboard: false,
        tabBarStyle: {
          backgroundColor: '#1e293b',
          borderTopWidth: 1,
          borderTopColor: '#334155',
          paddingTop: 8,
          paddingBottom: 8,
          height: TAB_BAR_HEIGHT,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
          marginBottom: 0,
        },
        tabBarIconStyle: {
          marginTop: -6, // lift icons toward top
        },
      }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <Ionicons name="home" size={ICON_SIZE} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color }) => (
            <Ionicons name="heart" size={ICON_SIZE} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="finder"
        options={{
          title: 'Finder',
          unmountOnBlur: true,
          tabBarIcon: ({ color }) => (
            <Ionicons name="search" size={ICON_SIZE} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: 'Reminders',
          tabBarIcon: ({ color }) => (
            <Ionicons name="calendar" size={ICON_SIZE} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => (
            <Ionicons name="settings" size={ICON_SIZE} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
