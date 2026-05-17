import React from 'react';
import { TextField, Box, Typography } from '@mui/material';

const CodingQuestionForm = ({ formik }) => {
  return (
    <Box sx={{ mt: 1 }}>
      <Typography variant="h6" fontWeight="700" color="#1e293b" gutterBottom>
        Mandatory Coding Evaluation
      </Typography>
      <Typography variant="body2" color="#64748b" mb={3}>
        Define the primary technical coding challenge that all candidates must execute during this exam session.
      </Typography>

      <TextField
        fullWidth
        id="codingQuestion.question"
        name="codingQuestion.question"
        label="Coding Challenge Prompt"
        multiline
        rows={3}
        value={formik.values.codingQuestion.question}
        onChange={formik.handleChange}
        error={
          formik.touched.codingQuestion?.question && Boolean(formik.errors.codingQuestion?.question)
        }
        helperText={
          formik.touched.codingQuestion?.question && formik.errors.codingQuestion?.question
        }
        sx={{ mb: 3, backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
      />

      <TextField
        fullWidth
        id="codingQuestion.description"
        name="codingQuestion.description"
        label="Execution Instructions / Boilerplate Details"
        multiline
        rows={5}
        value={formik.values.codingQuestion.description}
        onChange={formik.handleChange}
        error={
          formik.touched.codingQuestion?.description &&
          Boolean(formik.errors.codingQuestion?.description)
        }
        helperText={
          formik.touched.codingQuestion?.description && formik.errors.codingQuestion?.description
        }
        sx={{ mb: 1, backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
      />
    </Box>
  );
};

export default CodingQuestionForm;
