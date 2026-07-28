import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import { stories } from '@/constants/stories';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

export default function StoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { markStoryRead, storyProgress } = useApp();

  const story = stories.find(s => s.id === id);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(-1);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizComplete, setQuizComplete] = useState(false);
  const [storyCompleted, setStoryCompleted] = useState(false);

  if (!story) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.text }]}>القصة غير موجودة</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.primary }]}>العودة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const progress = storyProgress[story.id];
  const isRead = progress?.read;

  const handleStartQuiz = () => {
    setShowQuiz(true);
    setCurrentQuizIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizComplete(false);
  };

  const handleAnswer = (index: number) => {
    setSelectedAnswer(index);
    const isCorrect = index === story.quiz[currentQuizIndex].correctIndex;

    setTimeout(() => {
      if (isCorrect) {
        setScore(prev => prev + 1);
      }

      if (currentQuizIndex < story.quiz.length - 1) {
        setCurrentQuizIndex(prev => prev + 1);
        setSelectedAnswer(null);
      } else {
        const finalScore = isCorrect ? score + 1 : score;
        markStoryRead(story.id, finalScore);
        setQuizComplete(true);
        setStoryCompleted(true);
      }
    }, 1000);
  };

  const getCategoryColor = () => {
    switch (story.category) {
      case 'moral': return '#FF6B9D';
      case 'science': return '#7C5CFC';
      case 'general': return '#FFB347';
      default: return colors.primary;
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: getCategoryColor() }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>→</Text>
        </TouchableOpacity>
        <Text style={styles.headerEmoji}>{story.emoji}</Text>
        <Text style={styles.headerTitle}>{story.title}</Text>
        {isRead && <Text style={styles.readBadge}>✓ مقروءة سابقاً</Text>}
      </View>

      {!showQuiz && !storyCompleted && (
        <View style={styles.contentSection}>
          <Text style={[styles.sectionLabel, { color: getCategoryColor() }]}>📖 القصة</Text>
          <Text style={[styles.storyContent, { color: colors.text }]}>{story.content}</Text>

          <View style={[styles.moralCard, { backgroundColor: `${getCategoryColor()}15`, borderColor: `${getCategoryColor()}30` }]}>
            <Text style={[styles.moralLabel, { color: getCategoryColor() }]}>💡 الدرس</Text>
            <Text style={[styles.moralText, { color: colors.text }]}>{story.moral}</Text>
          </View>

          <TouchableOpacity
            style={[styles.quizButton, { backgroundColor: getCategoryColor() }]}
            onPress={handleStartQuiz}
          >
            <Text style={styles.quizButtonText}>🎯 ابدأ الاختبار</Text>
          </TouchableOpacity>
        </View>
      )}

      {showQuiz && !quizComplete && currentQuizIndex < story.quiz.length && (
        <View style={styles.quizSection}>
          <Text style={[styles.quizProgress, { color: colors.text }]}>
            السؤال {currentQuizIndex + 1} من {story.quiz.length}
          </Text>
          <View style={[styles.quizCard, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
            <Text style={[styles.quizQuestion, { color: colors.text }]}>
              {story.quiz[currentQuizIndex].question}
            </Text>

            {story.quiz[currentQuizIndex].options.map((option, index) => {
              const isSelected = selectedAnswer === index;
              const isCorrect = index === story.quiz[currentQuizIndex].correctIndex;
              const showResult = selectedAnswer !== null;

              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionButton,
                    {
                      backgroundColor: showResult
                        ? isCorrect
                          ? '#E8F5E9'
                          : isSelected
                          ? '#FFEBEE'
                          : colors.card
                        : colors.surface,
                      borderColor: showResult
                        ? isCorrect
                          ? '#4CAF50'
                          : isSelected
                          ? '#F44336'
                          : colors.cardBorder
                        : colors.cardBorder,
                    },
                  ]}
                  onPress={() => !showResult && handleAnswer(index)}
                  disabled={showResult}
                >
                  <Text style={[
                    styles.optionText,
                    { color: colors.text },
                    showResult && isCorrect && styles.correctText,
                    showResult && isSelected && !isCorrect && styles.wrongText,
                  ]}>
                    {option}
                  </Text>
                  {showResult && isCorrect && <Text style={styles.correctIcon}>✓</Text>}
                  {showResult && isSelected && !isCorrect && <Text style={styles.wrongIcon}>✗</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {quizComplete && (
        <View style={styles.resultSection}>
          <Text style={styles.resultEmoji}>
            {score === story.quiz.length ? '🎉' : score >= story.quiz.length / 2 ? '👏' : '💪'}
          </Text>
          <Text style={[styles.resultTitle, { color: colors.text }]}>
            {score === story.quiz.length
              ? 'ممتاز! نتيجتك مثالية!'
              : score >= story.quiz.length / 2
              ? 'أحسنت! نتيجة جيدة!'
              : 'حاولِ مرة أخرى!'}
          </Text>
          <Text style={[styles.resultScore, { color: colors.primary }]}>
            {score}/{story.quiz.length}
          </Text>
          <TouchableOpacity
            style={[styles.homeButton, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/')}
          >
            <Text style={styles.homeButtonText}>🏠 العودة للرئيسية</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.retryButton, { borderColor: colors.primary }]}
            onPress={() => {
              setShowQuiz(false);
              setCurrentQuizIndex(0);
              setSelectedAnswer(null);
              setScore(0);
              setQuizComplete(false);
              setStoryCompleted(false);
            }}
          >
            <Text style={[styles.retryButtonText, { color: colors.primary }]}>🔄 إعادة الاختبار</Text>
          </TouchableOpacity>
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
  errorText: {
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  backLink: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 15,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: '#FFF',
  },
  headerEmoji: {
    fontSize: 50,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 10,
    textAlign: 'center',
  },
  readBadge: {
    fontSize: 12,
    color: '#FFF',
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 10,
    overflow: 'hidden',
  },
  contentSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  storyContent: {
    fontSize: 16,
    lineHeight: 28,
    textAlign: 'right',
  },
  moralCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  moralLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  moralText: {
    fontSize: 15,
    lineHeight: 24,
  },
  quizButton: {
    marginTop: 25,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  quizButtonText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  quizSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  quizProgress: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '600',
  },
  quizCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  quizQuestion: {
    fontSize: 17,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 26,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  optionText: {
    fontSize: 14,
    flex: 1,
    textAlign: 'right',
  },
  correctText: {
    color: '#2E7D32',
    fontWeight: 'bold',
  },
  wrongText: {
    color: '#C62828',
  },
  correctIcon: {
    fontSize: 18,
    color: '#4CAF50',
    marginLeft: 10,
  },
  wrongIcon: {
    fontSize: 18,
    color: '#F44336',
    marginLeft: 10,
  },
  resultSection: {
    paddingHorizontal: 20,
    paddingTop: 40,
    alignItems: 'center',
  },
  resultEmoji: {
    fontSize: 60,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 15,
  },
  resultScore: {
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: 10,
  },
  homeButton: {
    marginTop: 30,
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 14,
  },
  homeButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  retryButton: {
    marginTop: 12,
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 14,
    borderWidth: 2,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomPadding: {
    height: 40,
  },
});
