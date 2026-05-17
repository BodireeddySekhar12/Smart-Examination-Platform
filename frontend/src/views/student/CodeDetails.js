import React, { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Grid,
  List,
  ListItem,
  ListItemText,
  Radio,
  Stack,
  Typography,
} from '@mui/material';
import Paper from '@mui/material/Paper';
import { useNavigate, useParams } from 'react-router';
import { useGetUserResultsQuery } from 'src/slices/examApiSlice';
import { useEffect } from 'react';
import { toast } from 'react-toastify';

const CodeDetailsMore = () => {
  const [certify, setCertify] = useState(false);
  const navigate = useNavigate();
  const handleCertifyChange = () => {
    setCertify(!certify);
  };
  const { examId } = useParams();
  const { data: userResults } = useGetUserResultsQuery();

  // Redirect if exam is already submitted
  useEffect(() => {
    if (userResults && examId) {
      const isSubmitted = userResults.some((result) => result.examId === examId && result.status === 'completed');
      if (isSubmitted) {
        toast.info('You have already submitted this exam.');
        navigate('/dashboard', { replace: true });
      }
    }
  }, [userResults, examId, navigate]);

  function handleCodeTest() {
    navigate(`/exam/${examId}/code`, { replace: true });
  }
  return (
    <div>
      <Card>
        <CardContent>
          <Typography variant="h2" mb={3}>
            Description
          </Typography>
          <Typography variant="body1" sx={{ color: '#475569', lineHeight: 1.7, mb: 2 }}>
            This section is a proctored coding challenge. You will be monitored by an **AI-driven behavioral analysis engine** while you program. 
            Ensure your environment is stable and that you remain focused on the IDE throughout the session.
          </Typography>
          <Typography variant="body2" sx={{ backgroundColor: '#fff4f4', p: 2, borderRadius: '8px', borderLeft: '4px solid #ef4444', color: '#b91c1c', fontWeight: 600, mb: 1 }}>
            CRITICAL WARNING: The use of external IDEs, AI coding assistants (outside this portal), 
            mobile phones, or printed materials will be flagged as a high-level violation.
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
                        <strong>Live Monitoring:</strong> Your activity, including webcam feed and IDE interactions, is monitored by AI.
                      </Typography>
                    </ListItemText>
                  </li>
                  <li>
                    <ListItemText>
                      <Typography variant="body1">
                        <strong>Environment Check:</strong> No other person should be present in the room or visible on camera.
                      </Typography>
                    </ListItemText>
                  </li>
                  <li>
                    <ListItemText>
                      <Typography variant="body1">
                        <strong>Device Restriction:</strong> Using mobile phones, tablets, or other monitors is strictly forbidden.
                      </Typography>
                    </ListItemText>
                  </li>
                  <li>
                    <ListItemText>
                      <Typography variant="body1">
                        <strong>Browser Lockdown:</strong> Do not navigate away from this page. Any tab switch will terminate the session.
                      </Typography>
                    </ListItemText>
                  </li>
                  <li>
                    <ListItemText>
                      <Typography variant="body1">
                        <strong>Code Submission:</strong> Ensure your code is saved periodically. The final 'Submit' action is definitive.
                      </Typography>
                    </ListItemText>
                  </li>
                  <li>
                    <ListItemText>
                      <Typography variant="body1">
                        <strong>Proctored Sandbox:</strong> You are allowed to use only the provided web editor for coding.
                      </Typography>
                    </ListItemText>
                  </li>
                  <li>
                    <ListItemText>
                      <Typography variant="body1">
                        <strong>Stable Connection:</strong> A loss in webcam feed for more than 30 seconds may lead to test invalidation.
                      </Typography>
                    </ListItemText>
                  </li>
                </ol>
            </List>
          </>
          <Typography mb={3} sx={{ color: '#475569', fontWeight: 500 }}>
            Session Integrity Policy: This coding challenge is proctored via an AI behavioral 
            monitoring engine. All visual and activity-based violations will be logged for review 
            and may result in immediate failure of the assessment.
          </Typography>
          <Stack direction="column" alignItems="center" spacing={3}>
            <FormControlLabel
              control={
                <Checkbox checked={certify} onChange={handleCertifyChange} color="primary" />
              }
              label="I acknowledge that I am in a proctored environment and I agree to abide by all the security protocols and instructions mentioned above."
            />
            <div style={{ display: 'flex', padding: '2px', margin: '10px' }}>
              <Button
                onClick={handleCodeTest}
                style={{ marginLeft: '21px' }}
                disabled={!certify}
                variant="contained"
                color="primary"
              >
                Coding test
              </Button>
            </div>
          </Stack>
        </CardContent>
      </Card>
    </div>
  );
};

const imgUrl =
  'https://cdn-api.elice.io/api-attachment/attachment/61bd920a02e1497b8f9fab92d566e103/image.jpeg';
export function CodeDetails() {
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
          <CodeDetailsMore />
        </Grid>
      </Grid>
    </>
  );
}

export default CodeDetails;
