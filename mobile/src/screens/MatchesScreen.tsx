import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getLocalMatches } from '@/lib/database';
import { runSync } from '@/lib/sync-manager';

/**
 * قائمة مباريات المدرب - تُقرأ من قاعدة البيانات المحلية (SQLite) دائمًا،
 * حتى دون اتصال. السحب للتحديث (pull-to-refresh) يشغّل المزامنة إن توفّر الاتصال.
 */
export default function MatchesScreen() {
  const navigation = useNavigation<any>();
  const [matches, setMatches] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const loadLocal = useCallback(async () => {
    const local = await getLocalMatches();
    setMatches(local);
  }, []);

  useEffect(() => {
    loadLocal();
  }, [loadLocal]);

  async function handleRefresh() {
    setRefreshing(true);
    const result = await runSync();
    setSyncMessage(result.ok ? null : result.error || null);
    await loadLocal();
    setRefreshing(false);
  }

  return (
    <View style={styles.container}>
      {syncMessage && <Text style={styles.offlineBanner}>{syncMessage}</Text>}
      <FlatList
        data={matches}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListEmptyComponent={
          <Text style={styles.empty}>لا توجد مباريات محمّلة محليًا بعد. اسحب للتحديث.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('MatchResult', { match: item })}
          >
            <Text style={styles.matchTitle}>
              {item.homeTeam?.club?.name} - {item.awayTeam?.club?.name}
            </Text>
            <Text style={styles.matchInfo}>
              {item.status} — {new Date(item.scheduledAt).toLocaleDateString()}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 12 },
  offlineBanner: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
    textAlign: 'right',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  matchTitle: { fontWeight: 'bold', textAlign: 'right', marginBottom: 4 },
  matchInfo: { color: '#6b7280', textAlign: 'right' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40 },
});
