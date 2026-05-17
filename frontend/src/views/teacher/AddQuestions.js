import React from 'react';
import { Box, Typography } from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import DashboardCard from '../../components/shared/DashboardCard';
import AddQuestionForm from './components/AddQuestionForm';

const AddQuestions = () => {
  return (
    <PageContainer title="Questions Database" description="Manage and construct exam question banks">
      <DashboardCard title="Exam Question Builder">
        <Box mb={4}>
          <Typography variant="body1" color="textSecondary" sx={{ lineHeight: 1.6 }}>
            Construct comprehensive technical exams by adding multiple choice, free-form theory responses, and automated coding challenge questions to your exam banks.
          </Typography>
        </Box>
        <AddQuestionForm />
      </DashboardCard>
    </PageContainer>
  );
};

export default AddQuestions;
