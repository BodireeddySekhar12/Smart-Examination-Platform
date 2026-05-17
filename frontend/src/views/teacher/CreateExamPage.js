import React from 'react';
import { Grid, Box, Card, Typography } from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import ExamForm from './components/ExamForm';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useCreateExamMutation } from '../../slices/examApiSlice.js';
import axiosInstance from '../../axios';

const examValidationSchema = yup.object({
  examName: yup.string().required('Exam Name is required'),
  examFormat: yup.string().required('Exam Format is required'),
  totalQuestions: yup.number().when('examFormat', {
    is: (val) => val === 'mcq' || val === 'both',
    then: () => yup
      .number()
      .typeError('Total Number of Questions must be a number')
      .integer('Total Number of Questions must be an integer')
      .positive('Total Number of Questions must be positive')
      .required('Total Number of Questions is required'),
    otherwise: () => yup.number().notRequired()
  }),
  duration: yup
    .number()
    .typeError('Exam Duration must be a number')
    .integer('Exam Duration must be an integer')
    .min(1, 'Exam Duration must be at least 1 minute')
    .required('Exam Duration is required'),
  liveDate: yup
    .date()
    .min(new Date(), 'Live Date cannot be in the past')
    .required('Live Date and Time is required'),
  deadDate: yup
    .date()
    .min(yup.ref('liveDate'), 'Dead Date must be after Live Date')
    .required('Dead Date and Time is required'),
  codingQuestion: yup.object().when('examFormat', {
    is: (val) => val === 'coding' || val === 'both',
    then: () => yup.object().shape({
      question: yup.string().required('Coding Question is required'),
      description: yup.string().required('Question Description is required'),
    }),
    otherwise: () => yup.object().notRequired()
  }),
});

const CreateExamPage = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const [createExam, { isLoading }] = useCreateExamMutation();

  const initialExamValues = {
    examName: '',
    examFormat: 'both',
    totalQuestions: '',
    duration: '',
    liveDate: '',
    deadDate: '',
    codingQuestion: {
      question: '',
      description: '',
    },
  };

  const handleSubmit = async (values) => {
    try {
      // Setup default for totalQuestions if coding only
      const finalValues = {
        ...values,
        totalQuestions: values.examFormat === 'coding' ? 0 : values.totalQuestions
      };

      // First create the exam
      const examResponse = await createExam(finalValues).unwrap();
      console.log('Exam Response:', examResponse);

      if (examResponse) {
        // Get exam ID from response (handle different possible formats)
        const examId = examResponse.examId || examResponse._id || examResponse.id;

        if (!examId) {
          console.error('No exam ID found in response:', examResponse);
          toast.error('Failed to get exam ID');
          return;
        }

        // Check if coding question is required
        if (values.examFormat === 'coding' || values.examFormat === 'both') {
          // Then create the coding question
          const codingQuestionData = {
            question: values.codingQuestion.question,
            description: values.codingQuestion.description,
            examId: examId,
          };

          console.log('Coding Question Data:', codingQuestionData);

          try {
            const codingResponse = await axiosInstance.post(
              '/api/coding/question',
              codingQuestionData,
              {
                withCredentials: true,
              },
            );
            console.log('Coding Response:', codingResponse.data);

            if (codingResponse.data.success) {
              toast.success('Exam and coding question created successfully');
              formik.resetForm();
            } else {
              console.error('Failed to create coding question:', codingResponse.data);
              toast.error('Failed to create coding question');
            }
          } catch (codingError) {
            console.error('Coding Question Error:', codingError.response?.data || codingError);
            toast.error(codingError.response?.data?.message || 'Failed to create coding question');
          }
        } else {
          // No coding question required
          toast.success('Exam created successfully');
          formik.resetForm();
        }
      }
    } catch (err) {
      console.error('Exam Creation Error:', err);
      toast.error(err?.data?.message || err.error || 'Failed to create exam');
    }
  };

  const formik = useFormik({
    initialValues: initialExamValues,
    validationSchema: examValidationSchema,
    onSubmit: handleSubmit,
  });

  return (
    <PageContainer title="Exam Initializer" description="Configure new AI-proctored technical evaluations">
      <Card elevation={0} sx={{ p: 4, borderRadius: '16px', boxShadow: '0 5px 20px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
        <Typography variant="h4" fontWeight="700" color="#1e293b" mb={1}>
          Initialize New Exam
        </Typography>
        <Typography variant="body1" color="#64748b" mb={4}>
          Configure the exam schedule, active window dates, and the mandatory unified coding challenge baseline.
        </Typography>
        <ExamForm formik={formik} />
      </Card>
    </PageContainer>
  );
};

export default CreateExamPage;
