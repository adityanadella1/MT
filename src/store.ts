import { useState, useEffect } from 'react';
// import { get, set } from 'idb-keyval';

// -- Update this URL to your deployed Render/Railway URL later --
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/data';

export type Category = string;

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  date: string;
  note: string;
}

export interface Note {
  id: string;
  title: string;
  content: string; // Transcribed or text content
  date: string; // creation date
}

export interface Reminder {
  id: string;
  title: string;
  timeRange: string; // e.g., "9:00am to 9:50am"
  date: string; // yyyy-mm-dd
}

export interface StickyTask {
  id: string;
  content: string;
  isDone: boolean;
  date: string; // yyyy-mm-dd
}

export interface Plan {
  id: string;
  title: string;
  budget: number;
  date: string; // the planned date (from the calendar)
}

export interface Saving {
  id: string;
  item: string; // e.g. "Skipped coffee"
  amount: number;
  date: string;
}

export interface AppState {
  expenses: Expense[];
  notes: Note[];
  reminders: Reminder[];
  stickyTasks: StickyTask[];
  plans: Plan[];
  savings: Saving[];
  currency: string;
}

const DEFAULT_STATE: AppState = {
  expenses: [],
  notes: [],
  reminders: [],
  stickyTasks: [],
  plans: [],
  savings: [],
  currency: 'USD',
};


export function useAppStore() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch from Express Backend
        const response = await fetch(API_URL);
        const data = await response.json();
        
        if (data) {
          // Merge with DEFAULT_STATE to support backward compatibility
          setState({
            ...DEFAULT_STATE,
            ...data,
            notes: data.notes || DEFAULT_STATE.notes,
            reminders: data.reminders || DEFAULT_STATE.reminders,
            stickyTasks: data.stickyTasks || DEFAULT_STATE.stickyTasks,
            plans: data.plans || DEFAULT_STATE.plans,
            savings: data.savings || DEFAULT_STATE.savings,
          });
        }
      } catch (e) {
        console.error('Failed to load backend data (make sure the backend is running!):', e);
      } finally {
        setIsLoaded(true);
      }
    }
    loadData();
  }, []);

  const saveState = async (newState: AppState) => {
    setState(newState);
    try {
      // Save directly to Express Backend
      await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newState),
      });
    } catch (e) {
      console.error('Failed to save data to backend:', e);
    }
  };

  const generateId = () => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = { ...expense, id: generateId() };
    saveState({ ...state, expenses: [newExpense, ...state.expenses] });
  };

  const updateExpense = (id: string, updates: Partial<Expense>) => {
    const updatedExpenses = state.expenses.map(e => 
      e.id === id ? { ...e, ...updates } : e
    );
    saveState({ ...state, expenses: updatedExpenses });
  };

  const addNote = (note: Omit<Note, 'id'>) => {
    const newNote: Note = { ...note, id: generateId() };
    saveState({ ...state, notes: [newNote, ...state.notes] });
  };

  const addReminder = (reminder: Omit<Reminder, 'id'>) => {
    const newReminder: Reminder = { ...reminder, id: generateId() };
    saveState({ ...state, reminders: [...state.reminders, newReminder] });
  };

  const addStickyTask = (task: Omit<StickyTask, 'id'>) => {
    const newTask: StickyTask = { ...task, id: generateId() };
    saveState({ ...state, stickyTasks: [newTask, ...state.stickyTasks] });
  };

  const toggleStickyTask = (id: string) => {
    const newTasks = state.stickyTasks.map(t => t.id === id ? { ...t, isDone: !t.isDone } : t);
    saveState({ ...state, stickyTasks: newTasks });
  };

  const addPlan = (plan: Omit<Plan, 'id'>) => {
    const newPlan: Plan = { ...plan, id: generateId() };
    saveState({ ...state, plans: [newPlan, ...state.plans] });
  };

  const addSaving = (saving: Omit<Saving, 'id'>) => {
    const newSaving: Saving = { ...saving, id: generateId() };
    saveState({ ...state, savings: [newSaving, ...state.savings] });
  };

  const setCurrency = (currency: string) => {
    saveState({ ...state, currency });
  };

  const getTotalSpent = () => state.expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const getTotalSavings = () => state.savings.reduce((acc, curr) => acc + curr.amount, 0);

  const getExpensesByCategory = () => {
    const map = new Map<Category, number>();
    state.expenses.forEach(e => {
      map.set(e.category, (map.get(e.category) || 0) + e.amount);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  };

  return {
    state,
    isLoaded,
    addExpense,
    updateExpense,
    addNote,
    addReminder,
    addStickyTask,
    toggleStickyTask,
    addPlan,
    addSaving,
    setCurrency,
    getTotalSpent,
    getTotalSavings,
    getExpensesByCategory
  };
}
