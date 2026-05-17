import React from 'react';
import { Grid, Typography } from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import BlankCard from '../../../components/shared/BlankCard';
import ExamCard from './ExamCard';
import { useGetExamsQuery, useGetUserResultsQuery } from 'src/slices/examApiSlice';

const Exams = () => {
  // Fetch exam data from the backend using useGetExamsQuery
  const { data: userExams, isLoading, isError } = useGetExamsQuery();
  const { data: userResults } = useGetUserResultsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  console.log('Exam User ', userExams);
  console.log('User Results ', userResults);

  if (isLoading) {
    return <div>Loading...</div>; // You can replace this with a loading spinner component
  }

  if (isError) {
    return <div>Error fetching exams.</div>; // You can handle errors more gracefully
  }

  return (
    <PageContainer title="Exams" description="List of exams">
      <Grid container spacing={3}>
        {userExams.map((exam) => {
          const isSubmitted = userResults?.some((result) => result.examId === exam.examId);
          return (
            <Grid item sm={6} md={4} lg={3} key={exam._id}>
              <BlankCard>
                <ExamCard exam={exam} isSubmitted={isSubmitted} />
              </BlankCard>
            </Grid>
          );
        })}
      </Grid>
    </PageContainer>
  );
};

export default Exams;
