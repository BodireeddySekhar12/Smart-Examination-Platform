import React, { useEffect, useState } from 'react';
import {
  Radio,
  RadioGroup,
  FormControlLabel,
  Button,
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  TextField,
} from '@mui/material';

export default function MultipleChoiceQuestion({
  questions,
  saveUserTestScore,
  onComplete,
  mcqAnswers,
  handleUpdateAnswer,
  currentQuestionIndex,
  setCurrentQuestionIndex
}) {
  const [isLastQuestion, setIsLastQuestion] = useState(false);

  useEffect(() => {
    setIsLastQuestion(currentQuestionIndex === questions.length - 1);
  }, [currentQuestionIndex, questions.length]);

  const currentQuestionData = questions[currentQuestionIndex];
  const selectedOption = mcqAnswers[currentQuestionData._id] || null;

  const handleOptionChange = (event) => {
    const newVal = event.target.value;
    handleUpdateAnswer(currentQuestionData._id, newVal);
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      onComplete();
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  return (
    <Card style={{ width: '50%', boxShadow: '2px' }}>
      <CardContent style={{ boxShadow: '4px', padding: '2px', paddingRight: '4px', margin: '3px' }}>
        <Typography variant="h4" mb={3}>
          Question {currentQuestionIndex + 1}:
        </Typography>
        <Typography variant="body1" mb={3}>
          {currentQuestionData.question}
        </Typography>
        <Box mb={10}>
          {currentQuestionData.type === 'theory' || !currentQuestionData.options || currentQuestionData.options.length === 0 ? (
            <TextField
              fullWidth
              multiline
              rows={4}
              variant="outlined"
              label="Your Answer"
              value={selectedOption || ''}
              onChange={handleOptionChange}
            />
          ) : (
            <RadioGroup
              aria-label="quiz"
              name="quiz"
              value={selectedOption || ''}
              onChange={handleOptionChange}
            >
              {currentQuestionData.options?.map((option) => (
                <FormControlLabel
                  key={option._id}
                  value={option._id}
                  control={<Radio />}
                  label={option.optionText}
                />
              ))}
            </RadioGroup>
          )}
        </Box>
        <Stack direction="row" spacing={2} justifyContent="space-between">
          <Button
            variant="contained"
            color="primary"
            onClick={handleNextQuestion}
            style={{ marginLeft: 'auto' }}
          >
            {isLastQuestion ? 'Submit & Proceed to Coding' : 'Next Question'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
