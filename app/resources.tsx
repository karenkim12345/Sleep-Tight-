import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StickyFooter from '../components/ui/sticky-footer';

function LinkItem({ title, url }: { title: string; url: string }) {
  const onPress = async () => {
    try { if (await Linking.canOpenURL(url)) await Linking.openURL(url); } catch {}
  };
  return (
    <Pressable onPress={onPress} style={styles.linkRow}>
      <Ionicons name="link" size={18} color="#60a5fa" style={styles.linkIcon as any} />
      <View style={styles.linkContent}>
        <Text style={styles.linkText}>{title}</Text>
        <Text style={styles.linkUrl} numberOfLines={1}>{url}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#64748b" />
    </Pressable>
  );
}

function PhoneItem({ label, phone }: { label: string; phone: string }) {
  const onPress = async () => {
    try { await Linking.openURL(`tel:${phone.replace(/[^0-9+]/g, '')}`); } catch {}
  };
  return (
    <Pressable onPress={onPress} style={styles.contactRow}>
      <Ionicons name="call" size={18} color="#10b981" style={styles.contactIcon as any} />
      <View style={styles.contactContent}>
        <Text style={styles.contactLabel}>{label}</Text>
        <Text style={styles.contactValue}>{phone}</Text>
      </View>
    </Pressable>
  );
}

function EmailItem({ label, email }: { label: string; email: string }) {
  const onPress = async () => {
    try { await Linking.openURL(`mailto:${email}`); } catch {}
  };
  return (
    <Pressable onPress={onPress} style={styles.contactRow}>
      <Ionicons name="mail" size={18} color="#3b82f6" style={styles.contactIcon as any} />
      <View style={styles.contactContent}>
        <Text style={styles.contactLabel}>{label}</Text>
        <Text style={styles.contactValue}>{email}</Text>
      </View>
    </Pressable>
  );
}

export default function Resources() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPad = Math.max(insets.top, 12);
  const texasLawUrl = 'http://www.statutes.legis.state.tx.us/Docs/HS/htm/HS.341.htm';
  const epaLinks = [
    {
      title: 'EPA: Bed Bugs — Overview',
      url: 'https://www.epa.gov/bedbugs',
    },
    {
      title: 'EPA: Top 10 Tips to Prevent or Control Bed Bugs',
      url: 'https://www.epa.gov/bedbugs/top-ten-tips-prevent-or-control-bed-bugs',
    },
    {
      title: 'EPA: Integrated Pest Management (IPM) Principles',
      url: 'https://www.epa.gov/safepestcontrol/integrated-pest-management-ipm-principles',
    },
    {
      title: 'EPA: Find and Compare Pesticides (Label Info)',
      url: 'https://www.epa.gov/bedbugs/search-products-registered-bed-bugs',
    },
  ];

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Resources & Contacts',
          headerShown: false,
          headerBackVisible: true,
          headerTintColor: '#f8fafc',
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerShadowVisible: false,
        }}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { paddingTop:5+topPad }]}>
          <View style={styles.iconCircle}>
            <Ionicons name="book" size={32} color="#3b82f6" />
          </View>
          <Text style={styles.title}>Resources & Contacts</Text>
          <Text style={styles.subtitle}>Official links, incident help, and manufacturer contacts</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>INCIDENT HELP</Text>
          <View style={styles.alertCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="warning" size={22} color="#ef4444" />
              <Text style={styles.cardTitle}>If someone is exposed</Text>
            </View>
            <Text style={styles.text}>Need medical help now? Call Poison Control.</Text>
            <Pressable onPress={() => Linking.openURL('tel:8002221222')} style={styles.callNowBtn}>
              <Ionicons name="call" size={16} color="#fff" style={{ marginRight: 6 }} />
              <Text style={styles.callNowText}>Call 800‑222‑1222</Text>
            </Pressable>
            <View style={styles.divider} />
            <Text style={styles.text}>Consider reporting incidents to the product manufacturer. They must report adverse effects to EPA.</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>EPA BED BUG RESOURCES</Text>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="shield-checkmark" size={24} color="#3b82f6" />
              <Text style={styles.cardTitle}>Official guidance</Text>
            </View>
            <Text style={styles.text}>Best practices for prevention, inspection, and safe treatment.</Text>
            <View style={styles.divider} />
            {epaLinks.map((l) => (
              <LinkItem key={l.url} title={l.title} url={l.url} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>INCIDENT REPORTING</Text>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="business" size={24} color="#3b82f6" />
              <Text style={styles.cardTitle}>EPA Texas Office</Text>
            </View>
            <Text style={styles.text}>Regional Contact: Charles Hooper</Text>
            <Text style={styles.text}>1201 Elm Street, Suite 500 (LCRPT)</Text>
            <Text style={styles.text}>Dallas, TX 75270</Text>
            <View style={styles.divider} />
            <PhoneItem label="Phone" phone="214-665-7349" />
            <EmailItem label="Email" email="hooper.charles@epa.gov" />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>TEXAS BED BUG LAW</Text>
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Ionicons name="document-text" size={24} color="#f59e0b" />
              <Text style={styles.cardTitle}>Health & Safety Code § 341.011</Text>
            </View>
            <Text style={styles.text}>
              The presence of bed bugs is considered a public health nuisance and a person is required to abate the nuisance when it is known.
            </Text>
            <View style={styles.divider} />
            <LinkItem title="Texas statute (HS.341.011)" url={texasLawUrl} />
          </View>
        </View>

        <Text style={styles.note}>
          Note: Links open in your browser. Phone numbers and emails open dialer or email apps.
        </Text>
      </ScrollView>
      <StickyFooter onBack={() => router.back()} backLabel="Back" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0f1e',
  },
  content: {
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#f1f5f9',
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 22,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748b',
    letterSpacing: 1,
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    marginLeft: 12,
  },
  text: {
    fontSize: 14,
    color: '#cbd5e1',
    marginBottom: 6,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#334155',
    marginVertical: 12,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(51, 65, 85, 0.3)',
  },
  linkIcon: {
    marginRight: 12,
  },
  linkContent: {
    flex: 1,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#60a5fa',
    marginBottom: 2,
  },
  linkUrl: {
    fontSize: 12,
    color: '#93c5fd',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  contactIcon: {
    marginRight: 12,
  },
  contactContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contactLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  contactValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
  },
  note: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 20,
    marginTop: 12,
    lineHeight: 18,
  },
  alertCard: {
    backgroundColor: 'rgba(239,68,68,0.08)',
    borderColor: '#ef4444',
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
  },
  callNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#ef4444',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
  },
  callNowText: { color: '#fff', fontWeight: '700' },
  manuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  manuCard: {
    width: '48%',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
    padding: 12,
    marginBottom: 12,
  },
  manuTitle: { color: '#e2e8f0', fontWeight: '700', marginBottom: 6 },
  manuAddress: { color: '#94a3b8', fontSize: 12 },
  manuPhones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  phoneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16,185,129,0.12)',
    borderColor: '#10b981',
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  phoneChipText: { color: '#10b981', fontWeight: '700', fontSize: 12 },
});
