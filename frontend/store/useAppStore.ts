import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AppConfig {
  name: string;
  displayName: string;
  icon: string;
  enabled: boolean;
  timeLimit: number; // in minutes
}

export interface BlockStats {
  date: string;
  timeSaved: number; // in minutes
  blockCount: number;
}

interface AppState {
  apps: Record<string, AppConfig>;
  stats: BlockStats[];
  isFirstLaunch: boolean;
  isMonitoring: boolean;
  
  // Actions
  setAppEnabled: (appName: string, enabled: boolean) => void;
  setAppTimeLimit: (appName: string, timeLimit: number) => void;
  setMonitoring: (enabled: boolean) => void;
  completeOnboarding: () => void;
  addBlockEvent: (appName: string, timeSaved: number) => void;
  getTodayStats: () => BlockStats;
  loadFromStorage: () => Promise<void>;
  saveToStorage: () => Promise<void>;
}

const STORAGE_KEY = '@noscroll_data';

const initialApps: Record<string, AppConfig> = {
  instagram: {
    name: 'instagram',
    displayName: 'Instagram Reels',
    icon: 'logo-instagram',
    enabled: true,
    timeLimit: 5, // 5 minutes default
  },
  youtube: {
    name: 'youtube',
    displayName: 'YouTube Shorts',
    icon: 'logo-youtube',
    enabled: true,
    timeLimit: 5, // 5 minutes default
  },
};

export const useAppStore = create<AppState>((set, get) => ({
  apps: initialApps,
  stats: [],
  isFirstLaunch: true,
  isMonitoring: false,

  setAppEnabled: (appName, enabled) => {
    set((state) => ({
      apps: {
        ...state.apps,
        [appName]: { ...state.apps[appName], enabled },
      },
    }));
    get().saveToStorage();
  },

  setAppTimeLimit: (appName, timeLimit) => {
    set((state) => ({
      apps: {
        ...state.apps,
        [appName]: { ...state.apps[appName], timeLimit },
      },
    }));
    get().saveToStorage();
  },

  setMonitoring: (enabled) => {
    set({ isMonitoring: enabled });
    get().saveToStorage();
  },

  completeOnboarding: () => {
    set({ isFirstLaunch: false, isMonitoring: true });
    get().saveToStorage();
  },

  addBlockEvent: (appName, timeSaved) => {
    const today = new Date().toISOString().split('T')[0];
    set((state) => {
      const existingStatIndex = state.stats.findIndex(s => s.date === today);
      let newStats = [...state.stats];
      
      if (existingStatIndex >= 0) {
        newStats[existingStatIndex] = {
          ...newStats[existingStatIndex],
          timeSaved: newStats[existingStatIndex].timeSaved + timeSaved,
          blockCount: newStats[existingStatIndex].blockCount + 1,
        };
      } else {
        newStats.push({
          date: today,
          timeSaved,
          blockCount: 1,
        });
      }
      
      return { stats: newStats };
    });
    get().saveToStorage();
  },

  getTodayStats: () => {
    const today = new Date().toISOString().split('T')[0];
    const todayStats = get().stats.find(s => s.date === today);
    return todayStats || { date: today, timeSaved: 0, blockCount: 0 };
  },

  loadFromStorage: async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        set({
          apps: parsed.apps || initialApps,
          stats: parsed.stats || [],
          isFirstLaunch: parsed.isFirstLaunch ?? true,
          isMonitoring: parsed.isMonitoring ?? false,
        });
      }
    } catch (error) {
      console.error('Error loading from storage:', error);
    }
  },

  saveToStorage: async () => {
    try {
      const state = get();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({
        apps: state.apps,
        stats: state.stats,
        isFirstLaunch: state.isFirstLaunch,
        isMonitoring: state.isMonitoring,
      }));
    } catch (error) {
      console.error('Error saving to storage:', error);
    }
  },
}));