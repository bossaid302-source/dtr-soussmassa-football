import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function CreativeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { drawings, stories } = useApp();

  const activities = [
    {
      id: 'coloring',
      title: 'تلوين ورسم',
      emoji: '🎨',
      desc: 'ارسمي ولوني بألوانك المفضلة',
      color: '#FF6B9D',
      bgColor: '#FFF0F5',
      route: '/color',
    },
    {
      id: 'writing',
      title: 'تأليف قصص',
      emoji: '✍️',
      desc: 'اختاري شخصيات واكتبي قصة',
      color: '#7C5CFC',
      bgColor: '#F0F0FF',
      route: '/write-story',
    },
    {
      id: 'music',
      title: 'موسيقى وغناء',
      emoji: '🎵',
      desc: 'استمعي لأغاني تعليمية ممتعة',
      color: '#FFB347',
      bgColor: '#FFF8E1',
      route: '/music',
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>🎨 الأنشطة الإبداعية</Text>
        <Text style={[styles.headerSubtitle, { color: colors.text }]}>عبّري عن إبداعك!</Text>
      </View>

      {activities.map(activity => (
        <TouchableOpacity
          key={activity.id}
          style={[styles.activityCard, { backgroundColor: activity.bgColor, borderColor: `${activity.color}33` }]}
          onPress={() => router.push(activity.route as any)}
          activeOpacity={0.7}
        >
          <Text style={styles.activityEmoji}>{activity.emoji}</Text>
          <View style={styles.activityInfo}>
            <Text style={[styles.activityTitle, { color: colors.text }]}>{activity.title}</Text>
            <Text style={[styles.activityDesc, { color: colors.text }]}>{activity.desc}</Text>
          </View>
          <Text style={[styles.arrow, { color: activity.color }]}>←</Text>
        </TouchableOpacity>
      ))}

      {drawings.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>🖼️ رسوماتي ({drawings.length})</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.drawingsScroll}>
            {drawings.slice(-5).reverse().map(drawing => (
              <View key={drawing.id} style={[styles.drawingPreview, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <Text style={styles.drawingEmoji}>🎨</Text>
                <Text style={[styles.drawingName, { color: colors.text }]} numberOfLines={1}>{drawing.name}</Text>
              </View>
            ))}
          </ScrollView>
        </>
      )}

      {stories.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>📝 قصصي ({stories.length})</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.drawingsScroll}>
            {stories.slice(-5).reverse().map(story => (
              <View key={story.id} style={[styles.drawingPreview, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
                <Text style={styles.drawingEmoji}>📖</Text>
                <Text style={[styles.drawingName, { color: colors.text }]} numberOfLines={1}>{story.title}</Text>
              </View>
            ))}
          </ScrollView>
        </>
      )}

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
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.6,
    marginTop: 5,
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
    fontSize: 40,
  },
  activityInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  activityDesc: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 4,
  },
  arrow: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 10,
  },
  drawingsScroll: {
    paddingHorizontal: 15,
  },
  drawingPreview: {
    width: 100,
    height: 100,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  drawingEmoji: {
    fontSize: 32,
  },
  drawingName: {
    fontSize: 11,
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '600',
  },
  bottomPadding: {
    height: 30,
  },
});
