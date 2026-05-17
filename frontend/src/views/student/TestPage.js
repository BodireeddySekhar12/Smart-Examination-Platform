import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Grid, CircularProgress, Typography, Button } from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from 'src/components/shared/BlankCard';
import MultipleChoiceQuestion from './components/MultipleChoiceQuestion';
import NumberOfQuestions from './components/NumberOfQuestions';
import WebCam from './components/WebCam';
import { useGetExamsQuery, useGetQuestionsQuery, useGetUserResultsQuery } from '../../slices/examApiSlice';
import {
  useSaveCheatingLogMutation,
  useGetMyCheatingLogQuery,
} from 'src/slices/cheatingLogApiSlice';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import swal from 'sweetalert';
import { useCheatingLog } from 'src/context/CheatingLogContext';
import axiosInstance from '../../axios';

import { useExamTimer } from 'src/hooks/useExamTimer';
import { useProctoring } from 'src/hooks/useProctoring';

const TestPage = () => {
  // Move isSubmitting definition up if needed or move useProctoring down.
  // Actually, standard is hooks at top.
  // Let's reorganize.
  const { examId } = useParams();
  const [selectedExam, setSelectedExam] = useState(null);
  const { data: userExamdata, isLoading: isExamsLoading } = useGetExamsQuery();
  const { data: userResults } = useGetUserResultsQuery();
  const { userInfo } = useSelector((state) => state.auth);
  const { cheatingLog, updateCheatingLog, resetCheatingLog } = useCheatingLog();
  const [saveCheatingLogMutation] = useSaveCheatingLogMutation();
  const [saveCheatingLog] = useSaveCheatingLogMutation();
  const { data: existingLog } = useGetMyCheatingLogQuery(examId, { skip: !examId });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMcqCompleted, setIsMcqCompleted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [prevMinorCount, setPrevMinorCount] = useState(0);
  const [prevMajorCount, setPrevMajorCount] = useState(0);

  const screenCount = parseInt(cheatingLog?.screenActivityCount) || 0;

  const majorViolations = (parseInt(cheatingLog?.cellPhoneCount) || 0) +
                          (parseInt(cheatingLog?.multipleFaceCount) || 0) +
                          (parseInt(cheatingLog?.prohibitedObjectCount) || 0) +
                          (parseInt(cheatingLog?.noFaceCount) || 0) +
                          (parseInt(cheatingLog?.suspiciousTypingCount) || 0) +
                          Math.max(0, screenCount - 1);

  const minorViolations = (parseInt(cheatingLog?.abnormalGazeCount) || 0) +
                          (parseInt(cheatingLog?.audioActivityCount) || 0) +
                          (parseInt(cheatingLog?.keystrokeWarningCount) || 0) +
                          Math.min(1, screenCount);

  useProctoring(isSubmitting, examId, userInfo?.name); // Pass the submission state, examId, and studentName

  const navigate = useNavigate();

  // Hydrate cheating log from backend on load
  useEffect(() => {
    if (existingLog) {
      console.log("Hydrating cheating log from backend:", existingLog);
      updateCheatingLog({
        ...existingLog,
        // Ensure we don't accidentally zero out if backend sends partial? Backend sends full object.
      });
    }
  }, [existingLog, updateCheatingLog]);

  // Auto-save cheating log to backend on changes (Debounced 5s)
  useEffect(() => {
    if (!examId || !userInfo?.email) return;

    const timer = setTimeout(() => {
      const logToSave = {
        ...cheatingLog,
        examId: examId,
        username: userInfo?.name,
        email: userInfo?.email,
      };

      saveCheatingLog(logToSave)
        .unwrap()
        .then((payload) => console.log('Auto-saved cheating log:', payload))
        .catch((err) => console.error('Failed to auto-save cheating log:', err));
    }, 5000);

    return () => clearTimeout(timer);
  }, [cheatingLog, saveCheatingLog, examId, userInfo]);

  // ----------------------------------------------------
  // Auto-Save Logic for MCQ Answers
  // ----------------------------------------------------
  const [mcqAnswers, setMcqAnswers] = useState(() => {
    const saved = localStorage.getItem(`mcq_answers_${examId}`);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem(`mcq_answers_${examId}`, JSON.stringify(mcqAnswers));
  }, [mcqAnswers, examId]);

  const handleUpdateAnswer = (questionId, answer) => {
    setMcqAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  // ----------------------------------------------------

  // Redirect if exam is already submitted
  useEffect(() => {
    if (userResults && examId) {
      const isSubmitted = userResults.some(
        (result) => result.examId === examId && result.status === 'completed'
      );
      if (isSubmitted) {
        toast.info('You have already submitted this exam.');
        navigate('/dashboard', { replace: true });
      }
    }
  }, [userResults, examId, navigate]);

  useEffect(() => {
    if (userExamdata) {
      const exam = userExamdata.find((exam) => exam.examId === examId);
      if (exam) {
        setSelectedExam(exam);
      }
    }
  }, [userExamdata, examId]);

  const submitMcqAnswersToBackend = async (status = 'inprogress') => {
    try {
      // Even if mcqAnswers is empty, we MUST submit to create the Result document.
      // Send results to the backend
      const response = await axiosInstance.post(
        '/api/users/results',
        {
          examId,
          answers: mcqAnswers,
          status: status, // Pass status to backend
        },
        {
          withCredentials: true,
        }
      );
      console.log("MCQ Answers Submitted:", response.data);
      // Clear local storage after successful final submission
      if (status === 'completed') {
        localStorage.removeItem(`mcq_answers_${examId}`);
      }
    } catch (error) {
      console.error("Error submitting MCQ answers:", error);
      toast.error("Failed to submit MCQ answers");
    }
  };

  const handleTestSubmission = async (submissionTypeEvent) => {
    const typeString = typeof submissionTypeEvent === 'string' ? submissionTypeEvent : 'Submitted Manually';
    if (isSubmitting) return; // Prevent multiple submissions

    try {
      setIsSubmitting(true);
      clearTimer(); // Clear the timer on submission

      // 1. Submit MCQ Answers (Auto-Termination Logic) - Force completed
      // This is the critical step that marks the exam as done.
      await submitMcqAnswersToBackend('completed');

      // 2. Save Cheating Log - Attempt this, but don't block exit if it fails
      try {
        const updatedLog = {
          ...cheatingLog,
          username: userInfo.name,
          email: userInfo.email,
          examId: examId,
          noFaceCount: parseInt(cheatingLog.noFaceCount) || 0,
          multipleFaceCount: parseInt(cheatingLog.multipleFaceCount) || 0,
          cellPhoneCount: parseInt(cheatingLog.cellPhoneCount) || 0,
          prohibitedObjectCount: parseInt(cheatingLog.prohibitedObjectCount) || 0,
          screenActivityCount: parseInt(cheatingLog.screenActivityCount) || 0,
          audioActivityCount: parseInt(cheatingLog.audioActivityCount) || 0,
          keystrokeWarningCount: parseInt(cheatingLog.keystrokeWarningCount) || 0,
          suspiciousTypingCount: parseInt(cheatingLog.suspiciousTypingCount) || 0,
          abnormalGazeCount: parseInt(cheatingLog.abnormalGazeCount) || 0,
          submissionType: typeString,
        };
        await saveCheatingLogMutation(updatedLog).unwrap();
        console.log("Cheating log saved successfully on submission");
      } catch (logError) {
        console.error("Failed to save final cheating log", logError);
        // We do NOT stop redirection here, just log the error
      }

      toast.success('Test submitted successfully!');
      try { if (typeof swal !== 'undefined' && swal.close) swal.close(); } catch (e) {}
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 500);

    } catch (error) {
      console.error('Error in test submission:', error);
      toast.error('Exam terminated with submission errors.');
      try { if (typeof swal !== 'undefined' && swal.close) swal.close(); } catch (e) {}
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 500);

    } finally {
      setIsSubmitting(false);
    }
  };

  // Auto-terminate exam on excessive violations
  useEffect(() => {
    if (minorViolations >= 5 || majorViolations >= 3) {
      if (!isSubmitting) {
        try { if (typeof swal !== 'undefined' && swal.close) swal.close(); } catch (e) {}
        
        const reason = majorViolations >= 3 ? '3 major' : '5 minor';
        swal({
          title: 'EXAM TERMINATED',
          text: `The absolute limit of ${reason} violations has been reached. Your examination is being auto-saved and submitted now.`,
          icon: 'error',
          button: false,
          closeOnClickOutside: false,
          closeOnEsc: false
        });
        
        setTimeout(() => {
          handleTestSubmission('Auto Termination (Strict Limit)');
        }, 1500);
      }
      return;
    }

    if (majorViolations > prevMajorCount) {
      setPrevMajorCount(majorViolations);
      if (!window.warningActive && !isSubmitting) {
        window.warningActive = true;
        swal({
          title: `Major Violation Warning (${majorViolations}/3)`,
          text: `Serious Activity Detected: ${cheatingLog.lastViolationDetail || 'Malpractice'}.\n\nFurther serious violations will result in automatic submission.`,
          icon: majorViolations === 3 ? 'error' : 'warning',
          button: 'I Understand',
          dangerMode: majorViolations === 3,
          closeOnClickOutside: false,
        }).then(() => {
          window.warningActive = false;
        });
      }
    } else if (minorViolations > prevMinorCount) {
      setPrevMinorCount(minorViolations);
      if (!window.warningActive && !isSubmitting) {
        window.warningActive = true;
        const isAudio = cheatingLog.lastViolationType === 'audioActivity';
        swal({
          title: isAudio ? `Voice Detected (${minorViolations}/5)` : `Minor Violation Warning (${minorViolations}/5)`,
          text: isAudio 
            ? "Human voice or talking was detected. Please ensure you are in a quiet environment and do not talk during the exam." 
            : `Activity Detected: ${cheatingLog.lastViolationDetail || 'Malpractice'}.\n\nPlease stay focused on the examination screen.`,
          icon: 'warning',
          button: 'OK',
        }).then(() => {
          window.warningActive = false;
        });
      }
    }

  }, [cheatingLog, isSubmitting, minorViolations, majorViolations, prevMinorCount, prevMajorCount]);

  const { timeLeft, formattedTime, clearTimer } = useExamTimer(
    examId,
    selectedExam?.duration,
    () => handleTestSubmission('Auto Submitted') // Callback when time is up (Auto-Termination)
  );

  const [questions, setQuestions] = useState([]);
  const { data, isLoading } = useGetQuestionsQuery(examId);
  useEffect(() => {
    if (data) {
      setQuestions(data);
    }
  }, [data]);

  const handleMcqCompletion = async () => {
    setIsMcqCompleted(true);
    // Submit MCQ Answers before moving to coding
    await submitMcqAnswersToBackend();

    navigate(`/exam/${examId}/codedetails`, { replace: true });
  };

  const saveUserTestScore = () => {
    // Legacy support if needed, or remove
  };

  if (isExamsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <PageContainer title="TestPage" description="This is TestPage">
      <Box pt="3rem">
        <Grid container spacing={3}>
          <Grid item xs={12} md={7} lg={7}>
            <BlankCard>
              <Box
                width="100%"
                minHeight="400px"
                boxShadow={3}
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
              >
                {isLoading ? (
                  <CircularProgress />
                ) : questions.length > 0 ? (
                  <MultipleChoiceQuestion
                    // submitTest={isMcqCompleted ? handleTestSubmission : handleMcqCompletion} // Removed, handled via prompts
                    onComplete={handleMcqCompletion}
                    questions={questions}
                    mcqAnswers={mcqAnswers}
                    handleUpdateAnswer={handleUpdateAnswer}
                    saveUserTestScore={saveUserTestScore}
                    currentQuestionIndex={currentQuestionIndex}
                    setCurrentQuestionIndex={setCurrentQuestionIndex}
                  />
                ) : (
                  <Box p={4} textAlign="center" maxWidth="sm">
                    <Typography variant="h4" color="primary" gutterBottom fontWeight="bold">
                      Coding Assessment
                    </Typography>
                    <Typography variant="body1" mb={4} color="textSecondary">
                      This exam does not contain Multiple Choice or Theory questions. Please proceed directly to the Coding Environment to view and solve your programming challenge.
                    </Typography>
                    <Button
                      variant="contained"
                      color="primary"
                      size="large"
                      onClick={handleMcqCompletion}
                      sx={{ py: 1.5, px: 4, fontSize: '1.1rem', borderRadius: 2, boxShadow: 3 }}
                    >
                      Enter Coding Environment
                    </Button>
                  </Box>
                )}
              </Box>
            </BlankCard>
          </Grid>
          <Grid item xs={12} md={5} lg={5}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <BlankCard>
                  <Box
                    maxHeight="300px"
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'start',
                      justifyContent: 'center',
                      overflowY: 'auto',
                      height: '100%',
                    }}
                  >
                    <NumberOfQuestions
                      questionLength={questions.length}
                      submitTest={isMcqCompleted ? handleTestSubmission : handleMcqCompletion}
                      timeLeft={timeLeft}
                      formattedTime={formattedTime}
                      currentQuestionIndex={currentQuestionIndex}
                      setCurrentQuestionIndex={setCurrentQuestionIndex}
                    />
                  </Box>
                </BlankCard>
              </Grid>
              <Grid item xs={12}>
                <BlankCard>
                  <Box p={2} display="flex" flexDirection="column" gap={1}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="subtitle2" fontWeight="600">AI Monitoring Status</Typography>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#10b981', animation: 'pulse 2s infinite' }} />
                        <Typography variant="caption" color="#10b981" fontWeight="bold">Auto-Saving On</Typography>
                      </Box>
                    </Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" bgcolor="#f8fafc" p={1} borderRadius={1}>
                      <Typography variant="body2" color="textSecondary">Minor Violations</Typography>
                      <Typography variant="body2" fontWeight="bold" color="warning.main">{minorViolations} / 5</Typography>
                    </Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" bgcolor="#fff1f2" p={1} borderRadius={1}>
                      <Typography variant="body2" color="textSecondary">Major Violations</Typography>
                      <Typography variant="body2" fontWeight="bold" color="error.main">{majorViolations} / 3</Typography>
                    </Box>
                    <Box
                      sx={{ 
                        width: '100%', 
                        maxWidth: '320px', 
                        alignSelf: 'center', 
                        mt: 2, 
                        borderRadius: 2, 
                        overflow: 'hidden', 
                        aspectRatio: '4/3', 
                        backgroundColor: '#000' 
                      }}
                    >
                      <WebCam
                        cheatingLog={cheatingLog}
                        updateCheatingLog={updateCheatingLog}
                        examId={examId}
                        studentName={userInfo?.name}
                      />
                    </Box>
                  </Box>
                </BlankCard>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Box>
    </PageContainer>
  );
};

export default TestPage;
