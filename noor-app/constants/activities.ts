export interface RoutineItem {
  id: string;
  title: string;
  emoji: string;
  category: 'morning' | 'afternoon' | 'evening';
}

export const routineItems: RoutineItem[] = [
  { id: 'routine_morning_prayer', title: 'الصلاة الصباحية', emoji: '🤲', category: 'morning' },
  { id: 'routine_wake_up', title: 'الاستيقاظ واللباس', emoji: '⏰', category: 'morning' },
  { id: 'routine_breakfast', title: 'الفطور الصحي', emoji: '🥣', category: 'morning' },
  { id: 'routine_brush_teeth', title: 'تنظيف الأسنان', emoji: '🪥', category: 'morning' },
  { id: 'routine_hair', title: 'تسريح الشعر', emoji: '💇', category: 'morning' },
  { id: 'routine_school', title: 'المدرسة', emoji: '🏫', category: 'morning' },
  { id: 'routine_homework', title: 'الواجب المدرسي', emoji: '📝', category: 'afternoon' },
  { id: 'routine_snack', title: 'الوجبة الخفيفة', emoji: '🍎', category: 'afternoon' },
  { id: 'routine_play', title: 'اللعب والاسترخاء', emoji: '🎠', category: 'afternoon' },
  { id: 'routine_read_story', title: 'قراءة قصة', emoji: '📖', category: 'evening' },
  { id: 'routine_art', title: 'نشاط إبداعي', emoji: '🎨', category: 'evening' },
  { id: 'routine_dinner', title: 'العشاء', emoji: '🍽️', category: 'evening' },
  { id: 'routine_dhikr', title: 'الذكر قبل النوم', emoji: '🌙', category: 'evening' },
  { id: 'routine_sleep', title: 'النوم المبكر', emoji: '😴', category: 'evening' },
];

export const defaultRoutineOrder: string[] = routineItems.map(item => item.id);
