import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

interface Song {
  id: string;
  title: string;
  artist: string;
  emoji: string;
  color: string;
  lyrics: string;
}

const songs: Song[] = [
  {
    id: 'song_1',
    title: 'أنا بنت صغيره',
    artist: 'أغنية تعليمية',
    emoji: '👧',
    color: '#FF6B9D',
    lyrics: 'أنا بنت صغيره\nبحب أتعلم\nكل يوم قصة جديدة\nتفرّح قلبي',
  },
  {
    id: 'song_2',
    title: 'الحروف العربية',
    artist: 'أغنية الحروف',
    emoji: '📚',
    color: '#7C5CFC',
    lyrics: 'ألف باء تاء ثاء\nحروف كتير حلوة\nعلّمني أكتب وأقرأ\nوأكون بنت شاطرة',
  },
  {
    id: 'song_3',
    title: 'أغنية الماء',
    artist: 'أغنية العلم',
    emoji: '💧',
    color: '#2196F3',
    lyrics: 'الماء نعمة من الله\nيروي الزهور والأشجار\nبدونه ما نقدر نعيش\nفنشكر الله دائماً',
  },
  {
    id: 'song_4',
    title: 'أغنية الشجرة',
    artist: 'أغنية الطبيعة',
    emoji: '🌳',
    color: '#4CAF50',
    lyrics: 'شجرة في الحديقة\nورقها أخضر جميل\nتعطينا ظلّ وسكينة\nونحن نحبها كثير',
  },
  {
    id: 'song_5',
    title: 'أغنية النجوم',
    artist: 'أغنية الليل',
    emoji: '⭐',
    color: '#FFB347',
    lyrics: 'النجوم في السماء\nتلمع في الليل\nأحلى من الألعاب\nوأحلى من العسل',
  },
  {
    id: 'song_6',
    title: 'أغنية الصلاة',
    artist: 'أغنية دينية',
    emoji: '🤲',
    color: '#9C27B0',
    lyrics: 'نصلي لله تعالى\nبشكل جميل وصافي\nالصلاة نور لنا\nتقرّبنا من الله',
  },
];

export default function MusicScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={[styles.backText, { color: colors.text }]}>←</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>🎵 موسيقى وغناء</Text>
        <View style={{ width: 40 }} />
      </View>

      {!selectedSong ? (
        <View>
          <Text style={[styles.subtitle, { color: colors.text }]}>اختاري أغنية للمشاهدة! 🎶</Text>

          {songs.map(song => (
            <TouchableOpacity
              key={song.id}
              style={[styles.songCard, { backgroundColor: `${song.color}15`, borderColor: `${song.color}30` }]}
              onPress={() => setSelectedSong(song)}
              activeOpacity={0.7}
            >
              <Text style={styles.songEmoji}>{song.emoji}</Text>
              <View style={styles.songInfo}>
                <Text style={[styles.songTitle, { color: colors.text }]}>{song.title}</Text>
                <Text style={[styles.songArtist, { color: colors.text }]}>{song.artist}</Text>
              </View>
              <Text style={[styles.playIcon, { color: song.color }]}>▶</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View style={styles.playerSection}>
          <TouchableOpacity
            style={[styles.backToList, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
            onPress={() => {
              setSelectedSong(null);
              setIsPlaying(false);
            }}
          >
            <Text style={[styles.backToListText, { color: colors.text }]}>← العودة للقائمة</Text>
          </TouchableOpacity>

          <View style={[styles.nowPlaying, { backgroundColor: `${selectedSong.color}15`, borderColor: `${selectedSong.color}30` }]}>
            <Text style={styles.nowPlayingEmoji}>{selectedSong.emoji}</Text>
            <Text style={[styles.nowPlayingTitle, { color: colors.text }]}>{selectedSong.title}</Text>
            <Text style={[styles.nowPlayingArtist, { color: colors.text }]}>{selectedSong.artist}</Text>
          </View>

          <View style={[styles.lyricsCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.lyricsTitle, { color: selectedSong.color }]}>🎤 الكلمات</Text>
            <Text style={[styles.lyricsText, { color: colors.text }]}>{selectedSong.lyrics}</Text>
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={[styles.controlButton, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
              onPress={() => setIsPlaying(!isPlaying)}
            >
              <Text style={styles.controlEmoji}>{isPlaying ? '⏸️' : '▶️'}</Text>
            </TouchableOpacity>
          </View>

          <Text style={[styles.tipText, { color: colors.text }]}>
            💡 اقرأي الكلمات بصوت عالٍ وغني مع الأغنية!
          </Text>
        </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 22,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    opacity: 0.6,
    marginBottom: 20,
    marginTop: 5,
  },
  songCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  songEmoji: {
    fontSize: 36,
  },
  songInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  songArtist: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 3,
  },
  playIcon: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  playerSection: {
    paddingHorizontal: 20,
  },
  backToList: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 20,
  },
  backToListText: {
    fontWeight: '600',
    fontSize: 14,
  },
  nowPlaying: {
    alignItems: 'center',
    padding: 25,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 20,
  },
  nowPlayingEmoji: {
    fontSize: 50,
  },
  nowPlayingTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 12,
  },
  nowPlayingArtist: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 5,
  },
  lyricsCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
  },
  lyricsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  lyricsText: {
    fontSize: 17,
    lineHeight: 32,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  controlButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlEmoji: {
    fontSize: 30,
  },
  tipText: {
    fontSize: 13,
    textAlign: 'center',
    opacity: 0.6,
    fontStyle: 'italic',
  },
  bottomPadding: {
    height: 40,
  },
});
