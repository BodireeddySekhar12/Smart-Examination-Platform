import React from 'react';
import { Box, Typography } from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import DashboardCard from '../../components/shared/DashboardCard';
import CheatingTable from './components/CheatingTable';

const ExamLogPage = () => {
  return (
    <PageContainer title="Exam Logs" description="Review AI Proctoring results and student submission logs">
      <DashboardCard title="Exam Proctoring Logs">
        <Box mb={4}>
          <Typography variant="h4" fontWeight={700} gutterBottom sx={{ color: '#0f172a' }}>
            AI Proctoring & Violation Logs
          </Typography>
          <Typography variant="body1" sx={{ color: '#475569', maxWidth: '850px', fontSize: '1.05rem', fontWeight: 500, lineHeight: 1.6 }}>
            Direct access to all suspicious activities flagged by the AI monitoring system. Review real-time candidate behavior alerts, analyze visual evidence from webcam captures, and verify proctoring health reports for absolute examination integrity.
          </Typography>
        </Box>
        <CheatingTable />
      </DashboardCard>
    </PageContainer>
  );
};

export default ExamLogPage;
