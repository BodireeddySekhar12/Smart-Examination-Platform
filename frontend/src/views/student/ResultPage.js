import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Card,
  CardContent,
  Grid,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import { Code, Visibility, VisibilityOff, Search, CheckCircle, Edit, Cancel, Delete } from '@mui/icons-material';
import swal from 'sweetalert';
// ... imports
// ... imports
// ... imports
import PageContainer from 'src/components/container/PageContainer';
import DashboardCard from '../../components/shared/DashboardCard';
import axiosInstance from '../../axios';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import SyntaxHighlighter from 'react-syntax-highlighter';
import { docco } from 'react-syntax-highlighter/dist/esm/styles/hljs';

const ResultPage = () => {
  const { state } = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedResult, setSelectedResult] = useState(null);
  const [codeDialogOpen, setCodeDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExam, setSelectedExam] = useState(state?.examId || 'all');
  const [exams, setExams] = useState([]);

  const [evaluationOpen, setEvaluationOpen] = useState(false);
  const [evaluatingResult, setEvaluatingResult] = useState(null);
  const [examQuestions, setExamQuestions] = useState([]);
  const [manualMarks, setManualMarks] = useState({ mcq: 0, coding: 0 });
  const [feedback, setFeedback] = useState('');

  // ... existing useEffect

  const handleOpenEvaluation = async (result) => {
    setEvaluatingResult(result);
    setEvaluationOpen(true);
    setFeedback(result.feedback || '');
    setManualMarks({
      mcq: result.totalMarks || 0,
      coding: result.codingMarks || 0
    });

    // Fetch exam questions to display context
    try {
      // Correct route based on examApiSlice is /api/users/exam/questions/:examId
      const response = await axiosInstance.get(`/api/users/exam/questions/${result.examId}`, { withCredentials: true });
      setExamQuestions(response.data);
    } catch (err) {
      console.error("Failed to fetch questions", err);
      toast.error("Failed to load exam questions for context");
    }
  };

  const handleSaveEvaluation = async () => {
    try {
      await axiosInstance.put(`/api/users/results/${evaluatingResult._id}/marks`, {
        totalMarks: manualMarks.mcq,
        codingMarks: manualMarks.coding,
        feedback: feedback,
        publish: true
      }, { withCredentials: true });

      toast.success("Result evaluated successfully");
      setEvaluationOpen(false);
      // Refresh results
      const resultsResponse = await axiosInstance.get('/api/users/results/all', { withCredentials: true });
      setResults(resultsResponse.data.data);
    } catch (err) {
      toast.error("Failed to save evaluation");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch exams
        const examsResponse = await axiosInstance.get('/api/users/exam', { withCredentials: true });
        setExams(examsResponse.data);

        // Fetch results based on user role
        if (userInfo?.role === 'teacher') {
          const resultsResponse = await axiosInstance.get('/api/users/results/all', { withCredentials: true });
          setResults(resultsResponse.data.data);
        } else {
          const resultsResponse = await axiosInstance.get('/api/users/results/user', { withCredentials: true });
          setResults(resultsResponse.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch data');
        toast.error('Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    if (userInfo) {
      fetchData();
    }
  }, [userInfo]);

  const handleToggleVisibility = async (resultId) => {
    try {
      await axiosInstance.put(
        `/api/users/results/${resultId}/toggle-visibility`,
        {},
        {
          withCredentials: true,
        },
      );
      toast.success('Visibility updated successfully');
      // Refresh results
      const response = await axiosInstance.get('/api/users/results/all', {
        withCredentials: true,
      });
      setResults(response.data.data);
    } catch (err) {
      toast.error('Failed to update visibility');
    }
  };

  const handleDeleteResult = async (resultId) => {
    swal({
      title: "Confirm Deletion",
      text: "This will permanently remove the student's result and all associated AI proctoring logs. This action cannot be undone.",
      icon: "warning",
      buttons: ["Cancel", "Delete"],
      dangerMode: true,
    }).then(async (willDelete) => {
      if (willDelete) {
        try {
          await axiosInstance.delete(`/api/users/results/${resultId}`, { withCredentials: true });
          toast.success('Result deleted successfully');
          // Refresh list
          handleExamChange(selectedExam);
        } catch (err) {
          toast.error('Failed to delete result');
          console.error(err);
        }
      }
    });
  };

  const handleViewCode = (result) => {
    setSelectedResult(result);
    setCodeDialogOpen(true);
  };

  const handleExamChange = async (examId) => {
    setSelectedExam(examId);
    setLoading(true);
    try {
      let url = `/api/users/results/exam/${examId}`;
      if (examId === 'all') {
        url = userInfo?.role === 'teacher' ? '/api/users/results/all' : '/api/users/results/user';
      }

      const response = await axiosInstance.get(url, {
        withCredentials: true,
      });
      setResults(response.data.data);
    } catch (err) {
      toast.error('Failed to fetch exam results');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = results.filter((result) => {
    const name = result.userId?.name?.toLowerCase() || '';
    const email = result.userId?.email?.toLowerCase() || '';
    const search = (searchTerm || '').toLowerCase();
    const matchesSearch = name.includes(search) || email.includes(search);
    const matchesExam = selectedExam === 'all' || result.examId === selectedExam;
    return matchesSearch && matchesExam;
  });

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  // Student View
  if (userInfo?.role === 'student') {
    return (
      <PageContainer title="My Exam Results" description="View your exam results">
        <Grid container spacing={3}>
          {/* Summary Cards */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Total Exams Taken
                </Typography>
                <Typography variant="h3">{results.length}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Average Score
                </Typography>
                <Typography variant="h3">
                  {results.length > 0
                    ? `${(
                      results.reduce((acc, curr) => acc + curr.percentage, 0) / results.length
                    ).toFixed(1)}%`
                    : '0%'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Total Submissions
                </Typography>
                <Typography variant="h3">
                  {results.reduce((acc, curr) => acc + (curr.codingSubmissions?.length || 0), 0)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Results Table */}
          <Grid item xs={12}>
            <DashboardCard title="My Results">
              <TableContainer component={Paper}>
                <Table>
                  <TableHead sx={{ backgroundColor: '#f8fafc' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Exam Name</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>MCQ Score</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Coding Submissions</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Total Score</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Total Answers</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Submission Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Feedback</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.map((result, index) => (
                      <TableRow 
                        key={result._id} 
                        hover 
                        sx={{ '&:last-child td, &:last-child th': { border: 0 }, backgroundColor: index % 2 === 0 ? 'white' : '#f8fafc', transition: 'background-color 0.2s' }}
                      >
                        <TableCell sx={{ fontWeight: 500, color: '#0f172a' }}>
                          {exams.find((e) => (e.examId || e._id) === result.examId)?.examName || result.examId}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={`${result.percentage.toFixed(1)}%`}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              border: 'none',
                              backgroundColor: result.percentage >= 80 ? '#e6f4ea' : result.percentage >= 50 ? '#fef7e0' : '#fce8e6',
                              color: result.percentage >= 80 ? '#1e8e3e' : result.percentage >= 50 ? '#b06000' : '#d93025'
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          {result.codingSubmissions?.length > 0 ? (
                            <Chip 
                              size="small" 
                              icon={<CheckCircle sx={{ color: '#1a73e8 !important', fontSize: 16 }} />} 
                              label={`${result.codingSubmissions.length} Submitted`} 
                              sx={{ fontWeight: 700, border: 'none', backgroundColor: '#e8f0fe', color: '#1a73e8' }} 
                            />
                          ) : (
                            <Chip size="small" label="None" sx={{ fontWeight: 700, border: 'none', backgroundColor: '#f1f5f9', color: '#94a3b8' }} />
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="textSecondary">
                            Total: {result.totalScore || result.totalMarks}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {(Object.keys(result.answers || {}).length) + (result.codingSubmissions?.length || 0)}
                        </TableCell>
                        <TableCell>{new Date(result.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          {result.feedback ? (
                            <Typography variant="body2">{result.feedback}</Typography>
                          ) : (
                            <Typography variant="body2" color="textSecondary">N/A</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.codingSubmissions?.length > 0 && (
                            <IconButton onClick={() => handleViewCode(result)}>
                              <Code />
                            </IconButton>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </DashboardCard>
          </Grid>
        </Grid>

        {/* Code View Dialog */}
        <Dialog
          open={codeDialogOpen}
          onClose={() => setCodeDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>My Code Submissions</DialogTitle>
          <DialogContent>
            {selectedResult?.codingSubmissions?.map((submission, index) => (
              <Box key={index} mb={3}>
                <Typography variant="h6" gutterBottom>
                  Question {index + 1}
                </Typography>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  Language: {submission.language}
                </Typography>
                <SyntaxHighlighter language={submission.language} style={docco}>
                  {submission.code}
                </SyntaxHighlighter>
                <Box mt={1}>
                  <Chip icon={<CheckCircle />} label="Success" color="success" />
                  {submission.executionTime && (
                    <Chip label={`Execution Time: ${submission.executionTime}ms`} sx={{ ml: 1 }} />
                  )}
                </Box>
              </Box>
            ))}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setCodeDialogOpen(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </PageContainer>
    );
  }

  // Teacher View
  return (
    <PageContainer title="Results Dashboard" description="View and manage exam results">
      <Grid container spacing={4}>
        {/* Summary Cards */}
        <Grid item xs={12} md={4}>
          <Card elevation={4} sx={{ borderRadius: 4, background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)', color: 'white', position: 'relative', overflow: 'hidden' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="subtitle1" fontWeight="600" sx={{ opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1, mb: 1 }}>
                Total Students
              </Typography>
              <Typography variant="h2" fontWeight="bold">{filteredResults.length}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card elevation={4} sx={{ borderRadius: 4, background: 'linear-gradient(135deg, #43a047 0%, #2e7d32 100%)', color: 'white', position: 'relative', overflow: 'hidden' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="subtitle1" fontWeight="600" sx={{ opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1, mb: 1 }}>
                Average Score
              </Typography>
              <Typography variant="h2" fontWeight="bold">
                {filteredResults.length > 0
                  ? `${(
                    filteredResults.reduce((acc, curr) => acc + curr.percentage, 0) /
                    filteredResults.length
                  ).toFixed(1)}%`
                  : '0%'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card elevation={4} sx={{ borderRadius: 4, background: 'linear-gradient(135deg, #ff9800 0%, #e65100 100%)', color: 'white', position: 'relative', overflow: 'hidden' }}>
            <CardContent sx={{ p: 4 }}>
              <Typography variant="subtitle1" fontWeight="600" sx={{ opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1, mb: 1 }}>
                Coding Submissions
              </Typography>
              <Typography variant="h2" fontWeight="bold">
                {filteredResults.reduce(
                  (acc, curr) => acc + (curr.codingSubmissions?.length || 0),
                  0,
                )}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Results Table */}
        <Grid item xs={12}>
          <DashboardCard title="Exam Results">
            {/* Exam Filter and Search */}
            <Box mb={3} display="flex" gap={2}>
              <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Select Exam</InputLabel>
                <Select
                  value={selectedExam}
                  onChange={(e) => handleExamChange(e.target.value)}
                  label="Select Exam"
                >
                  <MenuItem value="all">All Exams</MenuItem>
                  {exams.map((exam) => (
                    <MenuItem key={exam.examId || exam._id} value={exam.examId || exam._id}>
                      {exam.examName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Search Students"
                variant="outlined"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                sx={{ minWidth: 200 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            <Tabs
              value={selectedTab}
              onChange={(e, newValue) => setSelectedTab(newValue)}
              sx={{ mb: 2 }}
            >
              <Tab label="All Results" />
              <Tab label="MCQ Results" />
              <Tab label="Coding Results" />
            </Tabs>

              <TableContainer component={Paper} sx={{ borderRadius: '16px', boxShadow: '0 5px 15px rgba(0,0,0,0.05)', overflowX: 'auto', backgroundColor: '#ffffff' }}>
                <Table>
                  <TableHead sx={{ backgroundColor: '#f8fafc' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Student Name</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Exam</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>MCQ Score</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0', textAlign: 'center' }}>Coding Submissions</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Total Score</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Total Answers</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0' }}>Submission Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#475569', borderBottom: '2px solid #e2e8f0', textAlign: 'center' }}>Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                  {filteredResults.map((result, index) => (
                    <TableRow 
                      key={result._id} 
                      hover 
                      sx={{ '&:last-child td, &:last-child th': { border: 0 }, backgroundColor: index % 2 === 0 ? 'white' : '#f8fafc', transition: 'background-color 0.2s' }}
                    >
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight="600" color="#0f172a">
                          {result.userId?.name || (result.username ? result.username : 'Unknown Student')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="#64748b">
                          {result.userId?.email || (result.email ? result.email : 'Unknown Email')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip size="small" variant="outlined" label={exams.find((e) => (e.examId || e._id) === result.examId)?.examName || result.examId} sx={{ fontWeight: 600, color: '#475569' }} />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={`${result.percentage.toFixed(1)}%`}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            border: 'none',
                            backgroundColor: result.percentage >= 80 ? '#e6f4ea' : result.percentage >= 50 ? '#fef7e0' : '#fce8e6',
                            color: result.percentage >= 80 ? '#1e8e3e' : result.percentage >= 50 ? '#b06000' : '#d93025'
                          }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        {result.codingSubmissions?.length > 0 ? (
                            <Chip 
                              size="small" 
                              icon={<CheckCircle sx={{ color: '#1a73e8 !important', fontSize: 16 }} />} 
                              label={`${result.codingSubmissions.length} Submitted`} 
                              sx={{ fontWeight: 700, border: 'none', backgroundColor: '#e8f0fe', color: '#1a73e8' }} 
                            />
                          ) : (
                            <Chip size="small" label="None" sx={{ fontWeight: 700, border: 'none', backgroundColor: '#f1f5f9', color: '#94a3b8' }} />
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2" fontWeight="bold" color="primary.main">
                          {result.totalScore || result.totalMarks || 0} pts
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight="500">
                          {(Object.keys(result.answers || {}).length) + (result.codingSubmissions?.length || 0)} responses
                        </Typography>
                      </TableCell>
                      <TableCell><Typography variant="body2">{new Date(result.createdAt).toLocaleDateString()}</Typography></TableCell>
                      <TableCell align="center">
                        <Box display="flex" justifyContent="center" gap={1}>
                          <IconButton
                            onClick={() => handleToggleVisibility(result._id)}
                            color={result.showToStudent ? 'success' : 'default'}
                            title={result.showToStudent ? "Hidden from Student" : "Visible to Student"}
                            size="small"
                            sx={{ border: '1px solid #eee' }}
                          >
                            {result.showToStudent ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
                          </IconButton>
                          <IconButton
                            onClick={() => handleOpenEvaluation(result)}
                            color="info"
                            title="Evaluate / Grade"
                            size="small"
                            sx={{ border: '1px solid #eee' }}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton
                            onClick={() => handleDeleteResult(result._id)}
                            color="error"
                            title="Delete Result"
                            size="small"
                            sx={{ border: '1px solid #fee2e2' }}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </DashboardCard>
        </Grid>
      </Grid>

      {/* Evaluation Dialog */}
      <Dialog open={evaluationOpen} onClose={() => setEvaluationOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Evaluate Exam: {evaluatingResult?.userId?.name}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography variant="h6" fontWeight="600" color="primary" gutterBottom sx={{ borderBottom: '2px solid #e0e0e0', pb: 1, mb: 3 }}>
                MCQ & Theory Evaluation
              </Typography>
              {examQuestions.map((q, index) => {
                const studentAnswer = evaluatingResult?.answers?.[q._id];
                let displayAnswer = "No Answer";
                let isCorrect = false;
                let correctOptionText = "";

                if (q.type === 'mcq' && q.options) {
                  const selectedOption = q.options.find(opt => opt._id === studentAnswer);
                  const correctOption = q.options.find(opt => opt.isCorrect);

                  displayAnswer = selectedOption ? selectedOption.optionText : (studentAnswer || "Blank");
                  correctOptionText = correctOption ? correctOption.optionText : "Unknown";
                  isCorrect = selectedOption && selectedOption.isCorrect;
                } else {
                  // Theory or other
                  displayAnswer = studentAnswer || "Blank";
                }

                return (
                  <Card key={q._id} elevation={2} sx={{ mb: 4, borderRadius: 2, overflow: 'hidden' }}>
                    <Box p={2} bgcolor="#f8f9fa" borderBottom="1px solid #e0e0e0">
                      <Typography variant="subtitle1" fontWeight="bold" color="text.primary">
                        Q{index + 1}: {q.question}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                        Type: <Box component="span" sx={{ textTransform: 'uppercase', fontWeight: 'bold' }}>{q.type}</Box> &bull; Max Marks: {q.marks || 1}
                      </Typography>
                    </Box>

                    <CardContent sx={{ p: 0 }}>
                      <Box p={3} bgcolor={q.type === 'mcq' ? (isCorrect ? '#f1faee' : '#fdf6f6') : '#ffffff'}>
                        <Typography variant="subtitle2" fontWeight="bold" color={q.type === 'mcq' ? (isCorrect ? 'success.main' : 'error.main') : 'primary.main'} mb={1} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          Student Answer {q.type === 'mcq' && (isCorrect ? <CheckCircle fontSize="small" /> : <Cancel fontSize="small" />)}
                        </Typography>
                        <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', color: 'text.primary', pl: 1.5, borderLeft: `3px solid ${q.type === 'mcq' ? (isCorrect ? '#4caf50' : '#ef5350') : '#1976d2'}` }}>
                          {displayAnswer}
                        </Typography>
                      </Box>
                      
                      {q.type === 'mcq' && (
                        <Box p={2} bgcolor="#ffffff" borderTop="1px dashed #e0e0e0">
                          <Typography variant="subtitle2" color="text.secondary" fontWeight="bold" mb={0.5}>
                            Correct Answer
                          </Typography>
                          <Typography variant="body2" fontWeight="500" color="success.dark">
                            {correctOptionText}
                          </Typography>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
              <TextField
                label="Total Theory/MCQ Marks"
                type="number"
                fullWidth
                value={manualMarks.mcq}
                onChange={(e) => setManualMarks({ ...manualMarks, mcq: Number(e.target.value) })}
                sx={{ mt: 2 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="h6" fontWeight="600" color="primary" gutterBottom sx={{ borderBottom: '2px solid #e0e0e0', pb: 1, mb: 3 }}>
                Coding Evaluation
              </Typography>
              {evaluatingResult?.codingSubmissions?.length > 0 ? (
                evaluatingResult.codingSubmissions.map((sub, index) => (
                  <Card key={index} elevation={2} sx={{ mb: 4, borderRadius: 2, overflow: 'hidden' }}>
                    <Box p={2} bgcolor="#f8f9fa" borderBottom="1px solid #e0e0e0">
                      <Typography variant="subtitle1" fontWeight="bold" color="text.primary">
                        Coding Q{index + 1}: {sub.question}
                      </Typography>
                    </Box>
                    <CardContent sx={{ p: 2, bgcolor: '#1e1e1e' }}>
                      <SyntaxHighlighter 
                        language={sub.language || 'javascript'} 
                        style={docco}
                        customStyle={{ margin: 0, maxHeight: '300px', backgroundColor: 'transparent' }}
                      >
                        {sub.code}
                      </SyntaxHighlighter>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Box p={4} textAlign="center" bgcolor="#f5f5f5" borderRadius={2} border="1px dashed #ccc" mb={4}>
                  <Typography variant="body1" color="text.secondary">
                    No coding environment answers were submitted.
                  </Typography>
                </Box>
              )}
              <TextField
                label="Total Coding Marks"
                type="number"
                fullWidth
                value={manualMarks.coding}
                onChange={(e) => setManualMarks({ ...manualMarks, coding: Number(e.target.value) })}
                sx={{ mt: 2 }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="Feedback / Comments"
                multiline
                rows={3}
                fullWidth
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEvaluationOpen(false)}>Cancel</Button>
          <Button onClick={handleSaveEvaluation} variant="contained" color="primary">Save & Publish Marks</Button>
        </DialogActions>
      </Dialog>

      {/* Code View Dialog */}
      <Dialog
        open={codeDialogOpen}
        onClose={() => setCodeDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Student Code Submissions</DialogTitle>
        <DialogContent>
          {selectedResult?.codingSubmissions?.map((submission, index) => (
            <Box key={index} mb={3}>
              <Typography variant="h6" gutterBottom>
                Question {index + 1}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Language: {submission.language}
              </Typography>
              <SyntaxHighlighter language={submission.language} style={docco}>
                {submission.code}
              </SyntaxHighlighter>
              <Box mt={1}>
                <Chip icon={<CheckCircle />} label="Success" color="success" />
                {submission.executionTime && (
                  <Chip label={`Execution Time: ${submission.executionTime}ms`} sx={{ ml: 1 }} />
                )}
              </Box>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCodeDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </PageContainer >
  );
};

export default ResultPage;
