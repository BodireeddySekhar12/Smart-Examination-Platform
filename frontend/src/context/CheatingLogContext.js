import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSelector } from 'react-redux';

const CheatingLogContext = createContext();

export const CheatingLogProvider = ({ children }) => {
  const { userInfo } = useSelector((state) => state.auth);
  const [cheatingLog, setCheatingLog] = useState({
    noFaceCount: 0,
    multipleFaceCount: 0,
    cellPhoneCount: 0,
    prohibitedObjectCount: 0,
    screenActivityCount: 0,
    audioActivityCount: 0,
    keystrokeWarningCount: 0,
    suspiciousTypingCount: 0,
    abnormalGazeCount: 0,
    lastViolationType: '',
    lastViolationDetail: '',
    examId: '',
    username: userInfo?.name || '',
    email: userInfo?.email || '',
  });

  useEffect(() => {
    if (userInfo) {
      setCheatingLog((prev) => ({
        ...prev,
        username: userInfo.name,
        email: userInfo.email,
      }));
    }
  }, [userInfo]);

  const updateCheatingLog = (updates) => {
    setCheatingLog((prev) => {
      const nextLog = { ...prev };
      
      Object.keys(updates).forEach((key) => {
        const val = updates[key];
        
        // Ensure numeric counts only increase or stay the same (cumulative)
        if (typeof val === 'number' && key.endsWith('Count')) {
          nextLog[key] = Math.max(prev[key] || 0, val);
        } else {
          // For all other fields (type, detail, urls), use the newest value
          nextLog[key] = val;
        }
      });
      
      return nextLog;
    });
  };

  const resetCheatingLog = (examId) => {
    const resetLog = {
      noFaceCount: 0,
      multipleFaceCount: 0,
      cellPhoneCount: 0,
      prohibitedObjectCount: 0,
      screenActivityCount: 0,
      audioActivityCount: 0,
      keystrokeWarningCount: 0,
      suspiciousTypingCount: 0,
      abnormalGazeCount: 0,
      lastViolationType: '',
      lastViolationDetail: '',
      examId: examId,
      username: userInfo?.name || '',
      email: userInfo?.email || '',
    };
    console.log('Reset cheating log:', resetLog); // Debug log
    setCheatingLog(resetLog);
  };

  return (
    <CheatingLogContext.Provider value={{ cheatingLog, updateCheatingLog, resetCheatingLog }}>
      {children}
    </CheatingLogContext.Provider>
  );
};

export const useCheatingLog = () => {
  const context = useContext(CheatingLogContext);
  if (!context) {
    throw new Error('useCheatingLog must be used within a CheatingLogProvider');
  }
  return context;
};
