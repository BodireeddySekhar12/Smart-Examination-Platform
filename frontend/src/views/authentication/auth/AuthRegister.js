import React from 'react';
import { Box, Typography, Button, Select, MenuItem } from '@mui/material';

import CustomTextField from '../../../components/forms/theme-elements/CustomTextField';
import { Stack } from '@mui/system';

const AuthRegister = ({ formik, title, subtitle, subtext }) => {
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
        <Stack spacing={2.5}>
          <Box>
            <Typography
              variant="body1"
              fontWeight={600}
              component="label"
              htmlFor="name"
              sx={{ mb: 1, display: 'block', color: '#334155' }}
            >
              Full Name
            </Typography>
            <CustomTextField
              id="name"
              name="name"
              placeholder="Enter Your Name"
              variant="outlined"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.name && errors.name ? true : false}
              helperText={touched.name && errors.name ? errors.name : null}
              fullWidth
              required
            />
          </Box>

          <Box>
            <Typography
              variant="body1"
              fontWeight={600}
              component="label"
              htmlFor="email"
              sx={{ mb: 1, display: 'block', color: '#334155' }}
            >
              Email Address
            </Typography>
            <CustomTextField
              id="email"
              name="email"
              variant="outlined"
              placeholder="example@domain.com"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.email && errors.email ? true : false}
              helperText={touched.email && errors.email ? errors.email : null}
              required
              fullWidth
            />
          </Box>

          <Box>
            <Typography
              variant="body1"
              fontWeight={600}
              component="label"
              htmlFor="password"
              sx={{ mb: 1, display: 'block', color: '#334155' }}
            >
              Password
            </Typography>
            <CustomTextField
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              variant="outlined"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.password && errors.password ? true : false}
              helperText={touched.password && errors.password ? errors.password : null}
              required
              fullWidth
            />
          </Box>

          <Box>
            <Typography
              variant="body1"
              fontWeight={600}
              component="label"
              htmlFor="confirm_password"
              sx={{ mb: 1, display: 'block', color: '#334155' }}
            >
              Confirm Password
            </Typography>
            <CustomTextField
              id="confirm_password"
              name="confirm_password"
              type="password"
              placeholder="••••••••"
              variant="outlined"
              value={values.confirm_password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={touched.confirm_password && errors.confirm_password ? true : false}
              helperText={touched.confirm_password && errors.confirm_password ? errors.confirm_password : null}
              fullWidth
              required
            />
          </Box>

          <Box>
            <Typography
              variant="body1"
              fontWeight={600}
              component="label"
              htmlFor="role"
              sx={{ mb: 1, display: 'block', color: '#334155' }}
            >
              I am a...
            </Typography>
            <Select
              id="role"
              name="role"
              required
              displayEmpty
              value={values.role}
              onChange={handleChange}
              onBlur={handleBlur}
              error={!!(touched.role && errors.role)}
              fullWidth
              sx={{
                borderRadius: '12px',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#e2e8f0',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#cbd5e1',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#2563eb',
                }
              }}
            >
              <MenuItem value="student">Student</MenuItem>
              <MenuItem value="teacher">Teacher</MenuItem>
            </Select>
          </Box>
        </Stack>

        <Button
          variant="contained"
          size="large"
          fullWidth
          onClick={handleSubmit}
          sx={{
            mt: 4,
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
              background: 'linear-gradient(135deg, #1d4ed8 0%, #6d28d9 100%)',
            },
            '&:active': {
              transform: 'translateY(0)',
            }
          }}
        >
          Create Account
        </Button>
      </Box>

      {subtitle}
    </>
  );
};
export default AuthRegister;
