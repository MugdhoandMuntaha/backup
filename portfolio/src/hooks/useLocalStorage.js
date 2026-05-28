import { useState, useEffect } from 'react';

export function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error(`Error writing localStorage key "${key}":`, error);
    }
  }, [key, state]);

  return [state, setState];
}

export function usePortfolioData() {
  const [data, setData] = useLocalStorage('portfolio-data', null);
  
  useEffect(() => {
    if (data === null) {
      import('../data/defaultData.js').then(module => {
        setData(module.defaultData);
      });
    }
  }, []);

  const updateSection = (section, value) => {
    setData(prev => ({ ...prev, [section]: value }));
  };

  return { data: data || {}, updateSection, setData };
}
