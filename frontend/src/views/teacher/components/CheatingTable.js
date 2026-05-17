import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  TextField,
  Select,
  MenuItem,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  Card,
  CardMedia,
  CardContent,
  IconButton,
  Tooltip,
  Chip,
} from '@mui/material';
import { useGetExamsQuery } from 'src/slices/examApiSlice';
import { useGetCheatingLogsQuery } from 'src/slices/cheatingLogApiSlice';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import WarningIcon from '@mui/icons-material/Warning';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import AssignmentIcon from '@mui/icons-material/Assignment';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

export default function CheatingTable() {
  const [filter, setFilter] = useState('');
  const [selectedExamId, setSelectedExamId] = useState('');
  const [cheatingLogs, setCheatingLogs] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  const { data: examsData, isLoading: examsLoading, error: examsError } = useGetExamsQuery();
  const {
    data: cheatingLogsData,
    isLoading: logsLoading,
    error: logsError,
    refetch,
  } = useGetCheatingLogsQuery(selectedExamId, {
    skip: !selectedExamId,
  });

  useEffect(() => {
    if (examsData && examsData.length > 0) {
      if (!selectedExamId) {
        const firstExam = examsData[0];
        setSelectedExamId(firstExam.examId);
      }
    }
  }, [examsData]);

  useEffect(() => {
    if (cheatingLogsData) {
      setCheatingLogs(Array.isArray(cheatingLogsData) ? cheatingLogsData : []);
    }
  }, [cheatingLogsData]);

  // Real-time updates
  useEffect(() => {
    if (selectedExamId) {
      // Join exam room as teacher to listen?
      // Server emits to 'teachers' room, so we just need to listen.
      // But we only want to refetch if the warning is for THIS exam.
      const handleWarning = (data) => {
        if (data.examId === selectedExamId) {
          console.log("Realtime update triggering refetch...");
          refetch();
        }
      };

      import('../../../socket').then(({ socket }) => {
        socket.on('warning', handleWarning);
      });

      return () => {
        import('../../../socket').then(({ socket }) => {
          socket.off('warning', handleWarning);
        });
      };
    }
  }, [selectedExamId, refetch]);

  const filteredUsers = cheatingLogs.filter(
    (log) =>
      log.username?.toLowerCase().includes(filter.toLowerCase()) ||
      log.email?.toLowerCase().includes(filter.toLowerCase()),
  );

  const handleViewScreenshots = (log) => {
    setSelectedLog(log);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedLog(null);
  };

  const getViolationDisplay = (log) => {
    const count = 
      (log.noFaceCount || 0) + 
      (log.multipleFaceCount || 0) + 
      (log.cellPhoneCount || 0) + 
      (log.prohibitedObjectCount || 0) +
      (log.screenActivityCount || 0) +
      (log.audioActivityCount || 0) +
      (log.keystrokeWarningCount || 0) +
      (log.suspiciousTypingCount || 0) +
      (log.abnormalGazeCount || 0);

    const hasScreenshots = log.screenshots && log.screenshots.length > 0;

    if (count > 5 || hasScreenshots) return { bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.2)', text: '#ef4444', label: 'CRITICAL', icon: <ErrorOutlineIcon sx={{ fontSize: 16 }} /> };
    if (count > 0) return { bg: 'rgba(245, 158, 11, 0.1)', border: 'rgba(245, 158, 11, 0.2)', text: '#f59e0b', label: 'SUSPICIOUS', icon: <WarningIcon sx={{ fontSize: 16 }} /> };
    return { bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.2)', text: '#10b981', label: 'CLEAN', icon: <CheckCircleOutlineIcon sx={{ fontSize: 16 }} /> };
  };

  if (examsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  if (examsError) {
    return (
      <Box p={2}>
        <Typography color="error">
          Error loading exams: {examsError.data?.message || examsError.error || 'Unknown error'}
        </Typography>
      </Box>
    );
  }

  if (!examsData || examsData.length === 0) {
    return (
      <Box p={2}>
        <Typography>No exams available. Please create an exam first.</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Paper elevation={0} sx={{ p: 4, mb: 4, borderRadius: '24px', backgroundColor: '#ffffff', border: '1px solid #f1f5f9' }}>
        <Grid container spacing={3} alignItems="center">
          <Grid item xs={12} md={6}>
            <Box display="flex" alignItems="center" gap={2}>
              <Box sx={{ p: 1.5, borderRadius: '12px', backgroundColor: '#eff6ff', color: '#3b82f6' }}>
                <AssignmentIcon />
              </Box>
              <Select
                label="Select Exam"
                value={selectedExamId || ''}
                onChange={(e) => setSelectedExamId(e.target.value)}
                fullWidth
                sx={{ 
                  backgroundColor: '#f8fafc', 
                  borderRadius: '12px',
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                  '&:hover .MuiOutlinedInput-notchedOutline': { border: 'none' },
                  boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)'
                }}
              >
                {examsData.map((exam) => (
                  <MenuItem key={exam.examId} value={exam.examId}>
                    {exam.examName || 'Unnamed Exam'}
                  </MenuItem>
                ))}
              </Select>
            </Box>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              placeholder="Search by candidate name or email..."
              variant="outlined"
              fullWidth
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ color: '#94a3b8', mr: 1 }} />
                ),
              }}
              sx={{ 
                backgroundColor: '#f8fafc', 
                borderRadius: '12px',
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                boxShadow: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)'
              }}
            />
          </Grid>
        </Grid>
      </Paper>

      {logsLoading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
          <CircularProgress />
        </Box>
      ) : logsError ? (
        <Box p={2}>
          <Typography color="error">
            Error loading logs: {logsError.data?.message || logsError.error || 'Unknown error'}
          </Typography>
        </Box>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ borderRadius: '24px', border: '1px solid #f1f5f9', overflowX: 'auto', backgroundColor: '#ffffff' }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f8fafc' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: '#475569', py: 3, borderBottom: '1px solid #f1f5f9' }}>SNo</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#475569', py: 3, borderBottom: '1px solid #f1f5f9' }}>Student Details</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#475569', py: 3, borderBottom: '1px solid #f1f5f9' }}>AI Violation Alerts</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#475569', py: 3, borderBottom: '1px solid #f1f5f9' }}>Submission Type</TableCell>
                <TableCell sx={{ fontWeight: 700, color: '#475569', py: 3, borderBottom: '1px solid #f1f5f9' }} align="center">Visual Evidence</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    No cheating logs found for this exam
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((log, index) => (
                  <TableRow 
                    key={index}
                    hover
                    sx={{ 
                      '&:last-child td, &:last-child th': { border: 0 },
                      backgroundColor: index % 2 === 0 ? 'white' : '#f8fafc',
                      transition: 'background-color 0.2s',
                    }}
                  >
                    <TableCell sx={{ color: '#64748b', fontWeight: 500 }}>{index + 1}</TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2" fontWeight={600} color="#1e293b">
                          {log.username}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {log.email}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" flexDirection="column" alignItems="flex-start" gap={1.5}>
                        <Chip
                          icon={getViolationDisplay(log).icon}
                          label={getViolationDisplay(log).label}
                          size="small"
                          sx={{ 
                            fontWeight: 800, 
                            border: `1px solid ${getViolationDisplay(log).border}`,
                            backgroundColor: getViolationDisplay(log).bg,
                            color: getViolationDisplay(log).text,
                            borderRadius: '8px',
                            px: 1,
                            letterSpacing: '0.05em'
                          }}
                        />
                        {/* Only render explicitly detected flags */}
                        {((log.noFaceCount > 0) || (log.multipleFaceCount > 0) || (log.cellPhoneCount > 0) || (log.prohibitedObjectCount > 0) || (log.screenActivityCount > 0) || (log.audioActivityCount > 0) || (log.keystrokeWarningCount > 0) || (log.suspiciousTypingCount > 0) || (log.abnormalGazeCount > 0)) && (
                          <Box display="flex" flexWrap="wrap" gap={0.5}>
                            {[
                              log.noFaceCount > 0 && "Missing Face",
                              log.multipleFaceCount > 0 && "Multiple Faces",
                              log.cellPhoneCount > 0 && "Cell Phone",
                              log.prohibitedObjectCount > 0 && "Prohibited Object",
                              log.screenActivityCount > 0 && "Tab Switched",
                              log.audioActivityCount > 0 && "Audio Detected",
                              log.keystrokeWarningCount > 0 && "Insecure Clipboard",
                              log.abnormalGazeCount > 0 && "Abnormal Gaze",
                              log.suspiciousTypingCount > 0 && "Pattern Anomaly"
                            ].filter(Boolean).map((flag, idx) => (
                              <Typography key={idx} variant="caption" sx={{ 
                                background: '#f1f5f9', 
                                px: 1, 
                                py: 0.2, 
                                borderRadius: '4px',
                                color: '#475569',
                                border: '1px solid #e2e8f0'
                              }}>
                                {flag}
                              </Typography>
                            ))}
                          </Box>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={log.submissionType || 'Manual Submission'} 
                        size="small" 
                        sx={{ 
                          fontWeight: 700,
                          borderRadius: '8px',
                          backgroundColor: log.submissionType === 'Auto Submitted' ? '#fff1f2' : '#f0f9ff',
                          color: log.submissionType === 'Auto Submitted' ? '#e11d48' : '#0284c7',
                          border: log.submissionType === 'Auto Submitted' ? '1px solid #fecdd3' : '1px solid #bae6fd'
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title={log.screenshots?.length ? "Analyze Visual Evidence" : "No Visual Evidence Captured"}>
                        <Box
                          onClick={() => log.screenshots?.length && handleViewScreenshots(log)}
                          sx={{ 
                            cursor: log.screenshots?.length ? 'pointer' : 'default',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                            p: 1.5,
                            borderRadius: '12px',
                            backgroundColor: log.screenshots?.length ? '#f8fafc' : 'transparent',
                            border: log.screenshots?.length ? '1px solid #e2e8f0' : 'none',
                            transition: 'all 0.2s',
                            '&:hover': log.screenshots?.length ? {
                              backgroundColor: '#ffffff',
                              boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                              borderColor: '#3b82f6'
                            } : {}
                          }}
                        >
                          <VisibilityIcon 
                            sx={{ 
                              fontSize: 20, 
                              color: log.screenshots?.length ? '#6366f1' : '#cbd5e1' 
                            }} 
                          />
                          {log.screenshots?.length > 0 && (
                            <Typography variant="caption" fontWeight={700} color="#6366f1">
                              {log.screenshots.length} CAPTURES
                            </Typography>
                          )}
                        </Box>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: { borderRadius: '24px', p: 1 }
        }}
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h5" fontWeight={700} color="#1e293b">Evidence Vault</Typography>
              <Typography variant="body2" color="textSecondary">Reviewing logs for candidate: <b>{selectedLog?.username}</b></Typography>
            </Box>
            <IconButton onClick={handleCloseDialog} sx={{ backgroundColor: '#f1f5f9' }}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <Grid container spacing={3}>
            {selectedLog?.screenshots?.map((screenshot, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card elevation={0} sx={{ border: '1px solid #f1f5f9', borderRadius: '16px', overflow: 'hidden' }}>
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="220"
                      image={screenshot.url}
                      alt={`Violation - ${screenshot.type}`}
                      sx={{ objectFit: 'cover' }}
                    />
                    <Box sx={{ 
                      position: 'absolute', 
                      bottom: 0, 
                      left: 0, 
                      right: 0, 
                      p: 1.5, 
                      background: 'linear-gradient(transparent, rgba(0,0,0,0.8))' 
                    }}>
                      <Chip 
                        label={screenshot.detectedObject ? screenshot.detectedObject.toUpperCase() : screenshot.type.toUpperCase()} 
                        size="small"
                        sx={{ background: '#ef4444', color: 'white', fontWeight: 800, fontSize: '0.65rem' }}
                      />
                    </Box>
                  </Box>
                  <CardContent sx={{ p: 2, backgroundColor: '#ffffff' }}>
                    <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                      <VisibilityIcon sx={{ fontSize: 14, color: '#64748b' }} />
                      <Typography variant="caption" fontWeight={600} color="#64748b">
                        DETECTION HITS: 1
                      </Typography>
                    </Box>
                    <Typography variant="caption" display="block" color="text.secondary">
                      {new Date(screenshot.detectedAt).toLocaleString('en-US', { 
                        hour: 'numeric', 
                        minute: 'numeric', 
                        second: 'numeric',
                        hour12: true,
                        day: 'numeric',
                        month: 'short'
                      })}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </DialogContent>
      </Dialog>
    </Box>
  );
}
