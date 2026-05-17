import React, { useState } from 'react';
import {
  Grid,
  Box,
  Card,
  Typography,
  TextField,
  Button,
  Alert,
  Stack
} from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useUpdateUserMutation } from '../../slices/usersApiSlice';
import { setCredentials } from '../../slices/authSlice';

const UserAccount = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [updateProfile, { isLoading }] = useUpdateUserMutation();

  const [passwordData, setPasswordData] = useState({
    password: '',
    confirm_password: '',
  });

  const [preferenceData, setPreferenceData] = useState({
    defaultLanguage: localStorage.getItem('exam_pref_language') || 'javascript',
    ideTheme: localStorage.getItem('exam_pref_theme') || 'vs-dark',
  });

  const handleSavePreferences = () => {
    localStorage.setItem('exam_pref_language', preferenceData.defaultLanguage);
    localStorage.setItem('exam_pref_theme', preferenceData.ideTheme);
    toast.success('Preferences saved successfully!');
  };

  const handleChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleUpdatePassword = async () => {
    if (passwordData.password !== passwordData.confirm_password) {
      toast.error('Passwords do not match');
      return;
    }
    try {
      const updateData = {
        _id: userInfo._id,
        password: passwordData.password,
      };

      const res = await updateProfile(updateData).unwrap();
      dispatch(setCredentials(res));
      toast.success('Password updated successfully');
      setPasswordData({ password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err?.data?.message || err.error);
    }
  };

  return (
    <PageContainer title="Account Settings" description="Manage your account">
      <Grid container spacing={3} justifyContent="center">
        {/* Account Security - Existing */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 4, borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', mb: 3 }}>
            <Typography variant="h5" mb={1} fontWeight="600">Account Security</Typography>
            <Typography variant="subtitle2" color="textSecondary" mb={4}>
              Manage your password and account security settings.
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth label="New Password" type="password"
                  name="password" value={passwordData.password} onChange={handleChange}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth label="Confirm New Password" type="password"
                  name="confirm_password" value={passwordData.confirm_password} onChange={handleChange}
                  variant="outlined"
                />
              </Grid>
              <Grid item xs={12}>
                <Button variant="contained" color="error" fullWidth size="large" onClick={handleUpdatePassword} disabled={isLoading}>
                  Update Password
                </Button>
              </Grid>
            </Grid>

            <Box mt={4}>
              <Alert severity="info">
                Last Login: {userInfo?.lastLogin ? new Date(userInfo.lastLogin).toLocaleString() : 'N/A'}
              </Alert>
            </Box>
          </Card>

          {/* Exam Preferences - New Feature */}
          <Card sx={{ p: 4, borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
            <Typography variant="h5" mb={1} fontWeight="600">Exam Preferences</Typography>
            <Typography variant="subtitle2" color="textSecondary" mb={4}>
              Configure default settings for your coding environment.
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Default Coding Language"
                  variant="outlined"
                  SelectProps={{ native: true }}
                  value={preferenceData.defaultLanguage}
                  onChange={(e) => setPreferenceData({ ...preferenceData, defaultLanguage: e.target.value })}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="cpp">C++</option>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="IDE Theme"
                  variant="outlined"
                  SelectProps={{ native: true }}
                  value={preferenceData.ideTheme}
                  onChange={(e) => setPreferenceData({ ...preferenceData, ideTheme: e.target.value })}
                >
                  <option value="vs-dark">Dark Mode (Default)</option>
                  <option value="light">Light Mode</option>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <Button variant="contained" fullWidth onClick={handleSavePreferences}>
                  Save Preferences
                </Button>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        {/* System Check - New Feature */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 4, borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', height: '100%' }}>
            <Typography variant="h5" mb={1} fontWeight="600">System Compatibility Check</Typography>
            <Typography variant="subtitle2" color="textSecondary" mb={4}>
              Ensure your device is ready for AI Proctoring.
            </Typography>

            <Stack spacing={3}>
              <Box display="flex" alignItems="center" justifyContent="space-between" p={2} border="1px solid #e0e0e0" borderRadius="8px">
                <Box>
                  <Typography variant="subtitle1" fontWeight="600">Webcam</Typography>
                  <Typography variant="body2" color="textSecondary">Required for face detection</Typography>
                </Box>
                <Button variant="contained" color="primary" size="small" onClick={() => {
                  navigator.mediaDevices.getUserMedia({ video: true })
                    .then(stream => {
                      toast.success("✅ Camera Access Granted!");
                      // Stop the stream immediately after check
                      stream.getTracks().forEach(track => track.stop());
                    })
                    .catch(err => {
                      console.error(err);
                      toast.error("❌ Camera Access Denied. Check browser settings.");
                    });
                }}>
                  Test Camera
                </Button>
              </Box>

              <Box display="flex" alignItems="center" justifyContent="space-between" p={2} border="1px solid #e0e0e0" borderRadius="8px">
                <Box>
                  <Typography variant="subtitle1" fontWeight="600">Microphone</Typography>
                  <Typography variant="body2" color="textSecondary">Required for audio monitoring</Typography>
                </Box>
                <Button variant="contained" color="secondary" size="small" onClick={() => {
                  navigator.mediaDevices.getUserMedia({ audio: true })
                    .then(stream => {
                      toast.success("✅ Microphone Access Granted!");
                      // Stop the stream immediately after check
                      stream.getTracks().forEach(track => track.stop());
                    })
                    .catch(err => {
                      console.error(err);
                      toast.error("❌ Microphone Access Denied. Check browser settings.");
                    });
                }}>
                  Test Mic
                </Button>
              </Box>

              <Box display="flex" alignItems="center" justifyContent="space-between" p={2} border="1px solid #e0e0e0" borderRadius="8px">
                <Box>
                  <Typography variant="subtitle1" fontWeight="600">Browser Compatibility</Typography>
                  <Typography variant="body2" color="textSecondary">Chrome / Edge recommended</Typography>
                </Box>
                <Button
                  variant="outlined"
                  onClick={() => {
                    const isSupported = /(chrome|edge|chromium|edg)/i.test(navigator.userAgent);
                    if (isSupported) {
                      toast.success("✅ Browser Supported!");
                    } else {
                      toast.error("❌ Browser Not Recommended. Please use Chrome or Edge.");
                    }
                  }}
                  color={/(chrome|edge|chromium|edg)/i.test(navigator.userAgent) ? "success" : "warning"}
                  size="small"
                >
                  Check Compatibility
                </Button>
              </Box>

              <Box mt={2}>
                {/* Dynamic Alert based on tests? For now, static but styled */}
                <Alert severity="warning" sx={{ fontWeight: 'bold' }}>
                  Please ensure you grant permissions for both Camera and Microphone in your browser settings (🔒 icon in address bar) before starting any exam.
                </Alert>
              </Box>
            </Stack>
          </Card>
        </Grid>
      </Grid>
    </PageContainer>
  );
};

export default UserAccount;
