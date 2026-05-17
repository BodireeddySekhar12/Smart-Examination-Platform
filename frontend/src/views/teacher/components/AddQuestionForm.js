import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  FormControlLabel,
  Checkbox,
  Stack,
  Select,
  MenuItem,
  Grid,
  Paper,
  Typography,
  Divider,
} from '@mui/material';
import swal from 'sweetalert';
import {
  useCreateQuestionMutation,
  useGetExamsQuery,
  useCreateCodingQuestionMutation,
} from 'src/slices/examApiSlice';
import { toast } from 'react-toastify';

const AddQuestionForm = () => {
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [newOptions, setNewOptions] = useState(['', '', '', '']);
  const [correctOptions, setCorrectOptions] = useState([false, false, false, false]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [questionType, setQuestionType] = useState('mcq');
  const [description, setDescription] = useState('');
  const [marks, setMarks] = useState(1);

  const handleOptionChange = (index) => {
    const updatedCorrectOptions = [...correctOptions];
    updatedCorrectOptions[index] = !correctOptions[index];
    setCorrectOptions(updatedCorrectOptions);
  };

  const [createQuestion, { isLoading: isQuestionLoading }] = useCreateQuestionMutation();
  const [createCodingQuestion, { isLoading: isCodingLoading }] = useCreateCodingQuestionMutation();
  const { data: examsData } = useGetExamsQuery();

  useEffect(() => {
    if (examsData && examsData.length > 0) {
      setSelectedExamId(examsData[0].examId);
      console.log(examsData[0].examId, 'examsData[0].examId');
    }
  }, [examsData]);

  const handleAddQuestion = async () => {
    if (newQuestion.trim() === '') {
      swal('', 'Please enter the question.', 'error');
      return;
    }

    if (questionType === 'mcq' && newOptions.some((option) => option.trim() === '')) {
      swal('', 'Please fill out all options for MCQ.', 'error');
      return;
    }

    if (questionType === 'coding' && description.trim() === '') {
      swal('', 'Please enter the description for coding question.', 'error');
      return;
    }

    try {
      let res;
      if (questionType === 'coding') {
        const codingQuestionData = {
          question: newQuestion,
          description: description,
          examId: selectedExamId,
          marks: Number(marks) || 10,
        };
        const response = await createCodingQuestion(codingQuestionData).unwrap();
        res = response.data; // Backend returns { success: true, data: questionObj }
      } else {
        const newQuestionObj = {
          question: newQuestion,
          type: questionType,
          options:
            questionType === 'mcq'
              ? newOptions.map((option, index) => ({
                optionText: option,
                isCorrect: correctOptions[index],
              }))
              : [],
          examId: selectedExamId,
          ansmarks: Number(marks) || 1,
        };
        res = await createQuestion(newQuestionObj).unwrap();
      }

      if (res) {
        toast.success(`${questionType.toUpperCase()} question added successfully!!!`);
        setQuestions([...questions, { ...res, type: questionType }]);
        setNewQuestion('');
        setNewOptions(['', '', '', '']);
        setCorrectOptions([false, false, false, false]);
        setDescription('');
      }
    } catch (err) {
      console.error(err);
      swal('', err?.data?.message || 'Failed to create question. Please try again.', 'error');
    }
  };

  const handleSubmitQuestions = () => {
    setQuestions([]);
    setNewQuestion('');
    setNewOptions(['', '', '', '']);
    setCorrectOptions([false, false, false, false]);
    setQuestionType('mcq');
    setDescription('');
    setMarks(1);
  };

  return (
    <Box>
      <Grid container spacing={4} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: '#475569' }}>
            Target Exam
          </Typography>
          <Select
            labelId="exam-select-label"
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            fullWidth
            sx={{ backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
          >
            {examsData && examsData.map((exam) => (
              <MenuItem key={exam.examId} value={exam.examId}>
                {exam.examName}
              </MenuItem>
            ))}
          </Select>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: '#475569' }}>
            Question Format
          </Typography>
          <Select
            value={questionType}
            onChange={(e) => {
              setQuestionType(e.target.value);
              setMarks(e.target.value === 'coding' ? 10 : 1);
            }}
            fullWidth
            sx={{ backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
          >
            <MenuItem value="mcq">Multiple Choice Question (MCQ)</MenuItem>
            <MenuItem value="theory">Written Theory</MenuItem>
            <MenuItem value="coding">Coding Challenge</MenuItem>
          </Select>
        </Grid>

        <Grid item xs={12} md={4}>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: '#475569' }}>
            Marks
          </Typography>
          <TextField
            type="number"
            value={marks}
            onChange={(e) => setMarks(e.target.value)}
            fullWidth
            sx={{ backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
            InputProps={{ inputProps: { min: 1 } }}
          />
        </Grid>
      </Grid>

      <Divider sx={{ mb: 4 }} />

      {questions.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700, color: '#1e293b' }}>
            Recently Added Questions
          </Typography>
          <Stack spacing={2}>

            {questions.map((questionObj, questionIndex) => (
              <Paper key={questionIndex} sx={{ p: 3, backgroundColor: '#f1f5f9', borderRadius: '12px', boxShadow: 'none', border: '1px solid #e2e8f0' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, color: '#334155' }}>
                  Question {questionIndex + 1}: {questionObj.question}
                </Typography>
                {questionObj.type === 'mcq' && (questionObj.options || []).length > 0 && (
                  <Grid container spacing={2}>
                    {(questionObj.options || []).map((option, optionIndex) => (
                      <Grid item xs={12} md={6} key={optionIndex}>
                        <Paper sx={{ p: 2, backgroundColor: option.isCorrect ? '#e6f4ea' : 'white', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                          <FormControlLabel
                            control={<Checkbox checked={option.isCorrect} disabled sx={{ color: option.isCorrect ? '#1e8e3e' : 'inherit', '&.Mui-checked': { color: '#1e8e3e' } }} />}
                            label={<Typography sx={{ fontWeight: option.isCorrect ? 600 : 400, color: option.isCorrect ? '#1e8e3e' : '#475569' }}>{option.optionText}</Typography>}
                          />
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Paper>
            ))}
          </Stack>
        </Box>
      )}

      <Box sx={{ p: 4, backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.03)', border: '1px solid #f1f5f9' }}>
        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700, color: '#1e293b' }}>
          Compose New Question
        </Typography>

        <TextField
          label="Question Prompt"
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
          fullWidth
          rows={3}
          multiline
          sx={{ mb: 3, backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
        />

        {questionType === 'coding' && (
          <TextField
            label="Coding Instructions / Expected Behavior"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            rows={5}
            multiline
            sx={{ mb: 3, backgroundColor: '#f8fafc', borderRadius: '8px', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' } }}
          />
        )}

        {questionType === 'mcq' && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600, color: '#475569' }}>
              Define Answer Choices (Mark the correct answer)
            </Typography>
            <Grid container spacing={2}>
              {newOptions.map((option, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Paper sx={{ p: 2, border: correctOptions[index] ? '2px solid #1a73e8' : '1px solid #e2e8f0', borderRadius: '12px', boxShadow: 'none', backgroundColor: correctOptions[index] ? '#f8fbff' : 'white', transition: 'all 0.2s' }}>
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Checkbox
                        checked={correctOptions[index]}
                        onChange={() => handleOptionChange(index)}
                        sx={{ color: '#cbd5e1', '&.Mui-checked': { color: '#1a73e8' } }}
                      />
                      <TextField
                        placeholder={`Option ${index + 1}`}
                        value={newOptions[index]}
                        onChange={(e) => {
                          const updatedOptions = [...newOptions];
                          updatedOptions[index] = e.target.value;
                          setNewOptions(updatedOptions);
                        }}
                        fullWidth
                        variant="standard"
                        InputProps={{ disableUnderline: true, sx: { fontSize: '15px', fontWeight: 500, color: '#0f172a' } }}
                      />
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Stack mt={4} direction="row" spacing={2} justifyContent="flex-end">
          <Button 
            variant="outlined" 
            onClick={handleSubmitQuestions}
            sx={{ borderRadius: '8px', px: 3, color: '#64748b', borderColor: '#cbd5e1', '&:hover': { backgroundColor: '#f1f5f9', borderColor: '#94a3b8' } }}
          >
            Clear Form
          </Button>
          <Button 
            variant="contained" 
            onClick={handleAddQuestion}
            sx={{ borderRadius: '8px', px: 4, py: 1, backgroundColor: '#1a73e8', boxShadow: '0 4px 10px rgba(26, 115, 232, 0.3)', '&:hover': { backgroundColor: '#1557b0' }, fontWeight: 600 }}
          >
            Save to Exam Database
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};

export default AddQuestionForm;
