import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { useApp } from '@/context/AppContext';
import { routineItems, RoutineItem } from '@/constants/activities';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';

type TimeOfDay = 'morning' | 'afternoon' | 'evening';

const timeLabels: Record<TimeOfDay, string> = {
  morning: '🌅 الصباح',
  afternoon: '☀️ بعد الظهر',
  evening: '🌙 المساء',
};

export default function RoutineScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { todayRoutine, toggleRoutineItem, addRoutineItem, removeRoutineItem, completedActivities } = useApp();
  const [selectedTime, setSelectedTime] = useState<TimeOfDay>('morning');
  const [newItemTitle, setNewItemTitle] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const completedToday = completedActivities.filter(a => a.date === today).map(a => a.id);

  const filteredRoutine = todayRoutine
    .map(id => routineItems.find(item => item.id === id))
    .filter((item): item is RoutineItem => item !== undefined)
    .filter(item => item.category === selectedTime);

  const allFilteredRoutine = todayRoutine
    .map(id => routineItems.find(item => item.id === id))
    .filter((item): item is RoutineItem => item !== undefined);

  const completedCount = allFilteredRoutine.filter(item => completedToday.includes(item.id)).length;
  const totalCount = allFilteredRoutine.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleAddCustomItem = () => {
    if (newItemTitle.trim()) {
      const customId = `custom_${Date.now()}`;
      addRoutineItem(customId);
      setNewItemTitle('');
      setShowAddForm(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>✅ روتيتي اليومية</Text>
        <Text style={[styles.headerSubtitle, { color: colors.text }]}>
          {completedCount}/{totalCount} مهام مكتملة - {progress}%
        </Text>
      </View>

      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBarBg, { backgroundColor: colors.cardBorder }]}>
          <View style={[styles.progressBarFill, { width: `${progress}%`, backgroundColor: colors.primary }]} />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeFilter}>
        {(Object.keys(timeLabels) as TimeOfDay[]).map(time => (
          <TouchableOpacity
            key={time}
            style={[
              styles.timeChip,
              {
                backgroundColor: selectedTime === time ? colors.primary : colors.card,
                borderColor: selectedTime === time ? colors.primary : colors.cardBorder,
              },
            ]}
            onPress={() => setSelectedTime(time)}
          >
            <Text style={[
              styles.timeChipText,
              { color: selectedTime === time ? '#FFF' : colors.text },
            ]}>
              {timeLabels[time]}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filteredRoutine.map(item => {
        const isCompleted = completedToday.includes(item.id);
        return (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.routineItem,
              {
                backgroundColor: isCompleted ? '#E8F5E9' : colors.card,
                borderColor: isCompleted ? '#A5D6A7' : colors.cardBorder,
              },
            ]}
            onPress={() => toggleRoutineItem(item.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.itemEmoji}>{item.emoji}</Text>
            <Text style={[
              styles.itemTitle,
              { color: colors.text },
              isCompleted && styles.itemTitleCompleted,
            ]}>
              {item.title}
            </Text>
            <View style={[
              styles.checkbox,
              { borderColor: isCompleted ? '#4CAF50' : colors.cardBorder },
              isCompleted && styles.checkboxChecked,
            ]}>
              {isCompleted && <Text style={styles.checkmark}>✓</Text>}
            </View>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: colors.secondary }]}
        onPress={() => setShowAddForm(!showAddForm)}
      >
        <Text style={styles.addButtonText}>
          {showAddForm ? 'إلغاء' : '+ أضفي نشاط جديد'}
        </Text>
      </TouchableOpacity>

      {showAddForm && (
        <View style={[styles.addForm, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          <TextInput
            style={[styles.addInput, { color: colors.text, borderColor: colors.cardBorder }]}
            placeholder="اسم النشاط الجديد..."
            placeholderTextColor="#999"
            value={newItemTitle}
            onChangeText={setNewItemTitle}
          />
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: colors.success }]}
            onPress={handleAddCustomItem}
          >
            <Text style={styles.saveButtonText}>حفظ</Text>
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 10,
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
  progressBarContainer: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  progressBarBg: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  timeFilter: {
    paddingHorizontal: 15,
    marginBottom: 15,
    maxHeight: 45,
  },
  timeChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 5,
    borderWidth: 1,
  },
  timeChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  routineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  itemEmoji: {
    fontSize: 28,
  },
  itemTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    marginHorizontal: 12,
  },
  itemTitleCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  checkmark: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  addButton: {
    marginHorizontal: 20,
    marginTop: 15,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  addForm: {
    marginHorizontal: 20,
    marginTop: 10,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
  },
  addInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'right',
  },
  saveButton: {
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  bottomPadding: {
    height: 30,
  },
});
