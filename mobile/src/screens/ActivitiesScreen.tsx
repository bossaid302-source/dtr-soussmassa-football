import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { api, getToken } from '@/lib/api';

export default function ActivitiesScreen() {
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    try {
      const data = await api.activities(token);
      setActivities(data);
      setError(null);
    } catch (e: any) {
      setError(e?.message || 'تعذر تحميل الأنشطة');
    }
  }, []);

  useEffect(() => { load().finally(() => setLoading(false)); }, [load]);

  async function handleRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      {error && <Text style={styles.errorBanner}>{error}</Text>}
      <FlatList
        data={activities}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد أنشطة</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card}>
            <Text style={styles.name}>{item.title}</Text>
            <Text style={styles.info}>{item.type} — {new Date(item.startDate).toLocaleDateString()}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb', padding: 12 },
  card: { backgroundColor: '#fff', borderRadius: 8, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#e5e7eb' },
  name: { fontWeight: 'bold', textAlign: 'right', marginBottom: 4 },
  info: { color: '#6b7280', textAlign: 'right' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40 },
  errorBanner: { backgroundColor: '#fef2f2', color: '#991b1b', padding: 8, borderRadius: 6, marginBottom: 8, textAlign: 'right' },
});
