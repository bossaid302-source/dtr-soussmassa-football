import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { getCompletedCountToday, getTotalStreak } = useApp();

  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const completedCount = getCompletedCountToday();
  const streak = getTotalStreak();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <Animated.Text style={[styles.greeting, { color: colors.text }, { transform: [{ scale: scaleAnim }] }]}>
          مرحباً نور! 🌟
        </Animated.Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          يومك المفضل للتعلم والإبداع
        </Text>
      </Animated.View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Text style={styles.statEmoji}>⭐</Text>
          <Text style={[styles.statNumber, { color: colors.primary }]}>{completedCount}</Text>
          <Text style={[styles.statLabel, { color: colors.text }]}>إنجازات اليوم</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <Text style={styles.statEmoji}>🔥</Text>
          <Text style={[styles.statNumber, { color: colors.accent }]}>{streak}</Text>
          <Text style={[styles.statLabel, { color: colors.text }]}>أيام النشاط</Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>اختاري نشاطك 🎯</Text>

      <TouchableOpacity
        style={[styles.activityCard, { backgroundColor: '#FFF0F5', borderColor: '#FFE0EC' }]}
        onPress={() => router.push('/(tabs)/stories')}
        activeOpacity={0.7}
      >
        <Text style={styles.activityEmoji}>📚</Text>
        <View style={styles.activityInfo}>
          <Text style={[styles.activityTitle, { color: colors.text }]}>القصص التعليمية</Text>
          <Text style={[styles.activityDesc, { color: colors.text }]}>اقري قصة جديدة ومثيرة!</Text>
        </View>
        <Text style={styles.activityArrow}>←</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.activityCard, { backgroundColor: '#F0F8FF', borderColor: '#E0E8FF' }]}
        onPress={() => router.push('/(tabs)/routine')}
        activeOpacity={0.7}
      >
        <Text style={styles.activityEmoji}>✅</Text>
        <View style={styles.activityInfo}>
          <Text style={[styles.activityTitle, { color: colors.text }]}>روتيني اليومي</Text>
          <Text style={[styles.activityDesc, { color: colors.text }]}>أنجزي مهامك اليومية!</Text>
        </View>
        <Text style={styles.activityArrow}>←</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.activityCard, { backgroundColor: '#FFF8E1', borderColor: '#FFE9A0' }]}
        onPress={() => router.push('/(tabs)/creative')}
        activeOpacity={0.7}
      >
        <Text style={styles.activityEmoji}>🎨</Text>
        <View style={styles.activityInfo}>
          <Text style={[styles.activityTitle, { color: colors.text }]}>الأنشطة الإبداعية</Text>
          <Text style={[styles.activityDesc, { color: colors.text }]}>ارسمي واكتبي وعوملي!</Text>
        </View>
        <Text style={styles.activityArrow}>←</Text>
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 25,
  },
  statCard: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    width: '45%',
    borderWidth: 1,
  },
  statEmoji: {
    fontSize: 32,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    marginTop: 4,
    opacity: 0.7,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  activityEmoji: {
    fontSize: 36,
  },
  activityInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  activityDesc: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 3,
  },
  activityArrow: {
    fontSize: 20,
    opacity: 0.4,
  },
  bottomPadding: {
    height: 30,
  },
});
