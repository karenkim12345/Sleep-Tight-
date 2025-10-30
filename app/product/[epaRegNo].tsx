import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { evaluateRules } from '../../domain/rules';
import { getCsvProduct, saveProduct } from '../../lib/db';
import { getProductByRegistration } from '../../lib/ppls';
import { FavoritesRepository } from '../../repositories/FavoritesRepository';
import { ActiveIngredient, Product } from '../../types/ppls';

const favRepo = new FavoritesRepository();

export default function ProductDetail() {
  const insets = useSafeAreaInsets();
  const { epaRegNo } = useLocalSearchParams<{ epaRegNo: string }>();
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [ruleReasons, setRuleReasons] = useState<string[]>([]);
  const [ruleWarnings, setRuleWarnings] = useState<string[]>([]);
  const [csvClassification, setCsvClassification] = useState<string | undefined>(undefined);
  const [csvCompany, setCsvCompany] = useState<string | undefined>(undefined);
  const [isFav, setIsFav] = useState(false);

  

  const manufacturerName = useMemo(() => {
    return product?.companyInfo?.name || csvCompany || 'Not specified';
  }, [product?.companyInfo?.name, csvCompany]);

  const manufacturerAddress = useMemo(() => {
    let parts: string[] = [];
    if (product?.companyAddress && product.companyAddress.length > 0) {
      parts = product.companyAddress.slice();
    } else {
      const info = product?.companyInfo;
      if (info) {
        if (info.street) parts.push(info.street);
        if (info.poBox) parts.push(info.poBox);
        const cityStateZip = [info.city, info.state, info.zipCode].filter(Boolean).join(', ');
        if (cityStateZip) parts.push(cityStateZip);
      }
    }
    return parts.filter(Boolean).join(', ');
  }, [product?.companyAddress, product?.companyInfo]);

  const manufacturerPhones = useMemo(() => {
    const fromContacts = (product?.companyContact || []).filter(Boolean);
    const fromInfo = (product?.companyInfo?.phone ? [product.companyInfo.phone] : []).filter(Boolean);
    return (fromContacts.length ? fromContacts : fromInfo).slice(0, 3);
  }, [product?.companyContact, product?.companyInfo?.phone]);

  const hasLabelPdf = Boolean(product?.pdfFiles && product.pdfFiles.length > 0 && product.pdfFiles[0]?.pdfFile);
  const targetPests = product?.pests || [];
  const activeIngredients = product?.activeIngredients || [];
  

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      try {
        const p = await getProductByRegistration(epaRegNo);
        if (!isMounted) return;
        setProduct(p);
        const rule = evaluateRules(p, { site: '', previousActiveIngredients: [] });
        setRuleReasons(rule.reasons);
        setRuleWarnings(rule.warnings);
        setIsFav(await favRepo.checkIsFavorite(p.epaRegNo));
        try {
          const csv = await getCsvProduct(p.epaRegNo);
          if (isMounted && csv) {
            setCsvClassification(csv.classification || undefined);
            setCsvCompany(csv.company || undefined);
          }
        } catch {}
      } catch (err) {
        if (isMounted) {
          const msg = (err as any)?.message || String(err);
          console.warn('[product] load error:', msg);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    if (epaRegNo) load();

    return () => {
      isMounted = false;
    };
  }, [epaRegNo]);

  useFocusEffect(
    React.useCallback(() => {
      async function refreshFavoriteStatus() {
        if (product) {
          try {
            setIsFav(await favRepo.checkIsFavorite(product.epaRegNo));
          } catch (error) {
            console.error('Failed to refresh favorite status:', error);
          }
        }
      }
      refreshFavoriteStatus();
    }, [product])
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Stack.Screen options={{
          title: epaRegNo,
          headerShown: true,
          headerBackVisible: true,
          headerTintColor: '#f8fafc',
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerShadowVisible: false,
        }} />
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }
  if (!product) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{
          title: 'Product Not Found',
          headerShown: true,
          headerBackVisible: true,
          headerTintColor: '#f8fafc',
          headerStyle: { backgroundColor: '#0a0f1e' },
          headerShadowVisible: false,
        }} />
        <Text style={{ color: '#f1f5f9', fontSize: 16 }}>Product not found.</Text>
      </View>
    );
  }
  return (
    <View style={styles.screen}>
      <Stack.Screen options={{
        title: product.productName || epaRegNo,
        headerShown: true,
        headerBackVisible: true,
        headerTintColor: '#f8fafc',
        headerStyle: { backgroundColor: '#0a0f1e' },
        headerShadowVisible: false,
      }} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={{ paddingTop: 1, paddingBottom: 1, paddingHorizontal: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.heroTitleGroup}>
              <Text style={styles.heroEyebrow}>EPA REG • {product.epaRegNo}</Text>
              <Text style={styles.heroTitle}>{product.productName || 'Untitled Product'}</Text>
              <Text style={styles.heroSubtitle}>{manufacturerName}</Text>
            </View>
            {product.signalWord ? (
              <View style={[styles.signalBadge, getSignalPillStyle(product.signalWord)]}>
                <Text style={styles.signalBadgeText}>{product.signalWord}</Text>
              </View>
            ) : null}
          </View>

          {(csvClassification || csvCompany) && (
            <View style={styles.heroChips}>
              {csvClassification && (
                <View style={[styles.metaPill, styles.metaPillInfo]}>
                  <Text style={styles.metaPillText}>{csvClassification}</Text>
                </View>
              )}
              {csvCompany && csvCompany.toLowerCase() !== (manufacturerName || '').toLowerCase() && (
                <View style={styles.metaPill}>
                  <Text style={styles.metaPillText}>{csvCompany}</Text>
                </View>
              )}
            </View>
          )}

          <View style={styles.heroActions}>
            <Pressable
              onPress={async () => {
                try {
                  if (!isFav) {
                    await saveProduct(product);
                  }
                  const favNow = await favRepo.toggle(product.epaRegNo);
                  setIsFav(favNow);
                } catch (err) {
                  console.warn('Failed to toggle favorite', err);
                }
              }}
              style={[
                styles.actionBtn,
                styles.heroActionButton,
                !hasLabelPdf && styles.heroActionFull,
                isFav && styles.actionBtnActive,
              ]}
            >
              <View style={styles.heroActionContent}>
                <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={18} color={isFav ? '#60a5fa' : '#cbd5e1'} />
                <Text style={styles.actionBtnText}>{isFav ? 'Saved to My Products' : 'Save for Later'}</Text>
              </View>
            </Pressable>

            {hasLabelPdf ? (
              <Pressable
                style={[styles.actionBtn, styles.heroActionButton, styles.heroActionTrailing, styles.secondaryAction]}
                onPress={async () => {
                  try {
                    const url = product.pdfFiles?.[0]?.pdfFile;
                    if (url) {
                      const canOpen = await Linking.canOpenURL(url);
                      if (canOpen) {
                        await Linking.openURL(url);
                      } else {
                        alert('Could not open the label PDF. The link may be invalid.');
                      }
                    } else {
                      alert('Label PDF is not available for this product.');
                    }
                  } catch (err) {
                    console.error('Failed to open PDF link:', err);
                    alert('An error occurred while trying to open the PDF.');
                  }
                }}
              >
                <View style={styles.heroActionContent}>
                  <Ionicons name="document-text-outline" size={18} color="#93c5fd" />
                  <Text style={[styles.actionBtnText, styles.secondaryActionText]}>Open Label PDF</Text>
                </View>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.gridRow}>
          <EPAInfoCard
            epaRegNo={product.epaRegNo}
            targetPests={targetPests}
            activeIngredients={activeIngredients}
            style={styles.gridItemHalf}
          />
          <SafetyContactsTile
            manufacturerName={manufacturerName}
            manufacturerAddress={manufacturerAddress}
            manufacturerPhones={manufacturerPhones}
            email={product.companyInfo?.email}
            style={styles.gridItemHalf}
          />
        </View>

        <SitesCard
          items={product.sites || []}
          style={styles.gridItemFull}
        />
      </ScrollView>
    </View>
  );
}

function EPAInfoCard({
  epaRegNo,
  targetPests,
  activeIngredients,
  style,
}: {
  epaRegNo: string;
  targetPests: string[];
  activeIngredients: ActiveIngredient[];
  style?: StyleProp<ViewStyle>;
}) {
  const pestPreview = targetPests.slice(0, 3);
  const remainingPests = Math.max(targetPests.length - pestPreview.length, 0);
  const ingredientPreview = activeIngredients.slice(0, 3);
  const remainingIngredients = Math.max(activeIngredients.length - ingredientPreview.length, 0);

  return (
    <View style={[styles.epaInfoCard, style]}>
      <View style={styles.epaInfoSection}>
        <Text style={styles.epaInfoLabel}>EPA Registration</Text>
        <Text style={styles.epaInfoValue}>{epaRegNo}</Text>
      </View>

      <View style={styles.epaInfoDivider} />

      <View style={styles.epaInfoSection}>
        <View style={styles.tileHeader}>
          <Ionicons name="bug-outline" size={14} color="#38bdf8" />
          <Text style={styles.epaInfoSubtitle}>Target Pests</Text>
        </View>
        {pestPreview.length === 0 ? (
          <Text style={styles.epaInfoEmpty}>Not specified</Text>
        ) : (
          <>
            <View style={styles.tileChipWrap}>
              {pestPreview.map((item, idx) => (
                <View key={idx} style={styles.tileChipSmall}>
                  <Text style={styles.tileChipSmallText}>{item.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase())}</Text>
                </View>
              ))}
            </View>
            {remainingPests > 0 ? <Text style={styles.epaInfoMore}>+{remainingPests} more</Text> : null}
          </>
        )}
      </View>

      <View style={styles.epaInfoDivider} />

      <View style={styles.epaInfoSection}>
        <View style={styles.tileHeader}>
          <Ionicons name="flask-outline" size={14} color="#fbbf24" />
          <Text style={styles.epaInfoSubtitle}>Active Ingredients</Text>
        </View>
        {ingredientPreview.length === 0 ? (
          <Text style={styles.epaInfoEmpty}>Not specified</Text>
        ) : (
          <>
            <View style={styles.tileChipWrap}>
              {ingredientPreview.map((item, idx) => {
                const percent = typeof item.activeIngPercent === 'number' && !Number.isNaN(item.activeIngPercent)
                  ? `${item.activeIngPercent}%`
                  : item.activeIngPercent
                  ? `${item.activeIngPercent}%`
                  : undefined;
                const label = percent ? `${item.activeIng} (${percent})` : item.activeIng;
                return (
                  <View key={idx} style={styles.ingredientsChipSmall}>
                    <Text style={styles.ingredientsChipSmallText}>{label}</Text>
                  </View>
                );
              })}
            </View>
            {remainingIngredients > 0 ? <Text style={styles.epaInfoMore}>+{remainingIngredients} more</Text> : null}
          </>
        )}
      </View>
    </View>
  );
}
function SitesCard({ items, style }: { items: string[]; style?: StyleProp<ViewStyle> }) {
  const [expanded, setExpanded] = useState(false);
  const displayLimit = 6;
  const displayItems = expanded ? items : items.slice(0, displayLimit);
  const remaining = Math.max(items.length - displayLimit, 0);

  return (
    <View style={[styles.sitesCard, style]}>
      <View style={styles.sitesCardHeader}>
        <View style={styles.tileHeader}>
          <Ionicons name="location-outline" size={16} color="#34d399" />
          <Text style={styles.tileTitle}>Approved Sites</Text>
          <Text style={styles.countBadge}>({items.length})</Text>
        </View>
        {items.length > displayLimit && (
          <Pressable onPress={() => setExpanded(!expanded)} style={styles.expandButton}>
            <Text style={styles.expandButtonText}>{expanded ? 'Show Less' : 'Show All'}</Text>
            <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color="#60a5fa" />
          </Pressable>
        )}
      </View>
      {displayItems.length === 0 ? (
        <Text style={styles.tileEmpty}>Not specified</Text>
      ) : (
        <View style={styles.tileChipWrap}>
          {displayItems.map((item, idx) => (
            <View key={idx} style={styles.siteChip}>
              <Text style={styles.siteChipText}>{item.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase())}</Text>
            </View>
          ))}
        </View>
      )}
      {!expanded && remaining > 0 ? (
        <Pressable onPress={() => setExpanded(true)} style={styles.showMoreButton}>
          <Text style={styles.showMoreText}>Show {remaining} more sites</Text>
          <Ionicons name="chevron-down" size={14} color="#60a5fa" />
        </Pressable>
      ) : null}
    </View>
  );
}

