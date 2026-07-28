import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import { stories, Story } from '@/constants/stories';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

type Category = 'all' | 'moral' | 'science' | 'general';

const categoryLabels: Record<Category, string> = {
  all: 'الكل',
  moral: 'أخلاقية',
  science: 'علمية',
  general: 'متنوعة',
};

export default function StoriesScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { storyProgress } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');

  const filteredStories = selectedCategory === 'all'
    ? stories
    : stories.filter(s => s.category === selectedCategory);

  const getCategoryColor = (cat: Category) => {
    switch (cat) {
      case 'moral': return '#FF6B9D';
      case 'science': return '#7C5CFC';
      case 'general': return '#FFB347';
      default: return colors.primary;
    }
  };

  const renderStoryCard = (story: Story) => {
    const progress = storyProgress[story.id];
    const isRead = progress?.read;

    return (
      <TouchableOpacity
        key={story.id}
        style={[
          styles.storyCard,
          {
            backgroundColor: isRead ? '#E8F5E9' : colors.card,
            borderColor: isRead ? '#A5D6A7' : colors.cardBorder,
          },
        ]}
        onPress={() => router.push(`/story/${story.id}`)}
        activeOpacity={0.7}
      >
        <View style={styles.storyHeader}>
          <Text style={styles.storyEmoji}>{story.emoji}</Text>
          {isRead && <Text style={styles.readBadge}>✓ مقروءة</Text>}
        </View>
        <Text style={[styles.storyTitle, { color: colors.text }]}>{story.title}</Text>
        <View style={styles.categoryBadge}>
          <Text style={[styles.categoryText, { color: getCategoryColor(story.category) }]}>
            {categoryLabels[story.category]}
          </Text>
        </View>
        {isRead && progress.quizScore > 0 && (
          <Text style={styles.scoreText}>🌟 {progress.quizScore}/2</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>📚 القصص التعليمية</Text>
        <Text style={[styles.headerSubtitle, { color: colors.text }]}>اخاري قصة ومتعي بالقراءة!</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryFilter}>
        {(Object.keys(categoryLabels) as Category[]).map(cat => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.categoryChip,
              {
                backgroundColor: selectedCategory === cat ? getCategoryColor(cat) : colors.card,
                borderColor: selectedCategory === cat ? getCategoryColor(cat) : colors.cardBorder,
              },
            ]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[
              styles.categoryChipText,
              { color: selectedCategory === cat ? '#FFF' : colors.text },
            ]}>
              {categoryLabels[cat]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredStories}
        keyExtractor={item => item.id}
        renderItem={({ item }) => renderStoryCard(item)}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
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
  categoryFilter: {
    paddingHorizontal: 15,
    marginBottom: 15,
    maxHeight: 45,
  },
  categoryChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 5,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  listContent: {
    paddingBottom: 20,
  },
  storyCard: {
    width: '48%',
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  storyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storyEmoji: {
    fontSize: 32,
  },
  readBadge: {
    fontSize: 10,
    color: '#4CAF50',
    fontWeight: '600',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
  storyTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
  categoryBadge: {
    alignItems: 'center',
    marginTop: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  scoreText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },
});
