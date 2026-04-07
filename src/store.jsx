import React, { createContext, useContext, useState, useEffect } from 'react';

// Core Habits structure
export const HABITS = [
  { id: 'h1', icon: '⏰', label: 'Trezirea devreme' },
  { id: 'h2', icon: '💪', label: 'Gym (Sală)' },
  { id: 'h3', icon: '📝', label: 'Planificarea zilei' },
  { id: 'h4', icon: '🎯', label: 'Muncă la proiect' },
  { id: 'h5', icon: '🍾', label: 'Fără Alcool' },
  { id: 'h6', icon: '🌿', label: 'Detox Social Media' },
  { id: 'h7', icon: '📔', label: 'Jurnalizare' },
  { id: 'h8', icon: '🚿', label: 'Duș Rece' },
  { id: 'h9', icon: '🧠', label: 'Învățare / Citit' },
];

const STORAGE_KEY = 'quiet_progress_v1';

const defaultState = {
  // Config
  user: {
    name: '',
    webhookUrl: '',
    budgetUrl: '', // added
  },
  lastSyncDate: '',

  // Payload data
  checks: {}, 
  mindset: {}, 
};

const StoreContext = createContext();

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => {
    try {
      const item = window.localStorage.getItem(STORAGE_KEY);
      const parsed = item ? JSON.parse(item) : defaultState;
      // Merge with defaultState softly to ensure new keys exist
      return { 
        ...defaultState, 
        ...parsed,
        user: { ...defaultState.user, ...parsed?.user } 
      };
    } catch (error) {
      console.warn("Storage read error", error);
      return defaultState;
    }
  });

  // Sync to local storage on change
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Actions
  const setUser = (name, webhookUrl, budgetUrl = '') => {
    setData(prev => ({
      ...prev,
      user: { name, webhookUrl, budgetUrl }
    }));
  };

  const updateLastSyncDate = (dateStr) => {
    setData(prev => ({
      ...prev,
      lastSyncDate: dateStr
    }));
  };

  const toggleHabit = (dateStr, habitId) => {
    setData(prev => {
      const dayData = prev.checks[dateStr] || {};
      return {
        ...prev,
        checks: {
          ...prev.checks,
          [dateStr]: {
             ...dayData,
             [habitId]: !dayData[habitId]
          }
        }
      };
    });
  };

  const updateMindset = (dateStr, key, value) => {
    setData(prev => {
      const dayMindset = prev.mindset[dateStr] || { energy: 50, focus: 50, motivation: 50 };
      return {
        ...prev,
        mindset: {
          ...prev.mindset,
          [dateStr]: {
            ...dayMindset,
            [key]: value
          }
        }
      }
    });
  };

  return (
    <StoreContext.Provider value={{ data, toggleHabit, updateMindset, setUser, updateLastSyncDate }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
