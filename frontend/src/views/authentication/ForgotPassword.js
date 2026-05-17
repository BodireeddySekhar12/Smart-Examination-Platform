import React, { useState } from 'react';
import { Box, Card, Typography, Stack, Button, TextField, InputAdornment } from '@mui/material';
import { Link } from 'react-router-dom';
import PageContainer from 'src/components/container/PageContainer';
import LogoIcon from 'src/layouts/full/shared/logo/LogoIcon';
import CustomTextField from '../../components/forms/theme-elements/CustomTextField';
import { toast } from 'react-toastify';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email) {
            toast.error('Please enter your email address');
            return;
        }
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            toast.success('Reset link sent to your email!');
            setLoading(false);
        }, 1500);
    };

    return (
        <PageContainer title="Forgot Password" description="reset your password">
            <Box
                sx={{
                    position: 'relative',
                    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                    height: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    '&:before': {
                        content: '""',
                        position: 'absolute',
                        top: '-50%',
                        left: '-50%',
                        width: '200%',
                        height: '200%',
                        background: 'radial-gradient(circle, rgba(37, 99, 235, 0.1) 0%, transparent 50%)',
                        animation: 'rotate 30s linear infinite',
                        zIndex: 0,
                    },
                    '@keyframes rotate': {
                        from: { transform: 'rotate(0deg)' },
                        to: { transform: 'rotate(360deg)' },
                    },
                }}
            >
                <Card
                    elevation={0}
                    sx={{
                        p: { xs: 3, sm: 5 },
                        zIndex: 1,
                        width: '100%',
                        maxWidth: '480px',
                        borderRadius: '24px',
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                    }}
                >
                    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" mb={4}>
                        <Box
                            sx={{
                                width: 60,
                                height: 60,
                                background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
                                borderRadius: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 10px 20px rgba(37, 99, 235, 0.3)',
                                mb: 2
                            }}
                        >
                            <LogoIcon />
                        </Box>
                        <Typography
                            variant="h3"
                            component="h1"
                            sx={{
                                fontWeight: 800,
                                background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                letterSpacing: '-0.5px',
                            }}
                        >
                            Reset Password
                        </Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ mt: 1, fontWeight: 500, textAlign: 'center' }}>
                            We'll send a password reset link to your email address
                        </Typography>
                    </Box>

                    <form onSubmit={handleSubmit}>
                        <Stack spacing={3}>
                            <Box>
                                <Typography
                                    variant="body1"
                                    fontWeight={600}
                                    component="label"
                                    htmlFor="reset-email"
                                    sx={{ mb: 1, display: 'block', color: '#334155' }}
                                >
                                    Email Address
                                </Typography>
                                <CustomTextField
                                    id="reset-email"
                                    name="email"
                                    variant="outlined"
                                    placeholder="your-email@example.com"
                                    fullWidth
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </Box>
                            
                            <Button
                                variant="contained"
                                size="large"
                                fullWidth
                                type="submit"
                                disabled={loading}
                                sx={{
                                    py: 1.5,
                                    fontSize: '1rem',
                                    fontWeight: 700,
                                    borderRadius: '12px',
                                    background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
                                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                                    transition: 'all 0.3s ease',
                                    textTransform: 'none',
                                    '&:hover': {
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 8px 20px rgba(37, 99, 235, 0.4)',
                                    },
                                }}
                            >
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </Button>
                        </Stack>
                    </form>

                    <Stack direction="row" spacing={1} justifyContent="center" mt={4}>
                        <Typography color="textSecondary" variant="body1" fontWeight="500">
                            Remembered your password?
                        </Typography>
                        <Typography
                            component={Link}
                            to="/auth/login"
                            fontWeight="600"
                            sx={{
                                textDecoration: 'none',
                                color: 'primary.main',
                                '&:hover': { textDecoration: 'underline' }
                            }}
                        >
                            Sign In
                        </Typography>
                    </Stack>
                </Card>
            </Box>
        </PageContainer>
    );
};

export default ForgotPassword;
