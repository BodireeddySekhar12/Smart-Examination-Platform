import { useState, useEffect } from 'react';
import { Editor } from '@monaco-editor/react';
import axiosInstance from '../../axios';
import Webcam from './components/WebCam';
import {
  Button,
  Box,
  Grid,
  Paper,
  Typography,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';

import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useNavigate, useParams } from 'react-router';
import { useCheatingLog } from 'src/context/CheatingLogContext';
import { useExamTimer } from 'src/hooks/useExamTimer';
import { useGetExamsQuery, useGetUserResultsQuery } from 'src/slices/examApiSlice';
import { useProctoring } from 'src/hooks/useProctoring';
import { useSaveCheatingLogMutation, useGetMyCheatingLogQuery } from 'src/slices/cheatingLogApiSlice';
import swal from 'sweetalert';

export default function Coder() {
  const { examId } = useParams();
  const { cheatingLog, updateCheatingLog } = useCheatingLog();
  const [saveCheatingLog] = useSaveCheatingLogMutation();
  const { data: existingLog } = useGetMyCheatingLogQuery(examId, { skip: !examId });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const { data: userResults } = useGetUserResultsQuery();
  const { data: examsData } = useGetExamsQuery();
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

  // Hydrate cheating log from backend on load
  useEffect(() => {
    if (existingLog) {
      console.log("Hydrating cheating log from backend:", existingLog);
      updateCheatingLog({
        ...existingLog,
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

  const [code, setCode] = useState('// Write your code here...');
  const [language, setLanguage] = useState(localStorage.getItem('exam_pref_language') || 'javascript');
  const [theme, setTheme] = useState(localStorage.getItem('exam_pref_theme') || 'vs-dark');
  const [output, setOutput] = useState('');
  const [questionId, setQuestionId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [question, setQuestion] = useState(null);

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
    if (userInfo) {
      updateCheatingLog((prevLog) => ({
        ...prevLog,
        username: userInfo.name,
        email: userInfo.email,
      }));
    }
  }, [userInfo]);

  // Fetch coding question when component mounts
  useEffect(() => {
    const fetchCodingQuestion = async () => {
      try {
        setIsLoading(true);
        const response = await axiosInstance.get(`/api/coding/questions/exam/${examId}`, {
          withCredentials: true,
        });
        if (response.data.success && response.data.data) {
          setQuestionId(response.data.data._id);
          setQuestion(response.data.data);

          // Check for auto-saved code
          const savedCode = localStorage.getItem(`exam_code_${examId}`);

          if (savedCode) {
            setCode(savedCode);
          } else if (response.data.data.description) {
            setCode(`// ${response.data.data.description}\n\n// Write your code here...`);
          }
        } else {
          toast.error('No coding question found for this exam. Please contact your teacher.');
        }
      } catch (error) {
        console.error('Error fetching coding question:', error);
        toast.error(error?.response?.data?.message || 'Failed to load coding question');
      } finally {
        setIsLoading(false);
      }
    };

    if (examId) {
      fetchCodingQuestion();
    }
  }, [examId]);

  // Auto-save code to localStorage
  useEffect(() => {
    if (code && examId) {
      localStorage.setItem(`exam_code_${examId}`, code);
    }
  }, [code, examId]);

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
          handleSubmit('Auto Termination (Strict Limit)');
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

  const runCode = async () => {
    let apiUrl;
    switch (language) {
      case 'python':
        apiUrl = '/run-python';
        break;
      case 'java':
        apiUrl = '/run-java';
        break;
      case 'javascript':
        apiUrl = '/run-javascript';
        break;
      default:
        return;
    }

    try {
      const response = await axiosInstance.post(apiUrl, { code }, { withCredentials: true });
      console.log('API Response:', response.data); // Log the response for debugging
      setOutput(response.data); // Adjust based on actual response structure
    } catch (error) {
      console.error('Error running code:', error);
      setOutput('Error running code.'); // Display error message
    }
  };

  const handleSubmit = async (submissionTypeEvent) => {
    const typeString = typeof submissionTypeEvent === 'string' ? submissionTypeEvent : 'Submitted Manually';
    if (isSubmitting) return; // Prevent double submission
    setIsSubmitting(true);

    console.log('Starting submission with questionId:', questionId);
    console.log('Current code:', code);
    console.log('Selected language:', language);
    console.log('Current cheating log:', cheatingLog);
    
    const isAutoTermination = typeString.includes('Auto');

    // Proceed even if no questionId, to allow saving cheating log and finishing exam.

    try {
      if (questionId) {
        // First submit the code
        const codeSubmissionData = {
          code,
          language,
          questionId,
        };
        console.log('Submitting code with data:', codeSubmissionData);
        await axiosInstance.post('/api/coding/submit', codeSubmissionData, {
          withCredentials: true,
        });
      }

      // Success or skipped due to no questionId on auto
      try {
        clearTimer();
        localStorage.removeItem(`exam_code_${examId}`);
        
        // Final Cheating Log update
        const updatedLog = {
          ...cheatingLog,
          username: userInfo.name,
          email: userInfo.email,
          examId: examId,
          submissionType: typeString,
        };

        console.log('Saving final cheating log:', updatedLog);
        await saveCheatingLog(updatedLog).unwrap();

        toast.success('Test submitted successfully!');
        try { if (typeof swal !== 'undefined' && swal.close) swal.close(); } catch (e) {}
        navigate('/dashboard', { replace: true });
      } catch (logError) {
        console.error('Error saving cheating log:', logError);
        toast.warning('Test submitted, but monitoring log update failed.');
        try { if (typeof swal !== 'undefined' && swal.close) swal.close(); } catch (e) {}
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      console.error('Error during submission:', error);
      toast.error('Exam terminated with submission errors.');
      try { if (typeof swal !== 'undefined' && swal.close) swal.close(); } catch (e) {}
      navigate('/dashboard', { replace: true });
    }
  };

  // Exam Timer Hook
  const examDuration = examsData?.find((exam) => exam.examId === examId)?.duration;
  const { formattedTime, clearTimer } = useExamTimer(
    examId,
    examDuration,
    () => handleSubmit('Auto Submitted') // Auto-submit when time is up
  );

 // handleSubmit not in deps to avoid cycle? handleSubmit uses state.
  // Actually, handleSubmit is not memoized, so it changes on every render.
  // Adding it to deps might cause infinite loop if not careful.
  // However, `cheatingLog` updates cause re-renders.
  // If count > 4, it calls swal. swal is async promise.
  // Then submit.
  // If user clicks OK, submit happens.
  // If user ignores, swal stays up?
  // User can't interact with app behind swal easily.
  // This logic is simple enough for now.

  return (
    <Box sx={{ p: 3, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Timer Header */}
      <Box position="sticky" top="0" zIndex={1} bgcolor="white" paddingY="10px" width="100%" px={3} mb={2} boxShadow={1}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Coding Section</Typography>
          <Typography variant="h6" color="error">Time Left: {formattedTime}</Typography>
        </Box>
      </Box>

      {isLoading ? (
        <Box sx={{ textAlign: 'center', p: 3 }}>Loading question...</Box>
      ) : !question ? (
        <Box sx={{ textAlign: 'center', p: 3 }}>
          <Typography variant="h6" gutterBottom>
            No coding question found for this exam. You have completed the available sections.
          </Typography>
          <Button variant="contained" color="primary" onClick={() => handleSubmit('Submitted Manually')} sx={{ mt: 2 }}>
            Finish Exam
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2} sx={{ flex: 1, minHeight: 0 }}>
          {/* Question Section */}
          <Grid item xs={12}>
            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="h5" gutterBottom>
                {question.question}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {question.description}
              </Typography>
            </Paper>
          </Grid>

          {/* Main Content Area */}
          <Grid item xs={12} sx={{ display: 'flex', gap: 2, height: 'calc(100vh - 200px)' }}>
            {/* Code Editor Section */}
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel>Language</InputLabel>
                  <Select
                    value={language}
                    label="Language"
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <MenuItem value="javascript">JavaScript</MenuItem>
                    <MenuItem value="python">Python</MenuItem>
                    <MenuItem value="java">Java</MenuItem>
                  </Select>
                </FormControl>

                <FormControl sx={{ minWidth: 200 }}>
                  <InputLabel>Theme</InputLabel>
                  <Select
                    value={theme}
                    label="Theme"
                    onChange={(e) => setTheme(e.target.value)}
                  >
                    <MenuItem value="vs-dark">Dark</MenuItem>
                    <MenuItem value="light">Light</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box sx={{ flex: 1, minHeight: 0, height: 'calc(100% - 200px)' }}>
                <Editor
                  height="100%"
                  language={language}
                  value={code}
                  onChange={(value) => setCode(value)}
                  theme={theme}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 14,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                  }}
                />
              </Box>

              {/* Output Section */}
              <Paper sx={{ mt: 2, p: 2, height: '120px', overflow: 'auto' }}>
                <Typography variant="h6" gutterBottom>
                  Output:
                </Typography>
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{output}</pre>
              </Paper>

              {/* Action Buttons */}
              <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                <Button variant="contained" onClick={runCode} sx={{ minWidth: 120 }}>
                  Run Code
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleSubmit}
                  sx={{ minWidth: 120 }}
                >
                  Submit Test
                </Button>
              </Box>
            </Box>

            {/* Webcam Section */}
            <Box sx={{ width: '320px', height: 'auto', flexShrink: 0 }}>
              <Paper sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 2 }}>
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
                <Box sx={{ width: '100%', aspectRatio: '4/3', mt: 1, borderRadius: 2, overflow: 'hidden', backgroundColor: '#000' }}>
                  <Webcam
                    cheatingLog={cheatingLog}
                    updateCheatingLog={updateCheatingLog}
                    examId={examId}
                    studentName={userInfo?.name}
                  />
                </Box>
              </Paper>
            </Box>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