function SafetyContactsTile({
  manufacturerName,
  manufacturerAddress,
  manufacturerPhones,
  email,
  style,
}: {
  manufacturerName: string;
  manufacturerAddress: string;
  manufacturerPhones: string[];
  email?: string | null;
  style?: StyleProp<ViewStyle>;
}) {
  const addressLabel = manufacturerAddress && manufacturerAddress.trim().length > 0 ? manufacturerAddress : 'No address on file';
  const primaryPhone = manufacturerPhones[0];
  const remainingPhones = Math.max(manufacturerPhones.length - 1, 0);

  return (
    <View style={[styles.safetyTile, style]}>
      <View style={styles.safetyTileHeader}>
        <Ionicons name="shield-checkmark" size={18} color="#22d3ee" />
        <Text style={styles.safetyTileTitle}>Safety & Contacts</Text>
      </View>
      <Text style={styles.safetyTileCopy}>If someone is exposed, call Poison Control immediately.</Text>
      <Pressable style={styles.callNowBtn} onPress={() => Linking.openURL('tel:8002221222').catch(() => {})}>
        <Text style={styles.callNowText}>Call 800-222-1222</Text>
      </Pressable>
      <View style={styles.safetyTileSeparator} />
      <Text style={styles.safetyTileCaption}>Manufacturer</Text>
      <Text style={styles.safetyTileValue}>{manufacturerName}</Text>
      <Text style={styles.safetyTileMeta}>{addressLabel}</Text>
      {primaryPhone ? (
        <Pressable style={styles.phoneChipSingle} onPress={() => Linking.openURL(`tel:${primaryPhone.replace(/[^0-9+]/g, '')}`).catch(() => {})}>
          <Text style={styles.phoneChipText}>{primaryPhone}</Text>
        </Pressable>
      ) : (
        <Text style={styles.safetyTileMeta}>No contact number on file</Text>
      )}
      {remainingPhones > 0 ? (
        <Text style={styles.safetyTileMeta}>+{remainingPhones} more numbers</Text>
      ) : null}
      {email ? (
        <Pressable onPress={() => Linking.openURL(`mailto:${email}`).catch(() => {})}>
          <Text style={styles.emailLink}>{email}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function getSignalPillStyle(word?: string) {
  const v = (word || '').toUpperCase();
  if (v.includes('DANGER')) return { backgroundColor: 'rgba(239,68,68,0.15)', borderColor: '#ef4444', borderWidth: 1 };
  if (v.includes('WARNING')) return { backgroundColor: 'rgba(245,158,11,0.15)', borderColor: '#f59e0b', borderWidth: 1 };
  if (v.includes('CAUTION')) return { backgroundColor: 'rgba(34,197,94,0.15)', borderColor: '#22c55e', borderWidth: 1 };
  return { backgroundColor: '#334155' };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0f1e',
  },
  screen: {
    flex: 1,
    backgroundColor: '#0a0f1e',
  },
  content: {
    flex: 1,
    backgroundColor: '#0a0f1e',
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  gridItemHalf: {
    flex: 1,
    minWidth: 0,
  },
  gridItemFull: {
    width: '100%',
    marginBottom: 12,
  },
  epaInfoCard: {
    backgroundColor: '#0f1b30',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#1f3a5f',
  },
  epaInfoSection: {
    marginBottom: 0,
  },
  epaInfoLabel: {
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: '#64748b',
    marginBottom: 4,
    fontWeight: '600',
  },
  epaInfoValue: {
    fontSize: 15,
    color: '#e2e8f0',
    fontWeight: '600',
  },
  epaInfoSubtitle: {
    marginLeft: 6,
    color: '#e0f2fe',
    fontWeight: '600',
    fontSize: 12,
  },
  epaInfoEmpty: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 4,
  },
  epaInfoMore: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  epaInfoDivider: {
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.15)',
    marginVertical: 10,
  },
  tileChipSmall: {
    backgroundColor: 'rgba(56,189,248,0.14)',
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.4)',
    marginRight: 4,
    marginBottom: 4,
  },
  tileChipSmallText: {
    color: '#bae6fd',
    fontSize: 10,
    fontWeight: '600',
  },
  ingredientsChipSmall: {
    backgroundColor: 'rgba(251,191,36,0.14)',
    borderRadius: 999,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.4)',
    marginRight: 4,
    marginBottom: 4,
  },
  ingredientsChipSmallText: {
    color: '#fef3c7',
    fontSize: 10,
    fontWeight: '600',
  },
  heroCard: {
    backgroundColor: '#10223d',
    borderRadius: 18,
    padding: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.28)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 8,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroTitleGroup: {
    flex: 1,
  },
  heroEyebrow: {
    fontSize: 12,
    fontWeight: '600',
    color: '#93c5fd',
    letterSpacing: 1,
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#f8fafc',
    lineHeight: 28,
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  signalBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    marginLeft: 12,
  },
  signalBadgeText: {
    color: '#f8fafc',
    fontWeight: '700',
    fontSize: 12,
  },
  actionBtn: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    justifyContent: 'center',
  },
  actionBtnActive: {
    backgroundColor: '#1e3a8a',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#cbd5e1',
    marginLeft: 8,
  },
  heroChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 14,
    marginBottom: 4,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
    justifyContent: 'flex-start',
  },
  heroActionButton: {
    marginRight: 12,
    marginBottom: 12,
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 150,
  },
  heroActionFull: {
    marginRight: 0,
    width: '100%',
    alignSelf: 'stretch',
  },
  heroActionTrailing: {
    marginRight: 0,
  },
  heroActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryAction: {
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderColor: 'rgba(96, 165, 250, 0.4)',
    borderWidth: 1,
  },
  secondaryActionText: {
    color: '#93c5fd',
  },
  infoCluster: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  infoStack: {
    flexBasis: '48%',
    maxWidth: '48%',
    minWidth: 160,
    marginBottom: 12,
    flexGrow: 1,
  },
  infoTileStackItem: {
    width: '100%',
  },
  ingredientsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 16,
  },
  infoTile: {
    backgroundColor: '#0f1b30',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#1f3a5f',
  },
  tileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tileTitle: {
    marginLeft: 6,
    color: '#e0f2fe',
    fontWeight: '700',
    fontSize: 13,
  },
  tileEmpty: {
    color: '#94a3b8',
    fontSize: 12,
  },
  tileMore: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  tileChipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
    marginRight: -6,
  },
  tileChip: {
    backgroundColor: 'rgba(56,189,248,0.14)',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.4)',
    marginRight: 6,
    marginBottom: 6,
  },
  tileChipText: {
    color: '#bae6fd',
    fontSize: 12,
    fontWeight: '600',
  },
  safetyTile: {
    backgroundColor: '#0f1b30',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#1f3a5f',
  },
  safetyTileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  safetyTileTitle: {
    marginLeft: 8,
    color: '#bfdbfe',
    fontWeight: '700',
    fontSize: 14,
  },
  safetyTileCopy: {
    color: '#cbd5e1',
    fontSize: 12,
    lineHeight: 16,
  },
  safetyTileSeparator: {
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.2)',
    marginVertical: 12,
  },
  safetyTileCaption: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  safetyTileValue: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '600',
  },
  safetyTileMeta: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 4,
  },
  infoTileLabel: {
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: '#64748b',
    marginBottom: 6,
    fontWeight: '600',
  },
  infoTileValue: {
    fontSize: 15,
    color: '#e2e8f0',
    fontWeight: '600',
  },
  ingredientsCard: {
    backgroundColor: '#0f1b30',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#1f3a5f',
  },
  ingredientsEmpty: {
    color: '#94a3b8',
    fontSize: 12,
  },
  ingredientsChip: {
    backgroundColor: 'rgba(251,191,36,0.14)',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(251,191,36,0.4)',
    marginRight: 6,
    marginBottom: 6,
  },
  ingredientsChipText: {
    color: '#fef3c7',
    fontSize: 12,
    fontWeight: '600',
  },
  infoTileValueDanger: {
    color: '#f87171',
  },
  infoTileValueWarning: {
    color: '#fbbf24',
  },
  infoTileValueSuccess: {
    color: '#34d399',
  },
  section: {
    backgroundColor: '#0f1b30',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#1f3a5f',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  sectionTitle: {
    fontWeight: '600',
    fontSize: 15,
    color: '#cbd5e1',
  },
  sectionValue: {
    fontSize: 14,
    color: '#f1f5f9',
    lineHeight: 20,
  },
  countBadge: {
    fontSize: 12,
    color: '#94a3b8',
    marginLeft: 6,
    fontWeight: '600',
  },
  itemsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
    marginRight: -6,
  },
  tagChip: {
    backgroundColor: 'rgba(59,130,246,0.12)',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(59,130,246,0.3)',
    marginRight: 6,
    marginBottom: 6,
  },
  tagChipText: {
    color: '#bfdbfe',
    fontSize: 12,
    fontWeight: '600',
  },
  remainingText: {
    marginTop: 6,
    color: '#94a3b8',
    fontSize: 12,
    fontStyle: 'italic',
  },
  toggleLink: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: 'rgba(59,130,246,0.12)' },
  toggleLinkText: { color: '#60a5fa', fontWeight: '700', marginRight: 4, fontSize: 12 },
  metaPill: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    backgroundColor: '#334155',
    borderRadius: 10,
    marginRight: 6,
  },
  metaPillInfo: {
    backgroundColor: '#1e40af',
  },
  metaPillText: {
    fontSize: 11,
    color: '#cbd5e1',
    fontWeight: '600',
  },
  recommendationCard: {
    backgroundColor: '#13233c',
    paddingHorizontal: 16,
    paddingVertical: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.35)',
    shadowColor: '#1d4ed8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.24,
    shadowRadius: 12,
    elevation: 5,
  },
  recommendationTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
    color: '#bfdbfe',
  },
  recommendationText: {
    fontSize: 14,
    marginBottom: 8,
    color: '#e0f2fe',
    lineHeight: 20,
  },
  warningText: {
    fontSize: 14,
    marginBottom: 6,
    color: '#fbbf24',
    fontWeight: '600',
    lineHeight: 20,
  },
  callNowBtn: { alignSelf: 'flex-start', backgroundColor: '#ef4444', borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10, marginTop: 6 },
  callNowText: { color: '#fff', fontWeight: '700' },
  manuPhones: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  phoneChip: { backgroundColor: 'rgba(16,185,129,0.12)', borderColor: '#10b981', borderWidth: 1, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 10, marginRight: 8, marginBottom: 8 },
  phoneChipSingle: {
    backgroundColor: 'rgba(16,185,129,0.12)',
    borderColor: '#10b981',
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  phoneChipText: { color: '#10b981', fontWeight: '700', fontSize: 12 },
  emailLink: { color: '#60a5fa', fontSize: 13, fontWeight: '600', marginTop: 8 },
  sitesCard: {
    backgroundColor: '#0f1b30',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#1f3a5f',
  },
  sitesCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderRadius: 8,
    gap: 4,
  },
  expandButtonText: {
    color: '#60a5fa',
    fontSize: 12,
    fontWeight: '600',
  },
  showMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.3)',
    gap: 6,
  },
  showMoreText: {
    color: '#60a5fa',
    fontSize: 13,
    fontWeight: '600',
  },
  siteChip: {
    backgroundColor: 'rgba(52,211,153,0.14)',
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.4)',
    marginRight: 6,
    marginBottom: 6,
  },
  siteChipText: {
    color: '#d1fae5',
    fontSize: 12,
    fontWeight: '600',
  },
  placeholderCard: {
    backgroundColor: '#0f1b30',
    borderRadius: 16,
    paddingVertical: 40,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#1f3a5f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#64748b',
    fontSize: 13,
    fontStyle: 'italic',
  },
  recommendationMeta: {
    color: '#94a3b8',
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: 4,
  },
});
