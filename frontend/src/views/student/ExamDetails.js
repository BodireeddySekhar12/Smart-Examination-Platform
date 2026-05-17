import {
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
  Radio,
  Stack,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import { uniqueId } from 'lodash';
import * as React from 'react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useGetQuestionsQuery } from 'src/slices/examApiSlice';

function Copyright(props) {
  return (
    <Typography variant="body2" color="text.secondary" align="center" {...props}>
      {'Copyright © '}
      <Link color="inherit" href="https://mui.com/">
        Your Website
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
    </Typography>
  );
}

const DescriptionAndInstructions = () => {
  const navigate = useNavigate();

  const { examId } = useParams();
  const { data: questions, isLoading } = useGetQuestionsQuery(examId); // Fetch questions using examId
  // const { data: questions, isLoading } = useGetQuestionsQuery({ examId });

  // fech exam data from backend
  // pass testUnique id on start button
  const testId = uniqueId();
  // accetp
  const [certify, setCertify] = useState(false);
  const handleCertifyChange = () => {
    setCertify(!certify);
  };
  const handleTest = async () => {
    // Attempt to enter full screen immediately on user gesture (MUST be first)
    try {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) {
        await elem.webkitRequestFullscreen();
      } else if (elem.msRequestFullscreen) {
        await elem.msRequestFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen attempt failed in handleTest", err);
      // We still proceed, but the proctoring hook will catch it later if not FS
    }

    const isValid = true; 
    console.log('Test link');
    
    if (isValid) {
      navigate(`/exam/${examId}/${testId}`);
    } else {
      toast.error('Test date is not valid.');
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h2" mb={3}>
          Description
        </Typography>
        <Typography variant="body1" sx={{ color: '#475569', lineHeight: 1.7, mb: 2 }}>
          Welcome to the Smart Exam Portal. You are about to take an AI-Proctored Examination. 
          Our system uses advanced computer vision to monitor candidate behavior in real-time. 
          Please ensure you are in a quiet, well-lit environment and focused on your screen 
          throughout the session. 
        </Typography>
        <Typography variant="body2" sx={{ backgroundColor: '#fff4f4', p: 2, borderRadius: '8px', borderLeft: '4px solid #ef4444', color: '#b91c1c', fontWeight: 600, mb: 1 }}>
          WARNING: Any detected violations, such as unauthorized objects, multiple faces, or tab switching, 
          will be flagged and logged automatically for the examiner's review.
        </Typography>

        <>
          <Typography variant="h3" mb={3} mt={3}>
            Test Instructions
          </Typography>
          <List>
            <ol style={{ paddingLeft: '1.2rem' }}>
              <li>
                <ListItemText>
                  <Typography variant="body1">
                    <strong>Webcam Active:</strong> Your camera must remain ON throughout the entire session.
                  </Typography>
                </ListItemText>
              </li>
              <li>
                <ListItemText>
                  <Typography variant="body1">
                    <strong>AI Monitoring:</strong> The AI system will detect mobile phones, books, or extra persons in your vicinity.
                  </Typography>
                </ListItemText>
              </li>
              <li>
                <ListItemText>
                  <Typography variant="body1">
                    <strong>Face Visibility:</strong> Your face must be clearly visible and centered in the frame at all times.
                  </Typography>
                </ListItemText>
              </li>
              <li>
                <ListItemText>
                  <Typography variant="body1">
                    <strong>Tab Switching:</strong> Switching tabs or minimizing the browser is strictly prohibited. 
                    <strong> This will result in an automatic block or immediate submission.</strong>
                  </Typography>
                </ListItemText>
              </li>
              <li>
                <ListItemText>
                  <Typography variant="body1">
                    <strong>Full-Screen Mode:</strong> The test must be taken in full-screen mode. Exiting full-screen will trigger a critical warning.
                  </Typography>
                </ListItemText>
              </li>
              <li>
                <ListItemText>
                  <Typography variant="body1">
                    <strong>Prohibited Items:</strong> Use of smartwatches, calculators (unless permitted), or headphones is not allowed.
                  </Typography>
                </ListItemText>
              </li>
              <li>
                <ListItemText>
                  <Typography variant="body1">
                    <strong>Session Connectivity:</strong> Ensure a stable internet connection. Data loss during proctoring may void your results.
                  </Typography>
                </ListItemText>
              </li>
              <li>
                <ListItemText>
                  <Typography variant="body1">
                    <strong>Submission:</strong> Do not close the browser until you see the 'Test Submitted' confirmation screen.
                  </Typography>
                </ListItemText>
              </li>
            </ol>
          </List>
        </>
        <Typography variant="h3" mb={3} mt={3}>
          Confirmation
        </Typography>
        <Typography mb={3} sx={{ color: '#475569', fontWeight: 500 }}>
          Your session is subject to real-time AI security auditing. Any detected anomalies, prohibited actions, 
          or academic integrity violations will be recorded as digital evidence and may result in immediate 
          session termination or disqualification under the institutional guidelines.
        </Typography>
        <Stack direction="column" alignItems="center" spacing={3}>
          <FormControlLabel
            control={<Checkbox checked={certify} onChange={handleCertifyChange} color="primary" />}
            label="I acknowledge that I am in a proctored environment and I agree to abide by all the security protocols and instructions mentioned above."
          />
          <div style={{ display: 'flex', padding: '2px', margin: '10px' }}>
            <Button variant="contained" color="primary" disabled={!certify} onClick={handleTest}>
              Start Test
            </Button>
          </div>
        </Stack>
      </CardContent>
    </Card>
  );
};

const imgUrl =
  'https://images.unsplash.com/photo-1542831371-29b0f74f9713?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80';

export default function ExamDetails() {
  return (
    <>
      <Grid container sx={{ height: '100vh' }}>
        <Grid
          item
          xs={false}
          sm={4}
          md={7}
          sx={{
            backgroundImage: `url(${imgUrl})`, // 'url(https://source.unsplash.com/random?wallpapers)',
            backgroundRepeat: 'no-repeat',
            backgroundColor: (t) =>
              t.palette.mode === 'light' ? t.palette.grey[50] : t.palette.grey[900],
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <Grid item xs={12} sm={8} md={5} component={Paper} elevation={6} square>
          <DescriptionAndInstructions />
        </Grid>
      </Grid>
    </>
  );
}
