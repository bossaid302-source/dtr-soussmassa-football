import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

const characters = [
  { id: 'princess', name: 'أميرة', emoji: '👸' },
  { id: 'knight', name: 'فارس', emoji: '🤴' },
  { id: 'dragon', name: 'تنين', emoji: '🐉' },
  { id: 'fairy', name: 'جنية', emoji: '🧚' },
  { id: 'robot', name: 'روبوت', emoji: '🤖' },
  { id: 'cat', name: 'قطة', emoji: '🐱' },
  { id: 'bird', name: 'طائر', emoji: '🐦' },
  { id: 'tree', name: 'شجرة', emoji: '🌳' },
];

const settings = [
  { id: 'castle', name: 'قصر', emoji: '🏰' },
  { id: 'forest', name: 'غابة', emoji: '🌲' },
  { id: 'space', name: 'فضاء', emoji: '🚀' },
  { id: 'sea', name: 'بحر', emoji: '🌊' },
  { id: 'mountain', name: 'جبل', emoji: '⛰️' },
  { id: 'city', name: 'مدينة', emoji: '🏙️' },
];

export default function WriteStoryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { addStory } = useApp();

  const [selectedCharacters, setSelectedCharacters] = useState<string[]>([]);
  const [selectedSetting, setSelectedSetting] = useState<string | null>(null);
  const [storyContent, setStoryContent] = useState('');
  const [storyTitle, setStoryTitle] = useState('');

  const toggleCharacter = (id: string) => {
    setSelectedCharacters(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const handleSaveStory = () => {
    if (!storyTitle.trim()) {
      Alert.alert('تنبيه', 'اكتب عنوان القصة!');
      return;
    }
    if (!storyContent.trim()) {
      Alert.alert('تنبيه', 'اكتب محتوى القصة!');
      return;
    }

    addStory({
      id: `story_${Date.now()}`,
      title: storyTitle,
      content: storyContent,
      createdAt: new Date().toISOString(),
    });

    Alert.alert('تم الحفظ! 🎉', 'قصتك محفوظة!', [
      { text: 'حسناً', onPress: () => router.back() },
    ]);
  };

  const getPrompt = () => {
    const chars = selectedCharacters
      .map(id => characters.find(c => c.id === id))
      .filter(Boolean)
      .map(c => c!.emoji + ' ' + c!.name)
      .join(' و');
    const setting = settings.find(s => s.id === selectedSetting);

    if (chars && setting) {
      return `${chars} في ${setting.emoji} ${setting.name}...`;
    }
    if (chars) {
      return `${chars}...`;
    }
    if (setting) {
      return `في ${setting.emoji} ${setting.name}...`;
    }
    return 'اختاري الشخصيات والمكان لبدء القصة!';
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={[styles.backText, { color: colors.text }]}>→</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>✍️ تأليفي القصصي</Text>
        <View style={{ width: 40 }} />
      </View>

      <Text style={[styles.sectionLabel, { color: colors.text }]}>👥 اختاري الشخصيات:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
        {characters.map(char => (
          <TouchableOpacity
            key={char.id}
            style={[
              styles.characterChip,
              {
                backgroundColor: selectedCharacters.includes(char.id) ? colors.primary : colors.card,
                borderColor: selectedCharacters.includes(char.id) ? colors.primary : colors.cardBorder,
              },
            ]}
            onPress={() => toggleCharacter(char.id)}
          >
            <Text style={styles.characterEmoji}>{char.emoji}</Text>
            <Text style={[
              styles.characterName,
              { color: selectedCharacters.includes(char.id) ? '#FFF' : colors.text },
            ]}>
              {char.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={[styles.sectionLabel, { color: colors.text }]}>🏠 اختاري المكان:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
        {settings.map(setting => (
          <TouchableOpacity
            key={setting.id}
            style={[
              styles.characterChip,
              {
                backgroundColor: selectedSetting === setting.id ? colors.secondary : colors.card,
                borderColor: selectedSetting === setting.id ? colors.secondary : colors.cardBorder,
              },
            ]}
            onPress={() => setSelectedSetting(setting.id === selectedSetting ? null : setting.id)}
          >
            <Text style={styles.characterEmoji}>{setting.emoji}</Text>
            <Text style={[
              styles.characterName,
              { color: selectedSetting === setting.id ? '#FFF' : colors.text },
            ]}>
              {setting.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={[styles.promptBox, { backgroundColor: `${colors.primary}10`, borderColor: `${colors.primary}30` }]}>
        <Text style={[styles.promptText, { color: colors.text }]}>{getPrompt()}</Text>
      </View>

      <TextInput
        style={[styles.titleInput, { color: colors.text, borderColor: colors.cardBorder, backgroundColor: colors.card }]}
        placeholder="عنوان القصة..."
        placeholderTextColor="#999"
        value={storyTitle}
        onChangeText={setStoryTitle}
      />

      <TextInput
        style={[styles.storyInput, { color: colors.text, borderColor: colors.cardBorder, backgroundColor: colors.card }]}
        placeholder="اكتبي قصتك هنا... ✏️"
        placeholderTextColor="#999"
        value={storyContent}
        onChangeText={setStoryContent}
        multiline
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={[styles.saveButton, { backgroundColor: colors.primary }]}
        onPress={handleSaveStory}
      >
        <Text style={styles.saveButtonText}>💾 حفظ القصة</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 15,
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
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    paddingHorizontal: 20,
    marginTop: 15,
    marginBottom: 8,
  },
  horizontalScroll: {
    paddingHorizontal: 15,
  },
  characterChip: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    marginHorizontal: 5,
    borderWidth: 1,
    minWidth: 80,
  },
  characterEmoji: {
    fontSize: 30,
  },
  characterName: {
    fontSize: 12,
    marginTop: 6,
    fontWeight: '600',
  },
  promptBox: {
    marginHorizontal: 20,
    marginTop: 20,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  promptText: {
    fontSize: 15,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  titleInput: {
    marginHorizontal: 20,
    marginTop: 15,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  storyInput: {
    marginHorizontal: 20,
    marginTop: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 200,
    textAlign: 'right',
  },
  saveButton: {
    marginHorizontal: 20,
    marginTop: 15,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomPadding: {
    height: 40,
  },
});
