import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Crypto from 'expo-crypto';
import { enqueueSyncOperation } from '@/lib/database';
import { runSync } from '@/lib/sync-manager';

/**
 * شاشة إدخال نتيجة المقابلة - تعمل دون اتصال.
 * تُخزَّن العملية في طابور المزامنة المحلي (Sync Queue) بمعرّف clientUuid فريد،
 * ثم تُحاول المزامنة فورًا؛ إن فشلت (لا اتصال) تبقى العملية معلّقة لإعادة المحاولة لاحقًا.
 */
export default function MatchResultScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const { match } = route.params;

  const [homeScore, setHomeScore] = useState('');
  const [awayScore, setAwayScore] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (homeScore === '' || awayScore === '') {
      Alert.alert('خطأ', 'الرجاء إدخال النتيجة كاملة');
      return;
    }
    setSaving(true);
    try {
      const clientUuid = Crypto.randomUUID();
      await enqueueSyncOperation({
        clientUuid,
        type: 'match_result',
        payload: {
          matchId: match.id,
          payload: {
            homeScore: Number(homeScore),
            awayScore: Number(awayScore),
          },
        },
      });

      const result = await runSync();
      if (result.ok) {
        Alert.alert('تم الحفظ', 'تم إرسال النتيجة إلى الخادم بنجاح.');
      } else {
        Alert.alert('تم الحفظ محليًا', 'ستتم مزامنة النتيجة تلقائيًا عند توفر الاتصال.');
      }
      navigation.goBack();
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {match.homeTeam?.club?.name} - {match.awayTeam?.club?.name}
      </Text>
      <View style={styles.scoreRow}>
        <TextInput
          style={styles.scoreInput}
          keyboardType="number-pad"
          value={homeScore}
          onChangeText={setHomeScore}
          placeholder="0"
        />
        <Text style={styles.dash}>-</Text>
        <TextInput
          style={styles.scoreInput}
          keyboardType="number-pad"
          value={awayScore}
          onChangeText={setAwayScore}
          placeholder="0"
        />
      </View>
      <TouchableOpacity style={styles.button} onPress={handleSave} disabled={saving}>
        <Text style={styles.buttonText}>{saving ? '...' : 'حفظ النتيجة'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f9fafb' },
  title: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 24 },
  scoreRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  scoreInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    width: 60,
    textAlign: 'center',
    padding: 10,
    backgroundColor: '#fff',
    fontSize: 18,
  },
  dash: { marginHorizontal: 12, fontSize: 20 },
  button: { backgroundColor: '#0f6b3f', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});
