import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FavoritesRepository } from '../../repositories/FavoritesRepository';
import { Product } from '../../types/ppls';
import { Link, useLocalSearchParams } from 'expo-router';
import { listInspections, listInterceptorLogs, deleteInspection, deleteInterceptorLog, addFavorite as addFavoriteDb, removeFavorite as removeFavoriteDb, type Inspection, type InterceptorLog } from '../../lib/db';
import SafetyBannerTabs from '../../components/safety-banner-tabs';

const favRepo = new FavoritesRepository();

type TabKey = 'saved' | 'evidence';

export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const { tab } = useLocalSearchParams<{ tab?: TabKey }>();
  const [active, setActive] = useState<TabKey>(tab === 'evidence' ? 'evidence' : 'saved');

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) + 8 }]}>
        <View style={styles.headerTop}>
          <View style={styles.iconCircle}>
            <Ionicons name="folder-open" size={32} color="#3b82f6" />
          </View>
          <Text style={styles.title}>My Activity</Text>
          <Text style={styles.subtitle}>Saved products and evidence logs</Text>
        </View>
        <View style={styles.tabs}>
          <Pressable style={[styles.tab, active === 'saved' && styles.tabActive]} onPress={() => setActive('saved')}>
            <Text style={[styles.tabText, active === 'saved' && styles.tabTextActive]}>Saved</Text>
          </Pressable>
          <Pressable style={[styles.tab, active === 'evidence' && styles.tabActive]} onPress={() => setActive('evidence')}>
            <Text style={[styles.tabText, active === 'evidence' && styles.tabTextActive]}>Evidence</Text>
          </Pressable>
        </View>
      </View>
      {active === 'saved' ? <SavedList /> : <EvidenceList />}
      <SafetyBannerTabs />
    </View>
  );
}

