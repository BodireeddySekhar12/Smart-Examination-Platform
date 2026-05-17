import { apiSlice } from './apiSlice';

// Define the base URL for the exams API
const EXAMS_URL = '/api/users';

// Inject endpoints for the exam slice
export const examApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all exams
    getExams: builder.query({
      query: () => ({
        url: `${EXAMS_URL}/exam`,
        method: 'GET',
      }),
    }),
    // Create a new exam
    createExam: builder.mutation({
      query: (data) => ({
        url: `${EXAMS_URL}/exam`,
        method: 'POST',
        body: data,
      }),
    }),
    // Get questions for a specific exam
    getQuestions: builder.query({
      query: (examId) => ({
        url: `${EXAMS_URL}/exam/questions/${examId}`,
        method: 'GET',
      }),
    }),
    // Create a new question for an exam
    createQuestion: builder.mutation({
      query: (data) => ({
        url: `${EXAMS_URL}/exam/questions`,
        method: 'POST',
        body: data,
      }),
    }),

    //Delete an exam
    deleteExam: builder.mutation({
      query: (examId) => ({
        url: `${EXAMS_URL}/exam/${examId}`,
        method: 'POST',
        credentials: 'include',
      }),
    }),
    // Create a new coding question
    createCodingQuestion: builder.mutation({
      query: (data) => ({
        url: '/api/coding/question',
        method: 'POST',
        body: data,
      }),
    }),
    // Get user results
    getUserResults: builder.query({
      query: () => ({
        url: `${EXAMS_URL}/results/user`,
        method: 'GET',
      }),
      transformResponse: (response) => response.data,
    }),
    // Get coding question for a specific exam
    getCodingQuestion: builder.query({
      query: (examId) => ({
        url: `/api/coding/questions/exam/${examId}`,
        method: 'GET',
      }),
    }),
  }),
});

// Export the generated hooks for each endpoint
export const {
  useGetExamsQuery,
  useCreateExamMutation,
  useGetQuestionsQuery,
  useCreateQuestionMutation,
  useDeleteExamMutation,
  useCreateCodingQuestionMutation,
  useGetUserResultsQuery,
  useGetCodingQuestionQuery,
} = examApiSlice;
