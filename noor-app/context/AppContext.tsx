import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CompletedActivity {
  id: string;
  title: string;
  date: string;
  emoji: string;
}

export interface StoryProgress {
  storyId: string;
  read: boolean;
  quizScore: number;
  completedAt: string | null;
}

export interface DrawingEntry {
  id: string;
  name: string;
  dataUrl: string;
  createdAt: string;
}

export interface StoryEntry {
  id: string;
  title: string;
  content: string;
  createdAt: string;
}

interface AppState {
  completedActivities: CompletedActivity[];
  storyProgress: Record<string, StoryProgress>;
  drawings: DrawingEntry[];
  stories: StoryEntry[];
  todayRoutine: string[];
}

interface AppContextType extends AppState {
  addCompletedActivity: (activity: CompletedActivity) => void;
  removeCompletedActivity: (id: string) => void;
  markStoryRead: (storyId: string, score: number) => void;
  addDrawing: (drawing: DrawingEntry) => void;
  removeDrawing: (id: string) => void;
  addStory: (story: StoryEntry) => void;
  removeStory: (id: string) => void;
  toggleRoutineItem: (id: string) => void;
  addRoutineItem: (id: string) => void;
  removeRoutineItem: (id: string) => void;
  getTodayActivities: () => CompletedActivity[];
  getCompletedCountToday: () => number;
  getTotalStreak: () => number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = '@noor_app_data';

const defaultRoutine = [
  'routine_morning_prayer',
  'routine_breakfast',
  'routine_brush_teeth',
  'routine_school',
  'routine_homework',
  'routine_read_story',
  'routine_play',
  'routine_dinner',
  'routine_sleep',
];

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    completedActivities: [],
    storyProgress: {},
    drawings: [],
    stories: [],
    todayRoutine: defaultRoutine,
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    saveData(state);
  }, [state]);

  const loadData = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        setState(JSON.parse(data));
      }
    } catch (e) {
      console.error('Failed to load data:', e);
    }
  };

  const saveData = async (data: AppState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save data:', e);
    }
  };

  const addCompletedActivity = (activity: CompletedActivity) => {
    setState(prev => ({
      ...prev,
      completedActivities: [...prev.completedActivities, activity],
    }));
  };

  const removeCompletedActivity = (id: string) => {
    setState(prev => ({
      ...prev,
      completedActivities: prev.completedActivities.filter(a => a.id !== id),
    }));
  };

  const markStoryRead = (storyId: string, score: number) => {
    setState(prev => ({
      ...prev,
      storyProgress: {
        ...prev.storyProgress,
        [storyId]: {
          storyId,
          read: true,
          quizScore: score,
          completedAt: new Date().toISOString(),
        },
      },
    }));
  };

  const addDrawing = (drawing: DrawingEntry) => {
    setState(prev => ({
      ...prev,
      drawings: [...prev.drawings, drawing],
    }));
  };

  const removeDrawing = (id: string) => {
    setState(prev => ({
      ...prev,
      drawings: prev.drawings.filter(d => d.id !== id),
    }));
  };

  const addStory = (story: StoryEntry) => {
    setState(prev => ({
      ...prev,
      stories: [...prev.stories, story],
    }));
  };

  const removeStory = (id: string) => {
    setState(prev => ({
      ...prev,
      stories: prev.stories.filter(s => s.id !== id),
    }));
  };

  const toggleRoutineItem = (id: string) => {
    setState(prev => {
      const today = new Date().toISOString().split('T')[0];
      const exists = prev.completedActivities.find(
        a => a.id === id && a.date === today
      );
      if (exists) {
        return {
          ...prev,
          completedActivities: prev.completedActivities.filter(
            a => !(a.id === id && a.date === today)
          ),
        };
      } else {
        return {
          ...prev,
          completedActivities: [
            ...prev.completedActivities,
            { id, title: id, date: today, emoji: '' },
          ],
        };
      }
    });
  };

  const addRoutineItem = (id: string) => {
    setState(prev => ({
      ...prev,
      todayRoutine: [...prev.todayRoutine, id],
    }));
  };

  const removeRoutineItem = (id: string) => {
    setState(prev => ({
      ...prev,
      todayRoutine: prev.todayRoutine.filter(i => i !== id),
    }));
  };

  const getTodayActivities = () => {
    const today = new Date().toISOString().split('T')[0];
    return state.completedActivities.filter(a => a.date === today);
  };

  const getCompletedCountToday = () => {
    return getTodayActivities().length;
  };

  const getTotalStreak = () => {
    const dates = [...new Set(state.completedActivities.map(a => a.date))].sort();
    return dates.length;
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        addCompletedActivity,
        removeCompletedActivity,
        markStoryRead,
        addDrawing,
        removeDrawing,
        addStory,
        removeStory,
        toggleRoutineItem,
        addRoutineItem,
        removeRoutineItem,
        getTodayActivities,
        getCompletedCountToday,
        getTotalStreak,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