function SavedList() {
  const [items, setItems] = useState<Product[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const undoTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const [undo, setUndo] = useState<{ product: Product } | null>(null);

  const load = async () => {
    setRefreshing(true);
    try {
      const list = await favRepo.list();
      setItems(list);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const removeFromSaved = useCallback(async (epaRegNo: string) => {
    try {
      const removed = items.find((p) => p.epaRegNo === epaRegNo);
      await removeFavoriteDb(epaRegNo);
      setItems((prev) => prev.filter((p) => p.epaRegNo !== epaRegNo));
      if (removed) {
        if (undoTimer.current) clearTimeout(undoTimer.current);
        setUndo({ product: removed });
        undoTimer.current = setTimeout(() => setUndo(null), 4000);
      }
    } catch {
      Alert.alert('Error', 'Unable to remove from saved.');
    }
  }, [items]);

  const renderItem = useCallback(({ item }: { item: Product }) => (
    <View style={styles.productCard}>
      <Link href={{ pathname: '/product/[epaRegNo]', params: { epaRegNo: item.epaRegNo } } as any} asChild>
        <Pressable style={styles.productMain}>
          <View style={styles.productIconContainer}>
            <Ionicons name="heart" size={24} color="#ec4899" />
          </View>
          <View style={styles.productContent}>
            <Text style={styles.productName}>{item.productName}</Text>
            <Text style={styles.productEpa}>EPA Reg: {item.epaRegNo}</Text>
          </View>
        </Pressable>
      </Link>
      <Pressable accessibilityLabel="Remove from saved" onPress={() => removeFromSaved(item.epaRegNo)} style={styles.deleteBtn}>
        <Ionicons name="trash" size={22} color="#ef4444" />
      </Pressable>
    </View>
  ), [removeFromSaved]);

  const keyExtractor = useCallback((item: Product) => item.epaRegNo, []);

  const filteredItems = items.filter(item =>
    item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.epaRegNo.includes(searchQuery)
  );

  return (
    <View style={{ flex: 1 }}>
      {items.length > 0 && (
        <View style={styles.searchContainerWrapper}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#64748b" style={styles.searchIcon as any} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or EPA number..."
              placeholderTextColor="#475569"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')} style={styles.clearButton}>
                <Ionicons name="close-circle" size={20} color="#64748b" />
              </Pressable>
            )}
          </View>
        </View>
      )}

      <FlatList
        data={filteredItems}
        keyExtractor={keyExtractor}
        onRefresh={load}
        refreshing={refreshing}
        renderItem={renderItem}
        ListEmptyComponent={
          searchQuery.length > 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="search-outline" size={48} color="#3b82f6" />
              </View>
              <Text style={styles.emptyText}>No matches found</Text>
              <Text style={styles.emptyHint}>Try a different search term</Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="bookmark-outline" size={48} color="#ec4899" />
              </View>
              <Text style={styles.emptyText}>No saved products yet</Text>
              <Text style={styles.emptyHint}>
                Save products from the finder to access them quickly here
              </Text>
            </View>
          )
        }
        contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 20 }}
      />
      {undo && (
        <View style={styles.undoBar}>
          <Text style={styles.undoText}>Removed &quot;{undo.product.productName}&quot;</Text>
          <Pressable onPress={async () => {
            if (undoTimer.current) clearTimeout(undoTimer.current);
            await addFavoriteDb(undo.product.epaRegNo);
            setItems((prev) => [undo.product, ...prev]);
            setUndo(null);
          }} style={styles.undoBtn}>
            <Text style={styles.undoBtnText}>Undo</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function EvidenceList() {
  const [inspections, setInspections] = React.useState<Inspection[]>([]);
  const [interceptors, setInterceptors] = React.useState<InterceptorLog[]>([]);
  const [refreshing, setRefreshing] = React.useState(false);

  const load = React.useCallback(async () => {
    setRefreshing(true);
    try {
      const [i, l] = await Promise.all([
        listInspections(),
        listInterceptorLogs(),
      ]);
      setInspections(i);
      setInterceptors(l);
    } finally {
      setRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const removeInspection = async (id: string) => {
    await deleteInspection(id);
    setInspections((prev) => prev.filter((r) => r.id !== id));
  };

  const removeInterceptor = async (id: string) => {
    await deleteInterceptorLog(id);
    setInterceptors((prev) => prev.filter((r) => r.id !== id));
  };

  const SectionHeader = ({ icon, title }: { icon: keyof typeof Ionicons.glyphMap; title: string }) => (
    <View style={styles.logsSection}>
      <Ionicons name={icon} size={22} color="#60a5fa" />
      <Text style={styles.logsSectionText}>{title}</Text>
    </View>
  );

  const formatDate = (ms: number) => {
    try {
      const d = new Date(ms);
      return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } catch {
      return String(ms);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={load} />}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Inspections */}
        <View style={styles.logsContainer}>
          <SectionHeader icon="clipboard" title="Inspections" />
          {inspections.length === 0 ? (
            <View style={styles.emptySection}>
              <View style={[styles.emptySectionIconContainer, { backgroundColor: 'rgba(59, 130, 246, 0.12)' }]}>
                <Ionicons name="clipboard-outline" size={32} color="#3b82f6" />
              </View>
              <Text style={styles.emptySectionTitle}>No inspections yet!</Text>
            </View>
          ) : (
            inspections.map((item) => (
              <View key={item.id} style={styles.row}>
                <View style={[styles.rowIcon, { backgroundColor: 'rgba(59,130,246,0.12)' }]}>
                  <Ionicons name="clipboard" size={18} color="#3b82f6" />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{item.room || 'Inspection'}</Text>
                  <Text style={styles.rowMeta}>Score: {item.score} • {formatDate(item.occurredAt)}</Text>
                  {item.notes ? <Text style={styles.rowNotes}>{item.notes}</Text> : null}
                </View>
                <Pressable onPress={() => removeInspection(item.id)} style={styles.rowDelete} accessibilityLabel="Delete inspection">
                  <Ionicons name="trash" size={18} color="#ef4444" />
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Interceptor Logs */}
        <View style={[styles.logsContainer, styles.logsBelow]}>
          <SectionHeader icon="analytics" title="Interceptor Logs" />
          {interceptors.length === 0 ? (
            <View style={styles.emptySection}>
              <View style={[styles.emptySectionIconContainer, { backgroundColor: 'rgba(34, 197, 94, 0.12)' }]}>
                <Ionicons name="analytics-outline" size={32} color="#22c55e" />
              </View>
              <Text style={styles.emptySectionTitle}>No interceptor logs yet!</Text>
            </View>
          ) : (
            interceptors.map((row) => (
              <View key={row.id} style={styles.row}>
                <View style={[styles.rowIcon, { backgroundColor: 'rgba(34,197,94,0.12)' }]}>
                  <Ionicons name="analytics" size={18} color="#22c55e" />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{row.location || 'Interceptor'}</Text>
                  <Text style={styles.rowMeta}>Count: {row.count} • {formatDate(row.occurredAt)}</Text>
                </View>
                <Pressable onPress={() => removeInterceptor(row.id)} style={styles.rowDelete} accessibilityLabel="Delete interceptor log">
                  <Ionicons name="trash" size={18} color="#ef4444" />
                </Pressable>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0f1e' },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  headerTop: { alignItems: 'center', marginBottom: 12 },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { color: '#f1f5f9', fontSize: 22, fontWeight: '700', marginBottom: 2, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: '#94a3b8', textAlign: 'center' },
  tabs: { flexDirection: 'row', backgroundColor: '#1e293b', borderRadius: 12, padding: 4 },
  tab: { flex: 1, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  tabActive: { backgroundColor: '#0b1020', borderWidth: 1, borderColor: '#334155' },
  tabText: { color: '#94a3b8', fontWeight: '600' },
  tabTextActive: { color: '#e2e8f0' },

  // Saved Products (from saved.tsx)
  searchContainerWrapper: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    color: '#f1f5f9',
    fontSize: 16,
  },
  clearButton: {
    padding: 4,
  },
  productCard: {
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  productIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  productContent: {
    flex: 1,
  },
  productMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f1f5f9',
    marginBottom: 4,
    lineHeight: 22,
  },
  productEpa: {
    fontSize: 13,
    color: '#64748b',
  },
  deleteBtn: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    marginLeft: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
  undoBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 24,
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  undoText: { color: '#cbd5e1', flex: 1, marginRight: 12 },
  undoBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(59,130,246,0.15)', borderColor: '#3b82f6', borderWidth: 1 },
  undoBtnText: { color: '#60a5fa', fontWeight: '700' },
  emptyState: {
    marginTop: 80,
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(236, 72, 153, 0.1)',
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

  // Evidence/Logs (from logs.tsx)
  logsContainer: { paddingHorizontal: 20, paddingTop: 12 },
  logsBelow: { marginTop: 16 },
  logsSection: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  logsSectionText: { color: '#cbd5e1', fontWeight: '700', marginLeft: 8 },
  emptySection: { alignItems: 'center', paddingHorizontal: 40, marginTop: 20 },
  emptySectionIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptySectionTitle: { fontSize: 16, fontWeight: '700', color: '#f1f5f9' },
  row: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  rowBody: { flex: 1 },
  rowTitle: { color: '#e2e8f0', fontWeight: '700' },
  rowMeta: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  rowNotes: { color: '#cbd5e1', fontSize: 13, marginTop: 6 },
  rowDelete: { padding: 6, backgroundColor: 'rgba(239,68,68,0.08)', borderRadius: 10 },
});
