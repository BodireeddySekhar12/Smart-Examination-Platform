import React, { useState } from 'react';
import {
    Grid,
    Box,
    Card,
    Typography,
    Avatar,
    TextField,
    Button,
} from '@mui/material';
import PageContainer from 'src/components/container/PageContainer';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useUpdateUserMutation } from '../../slices/usersApiSlice';
import { setCredentials } from '../../slices/authSlice';
import { useGetUserResultsQuery } from '../../slices/examApiSlice';

const UserProfile = () => {
    const { userInfo } = useSelector((state) => state.auth);
    const dispatch = useDispatch();
    const [updateProfile, { isLoading }] = useUpdateUserMutation();
    const { data: userResults } = useGetUserResultsQuery();

    // Local state for editable fields
    const [formData, setFormData] = useState({
        name: userInfo?.name || '',
        email: userInfo?.email || '',
        phone: userInfo?.phone || '',
        rollNumber: userInfo?.rollNumber || 'STU001',
        photo: userInfo?.photo || '',
    });

    // Calculated Stats
    const totalExams = userResults?.length || 0;
    const averageScore = userResults?.length
        ? Math.round(
            userResults.reduce((acc, curr) => acc + (curr.score || 0), 0) / userResults.length
        )
        : 0;
    // Mocking Integrity and Violations as per request specs
    const integrityScore = 92;
    const totalViolations = 4;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleUpdate = async () => {
        try {
            const updateData = {
                _id: userInfo._id,
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                rollNumber: formData.rollNumber,
                photo: formData.photo,
            };

            const res = await updateProfile(updateData).unwrap();
            dispatch(setCredentials(res));
            toast.success('Profile updated successfully');
        } catch (err) {
            toast.error(err?.data?.message || err.error);
        }
    };

    return (
        <PageContainer title="My Profile" description="Student Profile">
            <Grid container spacing={3}>

                {/* Profile Card (Left Side) */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 4, textAlign: 'center', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                        <Box display="flex" justifyContent="center" mb={2}>
                            <Avatar
                                src={formData.photo}
                                alt={formData.name}
                                sx={{ width: 120, height: 120, border: '4px solid #eef2f6' }}
                            />
                        </Box>
                        <Typography variant="h4" fontWeight="600">{formData.name}</Typography>
                        <Typography variant="subtitle1" color="textSecondary" mb={3}>{formData.rollNumber}</Typography>

                        <Button fullWidth variant="contained" onClick={() => {
                            const url = prompt("Enter Profile Photo URL:", formData.photo);
                            if (url) setFormData({ ...formData, photo: url });
                        }} disabled={isLoading}>
                            Change Photo
                        </Button>
                    </Card>
                </Grid>

                {/* Basic Information Form (Right Side) */}
                <Grid item xs={12} md={8}>
                    <Card sx={{ p: 4, borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', height: '100%' }}>
                        <Typography variant="h5" mb={3} fontWeight="600">Basic Information</Typography>
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '20px' }}>

                            <TextField
                                fullWidth label="Full Name" name="name"
                                value={formData.name} onChange={handleChange}
                                variant="outlined"
                            />
                            <TextField
                                fullWidth label="Roll Number" name="rollNumber"
                                value={formData.rollNumber} onChange={handleChange}
                                variant="outlined"
                            />
                            <TextField
                                fullWidth label="Email" name="email"
                                value={formData.email} onChange={handleChange}
                                variant="outlined"
                            />
                            <TextField
                                fullWidth label="Phone Number" name="phone"
                                value={formData.phone} onChange={handleChange}
                                variant="outlined"
                            />
                        </Box>
                        <Box mt={3} display="flex" justifyContent="flex-end">
                            <Button variant="contained" size="large" onClick={handleUpdate} disabled={isLoading}>
                                Save Changes
                            </Button>
                        </Box>
                    </Card>
                </Grid>

                {/* Exam Summary Cards (Bottom) */}
                <Grid item xs={12}>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(4, 1fr)' }, gap: '20px' }}>
                        <Card sx={{ p: 3, textAlign: 'center', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                            <Typography variant="h3" color="primary.main" fontWeight="700">{totalExams}</Typography>
                            <Typography variant="subtitle1" color="textSecondary">Exams Attempted</Typography>
                        </Card>
                        <Card sx={{ p: 3, textAlign: 'center', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                            <Typography variant="h3" color="secondary.main" fontWeight="700">{averageScore}</Typography>
                            <Typography variant="subtitle1" color="textSecondary">Average Score</Typography>
                        </Card>
                        <Card sx={{ p: 3, textAlign: 'center', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                            <Typography variant="h3" color="success.main" fontWeight="700">{integrityScore}%</Typography>
                            <Typography variant="subtitle1" color="textSecondary">Integrity Score</Typography>
                        </Card>
                        <Card sx={{ p: 3, textAlign: 'center', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                            <Typography variant="h3" color="error.main" fontWeight="700">{totalViolations}</Typography>
                            <Typography variant="subtitle1" color="textSecondary">Total Violations</Typography>
                        </Card>
                    </Box>
                </Grid>

            </Grid>
        </PageContainer>
    );
};

export default UserProfile;
