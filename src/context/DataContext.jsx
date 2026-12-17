import { createContext, useCallback, useContext, useEffect, useReducer, useState } from 'react';
import axios from "axios";
import { useAuth, DEMO_USER } from './AuthContext.jsx';
import { readJSON, writeJSON } from '../utils/storage.js';
import { addDays } from '../utils/format.js';

const DataContext = createContext(null);

const emptyData = (user) => ({
  applications: [],
  interviews: [],
  tasks: [],
  profile: {
    name: user.name, phone: '', college: '', degree: '', branch: '',
    gradYear: '', cgpa: '', skills: [], resume: null,
  },
});

function reducer(state, action) {
  switch (action.type) {
    case 'load':
      return action.data;
    case 'save': {
      const list = state[action.key];
      const exists = list.some((item) => item.id === action.item.id);
      return {
        ...state,
        [action.key]: exists
          ? list.map((item) => (item.id === action.item.id ? action.item : item))
          : [{ ...action.item, id: crypto.randomUUID?.() ?? String(Date.now()) }, ...list],
      };
    }
    case 'remove':
      return { ...state, [action.key]: state[action.key].filter((item) => item.id !== action.id) };
    case 'profile':
      return { ...state, profile: { ...state.profile, ...action.changes } };
    default:
      return state;
  }
}

// Turns "dayOffset" in the sample data into a real date near today.
const withDates = (list, field) =>
  list.map(({ dayOffset, ...item }) => ({ ...item, [field]: addDays(dayOffset) }));

export function DataProvider({ children }) {
  const { user } = useAuth();
  const storageKey = `placementHub:data:${user.email}`;
  const [data, dispatch] = useReducer(reducer, null);
  const [error, setError] = useState('');
  const [saveFailed, setSaveFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const saved = readJSON(storageKey, null);
    const base = emptyData(user);

    if (saved) {
      dispatch({ type: 'load', data: { ...base, ...saved, profile: { ...base.profile, ...saved.profile } } });
      return undefined;
    }
    if (user.email !== DEMO_USER.email) {
      dispatch({ type: 'load', data: base });
      return undefined;
    }

    const controller = new AbortController();
    setError('');
    axios
      .get('/data/seed.json', { signal: controller.signal })
      .then(({ data: seed }) => {
        dispatch({
          type: 'load',
          data: {
            ...base,
            applications: withDates(seed.applications, 'date'),
            interviews: withDates(seed.interviews, 'date'),
            tasks: withDates(seed.tasks, 'deadline'),
          },
        });
      })
      .catch((err) => {
        if (!axios.isCancel(err)) setError('Could not load the sample data.');
      });
    return () => controller.abort();
  }, [storageKey, user, attempt]);

  useEffect(() => {
    if (data) setSaveFailed(!writeJSON(storageKey, data));
  }, [data, storageKey]);

  const saveItem = useCallback((key, item) => dispatch({ type: 'save', key, item }), []);
  const removeItem = useCallback((key, id) => dispatch({ type: 'remove', key, id }), []);
  const updateProfile = useCallback((changes) => dispatch({ type: 'profile', changes }), []);

  if (error) {
    return (
      <div className="loading">
        <p>{error}</p>
        <button className="btn" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
      </div>
    );
  }
  if (!data) return <p className="loading">Loading your data...</p>;

  return (
    <DataContext.Provider value={{ ...data, saveItem, removeItem, updateProfile }}>
      {saveFailed && <p className="warning">Changes cannot be saved in this browser.</p>}
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);