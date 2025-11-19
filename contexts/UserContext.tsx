import React, { createContext, useContext, useState, useEffect } from 'react';
import { Grade } from '../types';

interface UserContextType {
  isSubscribed: boolean;
  selectedGrade: Grade;
  subscribe: () => void;
  setGrade: (grade: Grade) => void;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [selectedGrade, setSelectedGrade] = useState<Grade>(Grade.Grade12);

  // Load state from local storage to persist refreshing
  useEffect(() => {
    const storedSub = localStorage.getItem('excel_subscribed');
    const storedGrade = localStorage.getItem('excel_grade');
    
    if (storedSub === 'true') setIsSubscribed(true);
    if (storedGrade) setSelectedGrade(storedGrade as Grade);
  }, []);

  const subscribe = () => {
    setIsSubscribed(true);
    localStorage.setItem('excel_subscribed', 'true');
  };

  const setGrade = (grade: Grade) => {
    setSelectedGrade(grade);
    localStorage.setItem('excel_grade', grade);
  };

  const logout = () => {
    setIsSubscribed(false);
    localStorage.removeItem('excel_subscribed');
  };

  return (
    <UserContext.Provider value={{ isSubscribed, subscribe, selectedGrade, setGrade, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};