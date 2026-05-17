import React from 'react';
import {
  Box,
  Typography,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Grid,
} from '@mui/material';
import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import CodingQuestionForm from './CodingQuestionForm';

const CreateExam = ({ formik, title, subtitle, subtext }) => {
  const { values, errors, touched, handleBlur, handleChange, handleSubmit } = formik;

  return (
    <>
      {title ? (
        <Typography fontWeight="700" variant="h2" mb={1}>
          {title}
        </Typography>
      ) : null}

      {subtext}

      <Box component="form">
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={12}>
            <FormControl fullWidth variant="outlined" sx={{ backgroundColor: '#f8fafc', borderRadius: '8px' }}>
              <InputLabel id="examFormat-label">Exam Format</InputLabel>
              <Select
                labelId="examFormat-label"
                id="examFormat"
                name="examFormat"
                value={values.examFormat}
                onChange={handleChange}
                label="Exam Format"
              >
                <MenuItem value="both">MCQ & Theory + Coding Challenge</MenuItem>
                <MenuItem value="mcq">MCQ & Theory Only</MenuItem>
                <MenuItem value="coding">Coding Challenge Only</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <CustomTextField
              id="examName"
              name="examName"
              label="Exam Title"
              variant="outlined"
              fullWidth
              value={values.examName}
              onChange={handleChange}
              error={touched.examName && Boolean(errors.examName)}
              helperText={touched.examName && errors.examName}
              sx={{ backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
            />
          </Grid>
          {values.examFormat !== 'coding' && (
            <Grid item xs={12} md={6}>
              <CustomTextField
                id="totalQuestions"
                name="totalQuestions"
                label="Total MCQ/Theory Question Count"
                variant="outlined"
                fullWidth
                value={values.totalQuestions}
                onChange={handleChange}
                error={touched.totalQuestions && Boolean(errors.totalQuestions)}
                helperText={touched.totalQuestions && errors.totalQuestions}
                sx={{ backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
              />
            </Grid>
          )}
          
          <Grid item xs={12} md={12}>
            <CustomTextField
              id="duration"
              name="duration"
              label="Total Allowed Duration (in minutes)"
              variant="outlined"
              fullWidth
              value={values.duration}
              onChange={handleChange}
              error={touched.duration && Boolean(errors.duration)}
              helperText={touched.duration && errors.duration}
              sx={{ backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomTextField
              id="liveDate"
              name="liveDate"
              label="Start Access Window (Live Date)"
              type="datetime-local"
              variant="outlined"
              fullWidth
              value={values.liveDate}
              onChange={handleChange}
              error={touched.liveDate && Boolean(errors.liveDate)}
              helperText={touched.liveDate && errors.liveDate}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: new Date().toISOString().slice(0, 16) }}
              sx={{ backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <CustomTextField
              id="deadDate"
              name="deadDate"
              label="Close Access Window (Dead Date)"
              type="datetime-local"
              variant="outlined"
              fullWidth
              value={values.deadDate}
              onChange={handleChange}
              error={touched.deadDate && Boolean(errors.deadDate)}
              helperText={touched.deadDate && errors.deadDate}
              InputLabelProps={{ shrink: true }}
              inputProps={{ min: values.liveDate || new Date().toISOString().slice(0, 16) }}
              sx={{ backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
            />
          </Grid>
        </Grid>

        {(values.examFormat === 'both' || values.examFormat === 'coding') && (
          <Box sx={{ mt: 2, mb: 4, pt: 3, borderTop: '1px solid #e2e8f0' }}>
            <CodingQuestionForm formik={formik} />
          </Box>
        )}

        <Stack direction="row" justifyContent="flex-end">
          <Button
            color="primary"
            variant="contained"
            size="large"
            type="submit"
            disabled={formik.isSubmitting}
            onClick={handleSubmit}
            sx={{ px: 6, py: 1.5, borderRadius: '10px', fontWeight: 600, boxShadow: '0 6px 15px rgba(26, 115, 232, 0.25)', '&:hover': { backgroundColor: '#1557b0' } }}
          >
            Deploy Exam Engine
          </Button>
        </Stack>
      </Box>

      {subtitle}
    </>
  );
};

export default CreateExam;
